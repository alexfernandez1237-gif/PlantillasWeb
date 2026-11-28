import "server-only";
import MercadoPagoConfig, { Payment, Preference } from "mercadopago";
import type { Tenant } from "@/server/tenant";

/**
 * Mercado Pago Checkout Pro (cobro real). Sin credenciales, la contratación online queda deshabilitada
 * y el sitio ofrece pagar en recepción: nunca se simula un cobro.
 *
 * Credenciales por gimnasio (variables de entorno, nunca en la base ni en el código):
 *   MERCADOPAGO_ACCESS_TOKEN__<SLUG>   ej. MERCADOPAGO_ACCESS_TOKEN__APEX (instalaciones multi-gimnasio)
 *   MERCADOPAGO_ACCESS_TOKEN           (instalación de un solo gimnasio)
 * Lo mismo para MERCADOPAGO_WEBHOOK_SECRET.
 */
const envKey = (base: string, tenant: Pick<Tenant, "slug">) => `${base}__${tenant.slug.toUpperCase().replace(/[^A-Z0-9]/g, "_")}`;

export function mpAccessToken(tenant: Pick<Tenant, "slug">) {
  return process.env[envKey("MERCADOPAGO_ACCESS_TOKEN", tenant)] || process.env.MERCADOPAGO_ACCESS_TOKEN || "";
}
export function mpWebhookSecret(tenant: Pick<Tenant, "slug">) {
  return process.env[envKey("MERCADOPAGO_WEBHOOK_SECRET", tenant)] || process.env.MERCADOPAGO_WEBHOOK_SECRET || "";
}

/** ¿Se puede cobrar online en este gimnasio? (credenciales + función habilitada + no es la demo). */
export function onlinePaymentsAvailable(tenant: Tenant) {
  return tenant.features.onlinePayments && !tenant.isDemo && !!mpAccessToken(tenant);
}

function client(tenant: Pick<Tenant, "slug">) {
  const accessToken = mpAccessToken(tenant);
  if (!accessToken) throw new Error("Mercado Pago no está configurado para este gimnasio.");
  return new MercadoPagoConfig({ accessToken, options: { timeout: 15_000 } });
}

export async function createMembershipPreference(
  tenant: Tenant,
  input: { paymentId: string; title: string; amountCents: number; email: string; successUrl: string; failureUrl: string; pendingUrl: string; notificationUrl: string },
) {
  const pref = new Preference(client(tenant));
  const res = await pref.create({
    body: {
      items: [{ id: input.paymentId, title: input.title, quantity: 1, unit_price: input.amountCents / 100, currency_id: tenant.settings.currency, category_id: "services" }],
      external_reference: input.paymentId,
      metadata: { payment_id: input.paymentId, tenant: tenant.slug },
      payer: { email: input.email },
      back_urls: { success: input.successUrl, failure: input.failureUrl, pending: input.pendingUrl },
      auto_return: "approved",
      notification_url: input.notificationUrl,
      statement_descriptor: tenant.settings.brand.logoText.slice(0, 13),
    },
    requestOptions: { idempotencyKey: input.paymentId },
  });
  if (!res.id || !res.init_point) throw new Error("Mercado Pago no devolvió el link de pago.");
  return { id: res.id, url: res.init_point };
}

export type MpPaymentStatus = "approved" | "pending" | "rejected" | "refunded" | "unknown";

export async function getMpPayment(tenant: Tenant, id: string) {
  const p = await new Payment(client(tenant)).get({ id });
  const st = p.status;
  const status: MpPaymentStatus =
    st === "approved" ? "approved" : st === "pending" || st === "in_process" || st === "authorized" ? "pending" : st === "refunded" || st === "charged_back" ? "refunded" : st === "rejected" || st === "cancelled" ? "rejected" : "unknown";
  return { id: String(p.id ?? id), status, amount: typeof p.transaction_amount === "number" ? p.transaction_amount : null, currency: p.currency_id ?? null, externalReference: p.external_reference ?? null };
}
