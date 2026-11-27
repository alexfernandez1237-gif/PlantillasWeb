import { InvalidWebhookSignatureError, WebhookSignatureValidator } from "mercadopago";
import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { deliverOrder, FulfillmentError } from "@/lib/fulfillment";
import { getPaymentProvider } from "@/lib/payments";
import { decodeItems } from "@/lib/payments/types";

/**
 * Webhook de Mercado Pago → entrega digital automática.
 * Configuración en Mercado Pago (Tus integraciones → Webhooks):
 *   URL https://TU-DOMINIO/api/webhooks/mercadopago · evento "Pagos".
 * La firma (x-signature) se verifica con MERCADOPAGO_WEBHOOK_SECRET y después se consulta
 * el pago a la API: nunca se confía en el contenido de la notificación.
 */
export async function POST(request: Request) {
  const secret = env.mpWebhookSecret();
  if (!secret) {
    return NextResponse.json({ error: "Webhook no configurado" }, { status: 503 });
  }

  const url = new URL(request.url);
  let body: { type?: string; action?: string; data?: { id?: string | number } } = {};
  try {
    body = await request.json();
  } catch {
    /* algunas notificaciones llegan solo con query params */
  }
  const type = url.searchParams.get("type") ?? body.type ?? "";
  const dataId = url.searchParams.get("data.id") ?? (body.data?.id != null ? String(body.data.id) : "");

  try {
    WebhookSignatureValidator.validate({
      xSignature: request.headers.get("x-signature"),
      xRequestId: request.headers.get("x-request-id"),
      dataId,
      secret,
      // Sin tolerancia de tiempo: el pago siempre se re-consulta a la API y la entrega es idempotente.
    });
  } catch (err) {
    if (err instanceof InvalidWebhookSignatureError) {
      return NextResponse.json({ error: "Firma inválida" }, { status: 401 });
    }
    return NextResponse.json({ error: "No se pudo validar la notificación" }, { status: 400 });
  }

  if (type !== "payment" || !dataId) {
    return NextResponse.json({ received: true, ignored: type || "sin tipo" });
  }

  const provider = getPaymentProvider();
  let payment;
  try {
    payment = await provider.getPayment(dataId);
  } catch (err) {
    console.error("[webhook] no se pudo consultar el pago", dataId, err);
    return NextResponse.json({ error: "No se pudo consultar el pago" }, { status: 502 });
  }

  if (payment.status !== "approved") {
    return NextResponse.json({ received: true, status: payment.status });
  }

  const items = decodeItems(payment.items);
  if (!payment.email || items.length === 0) {
    console.error("[webhook] pago aprobado sin email o sin ítems", payment.id);
    return NextResponse.json({ error: "El pago no tiene ítems para entregar" }, { status: 422 });
  }

  try {
    const result = await deliverOrder({ id: payment.orderId ?? payment.id, email: payment.email, items });
    return NextResponse.json({ received: true, delivery: result.status });
  } catch (err) {
    // Un 5xx hace que Mercado Pago reintente (por ejemplo, después de completar la configuración).
    const message = err instanceof FulfillmentError ? err.message : "Falló la entrega";
    console.error("[webhook] falló la entrega", payment.id, err);
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
