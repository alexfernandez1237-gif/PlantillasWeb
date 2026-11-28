"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { assertUser, getSession } from "@/server/auth";
import { getTenant } from "@/server/tenant";
import { createPendingMembership } from "@/server/memberships";
import { createMembershipPreference, onlinePaymentsAvailable } from "@/server/payments/mercadopago";
import { appUrl, notify } from "@/server/notify";
import { audit } from "@/server/audit";
import { rateLimit } from "@/server/rate-limit";

const schema = z.object({
  plan: z.string().uuid(),
  duracion: z.enum(["monthly", "quarterly", "annual"]),
  codigo: z.string().trim().max(40).optional(),
  metodo: z.enum(["mercadopago", "recepcion"]),
  terminos: z.literal("on"),
});

export async function checkoutAction(formData: FormData) {
  const session = await getSession();
  const raw = Object.fromEntries(formData);
  const back = `/sumate?plan=${encodeURIComponent(String(raw.plan ?? ""))}&duracion=${encodeURIComponent(String(raw.duracion ?? ""))}${raw.codigo ? `&codigo=${encodeURIComponent(String(raw.codigo))}` : ""}`;
  if (!session) redirect(`/registro?next=${encodeURIComponent(back)}`);
  const { user } = await assertUser();
  const parsed = schema.safeParse(raw);
  if (!parsed.success) redirect(`${back}&error=${encodeURIComponent("Revisá los datos y aceptá los términos.")}`);
  const tenant = await getTenant();
  if (!rateLimit(`checkout:${user.id}`, 10, 10 * 60_000).ok) redirect(`${back}&error=${encodeURIComponent("Demasiados intentos. Esperá unos minutos.")}`);

  const method = parsed.data.metodo === "mercadopago" ? "mercadopago" : "cash";
  if (method === "mercadopago" && !onlinePaymentsAvailable(tenant)) redirect(`${back}&error=${encodeURIComponent("El pago online no está disponible. Elegí pagar en recepción.")}`);

  let created;
  try {
    created = await createPendingMembership(tenant, { userId: user.id, planId: parsed.data.plan, duration: parsed.data.duracion, promoCode: parsed.data.codigo || null, method });
  } catch (err) {
    redirect(`${back}&error=${encodeURIComponent(err instanceof Error ? err.message : "No se pudo crear la membresía.")}`);
  }
  await audit({ tenantId: tenant.id, actorId: user.id, action: "membership.requested", entity: "membership", entityId: created.membership.id, meta: { method, amountCents: created.payment.amountCents } });

  if (method === "cash") {
    await notify({
      tenant,
      userId: user.id,
      type: "membership_pending",
      title: "Membresía reservada",
      body: `Reservamos tu plan ${created.plan.name}. Acercate a recepción para abonarlo; se activa en cuanto se registre el pago.`,
      link: "/app/membresia",
      dedupeKey: `membership-pending:${created.membership.id}`,
    });
    redirect(`/app/membresia?pedido=${created.payment.id}`);
  }

  let url: string;
  try {
    const pref = await createMembershipPreference(tenant, {
      paymentId: created.payment.id,
      title: created.title,
      amountCents: created.payment.amountCents,
      email: user.email,
      successUrl: appUrl(`/pago/resultado?ref=${created.payment.id}`),
      failureUrl: appUrl(`/pago/resultado?ref=${created.payment.id}`),
      pendingUrl: appUrl(`/pago/resultado?ref=${created.payment.id}`),
      notificationUrl: appUrl(`/api/webhooks/mercadopago?gym=${tenant.slug}`),
    });
    url = pref.url;
  } catch (err) {
    console.error("[checkout] Mercado Pago", err);
    redirect(`${back}&error=${encodeURIComponent("No pudimos conectar con Mercado Pago. Probá de nuevo o elegí pagar en recepción.")}`);
  }
  redirect(url);
}
