import { NextResponse } from "next/server";
import { z } from "zod";
import { site } from "@/data/site";
import { cartSchema, priceCart } from "@/lib/cart";
import { getPaymentProvider } from "@/lib/payments";
import { PaymentsNotConfiguredError } from "@/lib/payments/types";
import { clientIp, isSameOrigin, rateLimit } from "@/lib/rate-limit";

const bodySchema = z.object({
  items: cartSchema,
  email: z.email().max(254).optional().or(z.literal("")),
  acceptTerms: z.literal(true),
  waiveWithdrawal: z.literal(true),
});

/**
 * Creates a hosted checkout session with the payment provider.
 * Prices are always recomputed here from src/data/prices.ts — the client only sends product + license.
 * No payment is ever simulated: without provider credentials this returns 503.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const limit = rateLimit(`checkout:${clientIp(request)}`, 10, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: { "Retry-After": String(limit.retryAfter) } });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request", issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) }, { status: 400 });
  }

  const { lines, total, rejected } = priceCart(parsed.data.items);
  if (rejected.length > 0) {
    return NextResponse.json({ error: "Some items are unavailable or have an invalid license", rejected }, { status: 422 });
  }
  if (lines.length === 0) {
    return NextResponse.json({ error: "Your cart is empty" }, { status: 400 });
  }

  const provider = getPaymentProvider();
  if (!provider.isConfigured()) {
    return NextResponse.json(
      {
        code: "PAYMENTS_NOT_CONFIGURED",
        error: "Payments are not connected yet. No order was created and nothing was charged.",
        order: { lines, total, currency: site.currency },
      },
      { status: 503 },
    );
  }

  try {
    const checkout = await provider.createCheckout({
      lines,
      total,
      customerEmail: parsed.data.email || undefined,
      consentAt: new Date().toISOString(),
      successUrl: `${site.url}/checkout/success?checkout_id={CHECKOUT_ID}`,
      returnUrl: `${site.url}/cart`,
    });
    return NextResponse.json({ url: checkout.url, id: checkout.id, total, currency: site.currency });
  } catch (err) {
    if (err instanceof PaymentsNotConfiguredError) {
      return NextResponse.json({ code: "PAYMENTS_NOT_CONFIGURED", error: err.message }, { status: 503 });
    }
    console.error("[checkout] provider error", err);
    return NextResponse.json({ error: "The payment provider could not create a checkout. Please try again." }, { status: 502 });
  }
}

export function GET() {
  return NextResponse.json({ paymentsEnabled: getPaymentProvider().isConfigured(), provider: getPaymentProvider().name });
}
