import type { PricedLine } from "@/lib/cart";

export interface CheckoutInput {
  lines: PricedLine[];
  /** Total in USD, computed on the server from the central price list. */
  total: number;
  customerEmail?: string;
  consentAt: string;
  successUrl: string;
  returnUrl: string;
}

export type CheckoutStatus = "open" | "confirmed" | "succeeded" | "failed" | "expired" | "unknown";

export interface PaymentProvider {
  id: string;
  name: string;
  isConfigured(): boolean;
  createCheckout(input: CheckoutInput): Promise<{ id: string; url: string }>;
  getCheckout(id: string): Promise<{ status: CheckoutStatus; email: string | null; total: number | null; items: string | null }>;
}

export class PaymentsNotConfiguredError extends Error {
  constructor() {
    super("Payments are not configured. Set POLAR_ACCESS_TOKEN and POLAR_ORDER_PRODUCT_ID.");
    this.name = "PaymentsNotConfiguredError";
  }
}

/** Compact, metadata-safe encoding of cart lines: "norte:standard|sobremesa:studio". */
export function encodeItems(lines: Pick<PricedLine, "slug" | "license">[]): string {
  return lines.map((l) => `${l.slug}:${l.license}`).join("|");
}

export function decodeItems(value: unknown): { slug: string; license: string }[] {
  if (typeof value !== "string" || value.length > 500) return [];
  return value
    .split("|")
    .map((pair) => pair.split(":"))
    .filter((p): p is [string, string] => p.length === 2 && /^[a-z0-9-]+$/.test(p[0]!) && /^[a-z]+$/.test(p[1]!))
    .map(([slug, license]) => ({ slug, license }));
}
