import "server-only";
import { createPolar } from "@polar-sh/sdk/2026-10";
import { env } from "@/lib/env";
import { encodeItems, PaymentsNotConfiguredError, type CheckoutInput, type PaymentProvider } from "./types";

/**
 * Polar (merchant of record) adapter.
 *
 * Polar checkouts sell one product at a time, so the cart is charged through a single
 * one-time product ("Plinto order", POLAR_ORDER_PRODUCT_ID) with an ad-hoc price equal to the
 * cart total. The purchased items travel in the checkout metadata, which Polar copies to the
 * order — the webhook reads them to deliver each template (see app/api/webhooks/polar).
 */
function client() {
  const accessToken = env.polarAccessToken();
  if (!accessToken) throw new PaymentsNotConfiguredError();
  return createPolar({ accessToken, environment: env.polarEnvironment(), timeout: 20 });
}

export const polarProvider: PaymentProvider = {
  id: "polar",
  name: "Polar",
  isConfigured() {
    return Boolean(env.polarAccessToken() && env.polarOrderProductId());
  },
  async createCheckout(input: CheckoutInput) {
    const productId = env.polarOrderProductId();
    if (!productId || !this.isConfigured()) throw new PaymentsNotConfiguredError();
    const polar = client();
    const checkout = await polar.checkouts.create({
      products: [productId],
      prices: {
        [productId]: [{ amount_type: "fixed", price_amount: Math.round(input.total * 100), price_currency: "usd" }],
      },
      metadata: {
        source: "plinto-store",
        items: encodeItems(input.lines),
        line_count: input.lines.length,
        terms_accepted: true,
        withdrawal_waiver_accepted: true,
        consent_at: input.consentAt,
      },
      customer_email: input.customerEmail ?? null,
      success_url: input.successUrl,
      return_url: input.returnUrl,
      allow_discount_codes: true,
    });
    return { id: checkout.id, url: checkout.url };
  },
  async getCheckout(id: string) {
    const polar = client();
    const c = await polar.checkouts.get(id);
    const items = typeof c.metadata?.items === "string" ? c.metadata.items : null;
    return { status: c.status, email: c.customer_email, total: c.total_amount / 100, items };
  },
};
