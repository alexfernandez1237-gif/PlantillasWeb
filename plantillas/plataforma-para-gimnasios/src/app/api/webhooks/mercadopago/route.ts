import { NextResponse } from "next/server";
import { InvalidWebhookSignatureError, WebhookSignatureValidator } from "mercadopago";
import { and, eq } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import { effectiveFeatures } from "@/lib/features";
import { approvePayment, rejectPayment } from "@/server/memberships";
import { getMpPayment, mpWebhookSecret } from "@/server/payments/mercadopago";
import type { Tenant } from "@/server/tenant";

/**
 * Webhook de Mercado Pago. Configuración: Tus integraciones → Webhooks → evento "Pagos".
 * La URL la arma la app al crear el pago: /api/webhooks/mercadopago?gym=<slug>.
 * Se valida la firma (x-signature) y después se consulta el pago a la API:
 * nunca se confía en el contenido de la notificación.
 */
export async function POST(request: Request) {
  const url = new URL(request.url);
  const slug = url.searchParams.get("gym") ?? process.env.DEFAULT_TENANT ?? "apex";
  const db = await getDb();
  const [row] = await db.select().from(s.tenants).where(eq(s.tenants.slug, slug));
  if (!row) return NextResponse.json({ error: "Gimnasio desconocido" }, { status: 404 });
  const tenant: Tenant = { ...row, features: effectiveFeatures(row.tier, row.features) };

  const secret = mpWebhookSecret(tenant);
  if (!secret) return NextResponse.json({ error: "Webhook no configurado" }, { status: 503 });

  let body: { type?: string; data?: { id?: string | number } } = {};
  try {
    body = await request.json();
  } catch {
    /* algunas notificaciones llegan solo con parámetros */
  }
  const type = url.searchParams.get("type") ?? body.type ?? "";
  const dataId = url.searchParams.get("data.id") ?? (body.data?.id != null ? String(body.data.id) : "");
  try {
    WebhookSignatureValidator.validate({ xSignature: request.headers.get("x-signature"), xRequestId: request.headers.get("x-request-id"), dataId, secret });
  } catch (err) {
    return NextResponse.json({ error: err instanceof InvalidWebhookSignatureError ? "Firma inválida" : "No se pudo validar" }, { status: 401 });
  }
  if (type !== "payment" || !dataId) return NextResponse.json({ received: true, ignored: type || "sin tipo" });

  let mp;
  try {
    mp = await getMpPayment(tenant, dataId);
  } catch (err) {
    console.error("[webhook] no se pudo consultar el pago", dataId, err);
    return NextResponse.json({ error: "No se pudo consultar el pago" }, { status: 502 });
  }
  if (!mp.externalReference) return NextResponse.json({ received: true, ignored: "sin referencia" });
  const [payment] = await db.select().from(s.payments).where(and(eq(s.payments.id, mp.externalReference), eq(s.payments.tenantId, tenant.id)));
  if (!payment) return NextResponse.json({ received: true, ignored: "pago desconocido" });

  if (mp.status === "approved") {
    // El monto cobrado tiene que coincidir con el pedido.
    if (mp.amount == null || Math.round(mp.amount * 100) !== payment.amountCents) {
      console.error("[webhook] monto distinto", payment.id, mp.amount, payment.amountCents);
      return NextResponse.json({ error: "Monto inconsistente" }, { status: 422 });
    }
    await approvePayment(tenant, payment.id, { providerRef: mp.id, method: "mercadopago" });
  } else if (mp.status === "rejected" || mp.status === "refunded") {
    await rejectPayment(tenant, payment.id, mp.status, mp.id);
  } else if (mp.status === "pending") {
    await db.update(s.payments).set({ providerRef: mp.id }).where(eq(s.payments.id, payment.id));
  }
  return NextResponse.json({ received: true, status: mp.status });
}
