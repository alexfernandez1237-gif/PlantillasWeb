import { z } from "zod";
import type { LicenseId } from "@/data/licenses";
import { getProduct, getUnitPrice } from "@/data/products";

/** What the browser stores: only identifiers, never prices. */
export interface CartItem {
  slug: string;
  license: LicenseId;
}

export interface PricedLine extends CartItem {
  name: string;
  number: string;
  unitPrice: number;
}

export const MAX_CART_LINES = 20;

export const cartItemSchema = z.object({
  slug: z.string().min(1).max(64).regex(/^[a-z0-9-]+$/),
  license: z.enum(["standard", "studio", "store"]),
});

export const cartSchema = z.array(cartItemSchema).min(1).max(MAX_CART_LINES);

export function lineKey(item: CartItem): string {
  return `${item.slug}:${item.license}`;
}

/**
 * Resolves cart items against the central catalog.
 * Unknown products, unavailable products and licenses a product does not offer are dropped.
 * Duplicate lines (same product + license) are collapsed — digital licenses have no quantity.
 */
export function priceCart(items: CartItem[]): { lines: PricedLine[]; total: number; rejected: CartItem[] } {
  const seen = new Set<string>();
  const lines: PricedLine[] = [];
  const rejected: CartItem[] = [];
  for (const item of items) {
    const key = lineKey(item);
    if (seen.has(key)) continue;
    seen.add(key);
    const product = getProduct(item.slug);
    const unitPrice = getUnitPrice(item.slug, item.license);
    if (!product || unitPrice === null || product.status !== "available") {
      rejected.push(item);
      continue;
    }
    lines.push({ ...item, name: product.name, number: product.number, unitPrice });
  }
  const total = lines.reduce((sum, l) => sum + l.unitPrice, 0);
  return { lines, total, rejected };
}
