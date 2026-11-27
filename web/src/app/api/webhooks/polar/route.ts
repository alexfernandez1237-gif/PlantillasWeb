import { webhooks } from "@polar-sh/sdk/2026-10";
import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { deliverOrder, FulfillmentError } from "@/lib/fulfillment";
import { decodeItems } from "@/lib/payments/types";

/**
 * Polar webhook endpoint → automatic digital delivery.
 * Configure in Polar: URL https://YOUR-DOMAIN/api/webhooks/polar, events: order.paid.
 * The signature is verified with POLAR_WEBHOOK_SECRET before anything is processed.
 */
export async function POST(request: Request) {
  const secret = env.polarWebhookSecret();
  if (!secret) {
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 503 });
  }

  const body = await request.text();
  const headers = {
    "webhook-id": request.headers.get("webhook-id") ?? "",
    "webhook-timestamp": request.headers.get("webhook-timestamp") ?? "",
    "webhook-signature": request.headers.get("webhook-signature") ?? "",
  };

  let event: Awaited<ReturnType<typeof webhooks.validateEvent>>;
  try {
    event = await webhooks.validateEvent(body, headers, secret);
  } catch (err) {
    if (err instanceof webhooks.PolarWebhookVerificationError) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
    }
    if (err instanceof webhooks.PolarWebhookUnknownTypeError) {
      return NextResponse.json({ received: true, ignored: true }, { status: 202 });
    }
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (event.type !== "order.paid") {
    return NextResponse.json({ received: true, ignored: event.type }, { status: 202 });
  }

  const order = event.data;
  const items = decodeItems(order.metadata?.items);
  const email = order.customer?.email;
  if (!email || items.length === 0) {
    console.error("[webhook] order.paid without email or items", order.id);
    return NextResponse.json({ error: "Order has no deliverable items" }, { status: 422 });
  }

  try {
    const result = await deliverOrder({ id: order.id, email, items });
    return NextResponse.json({ received: true, delivery: result.status });
  } catch (err) {
    // 5xx makes Polar retry the delivery later (e.g. after configuration is fixed).
    const message = err instanceof FulfillmentError ? err.message : "Delivery failed";
    console.error("[webhook] delivery failed", order.id, err);
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
