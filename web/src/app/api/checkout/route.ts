import { NextResponse } from "next/server";
import { z } from "zod";
import { site } from "@/data/site";
import { cartSchema, priceCart } from "@/lib/cart";
import { deliverOrder, deliveryReadyFor, FulfillmentError, fulfillmentReady } from "@/lib/fulfillment";
import { getPaymentProvider } from "@/lib/payments";
import { newOrderId, PaymentsNotConfiguredError } from "@/lib/payments/types";
import { clientIp, isSameOrigin, rateLimit } from "@/lib/rate-limit";

const bodySchema = z.object({
  items: cartSchema,
  email: z.email().max(254).optional().or(z.literal("")),
  acceptTerms: z.literal(true),
});

/**
 * Crea el pago en Mercado Pago (o entrega directo si el pedido es gratis).
 * Los precios siempre se recalculan acá desde src/data/prices.ts: el navegador solo envía producto + licencia.
 * Nunca se simula un pago: sin credenciales responde 503.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Origen no permitido" }, { status: 403 });
  }
  const limit = rateLimit(`checkout:${clientIp(request)}`, 10, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Demasiados intentos. Esperá un momento." }, { status: 429, headers: { "Retry-After": String(limit.retryAfter) } });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Pedido inválido" }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos", issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) }, { status: 400 });
  }

  const { lines, total, rejected } = priceCart(parsed.data.items);
  if (rejected.length > 0) {
    return NextResponse.json({ error: "Algunas plantillas no están disponibles o tienen una licencia inválida", rejected }, { status: 422 });
  }
  if (lines.length === 0) {
    return NextResponse.json({ error: "Tu carrito está vacío" }, { status: 400 });
  }

  const orderId = newOrderId();
  const email = parsed.data.email || undefined;

  // Pedido 100% gratis: no pasa por Mercado Pago, se entrega por email.
  if (total === 0) {
    if (!email) return NextResponse.json({ error: "Ingresá tu email para recibir la plantilla." }, { status: 400 });
    if (!fulfillmentReady().ok || !deliveryReadyFor(lines.map((l) => l.slug)).ok) {
      return NextResponse.json(
        { code: "DELIVERY_NOT_CONFIGURED", error: "Las entregas automáticas todavía no están habilitadas. No se envió nada." },
        { status: 503 },
      );
    }
    try {
      await deliverOrder({ id: orderId, email, items: lines.map((l) => ({ slug: l.slug, license: l.license })) });
      return NextResponse.json({ delivered: true, orderId });
    } catch (err) {
      console.error("[checkout] entrega gratis falló", err);
      const message = err instanceof FulfillmentError ? err.message : "No pudimos enviar la plantilla.";
      return NextResponse.json({ error: message }, { status: 502 });
    }
  }

  const provider = getPaymentProvider();
  if (!provider.isConfigured()) {
    return NextResponse.json(
      {
        code: "PAYMENTS_NOT_CONFIGURED",
        error: "Los pagos todavía no están habilitados. No se creó ningún pedido y no se cobró nada.",
        order: { lines, total, currency: site.currency },
      },
      { status: 503 },
    );
  }

  // Nunca cobrar algo que no se puede entregar.
  const deliverable = deliveryReadyFor(lines.map((l) => l.slug));
  if (!deliverable.ok) {
    console.error("[checkout] sin entrega configurada para", deliverable.missing);
    return NextResponse.json(
      { code: "DELIVERY_NOT_CONFIGURED", error: "Esta plantilla todavía no tiene la entrega automática habilitada. No se creó ningún pedido y no se cobró nada." },
      { status: 503 },
    );
  }

  try {
    const checkout = await provider.createCheckout({
      orderId,
      lines,
      total,
      customerEmail: email,
      acceptedAt: new Date().toISOString(),
      successUrl: `${site.url}/checkout/resultado`,
      failureUrl: `${site.url}/checkout/resultado`,
      pendingUrl: `${site.url}/checkout/resultado`,
      notificationUrl: `${site.url}/api/webhooks/mercadopago`,
    });
    return NextResponse.json({ url: checkout.url, orderId, total, currency: site.currency });
  } catch (err) {
    if (err instanceof PaymentsNotConfiguredError) {
      return NextResponse.json({ code: "PAYMENTS_NOT_CONFIGURED", error: err.message }, { status: 503 });
    }
    console.error("[checkout] error de Mercado Pago", err);
    return NextResponse.json({ error: "Mercado Pago no pudo crear el pago. Probá de nuevo en unos minutos." }, { status: 502 });
  }
}

export function GET() {
  const provider = getPaymentProvider();
  return NextResponse.json({ paymentsEnabled: provider.isConfigured(), provider: provider.name, deliveryEnabled: fulfillmentReady().ok });
}
