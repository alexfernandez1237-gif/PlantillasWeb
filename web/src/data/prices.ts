/**
 * ─────────────────────────────────────────────────────────────
 *  CENTRAL PRICE LIST (USD)
 *  Edit prices here only. The UI, the cart and the server-side
 *  checkout all read from this file — the browser never decides a price.
 *
 *  License keys:
 *   - standard → 1 website (yours or one client's)
 *   - studio   → unlimited client websites for one studio (≤ 5 people)
 *   - store    → 1 Shopify store (themes)
 *  A product without a key does not offer that license.
 * ─────────────────────────────────────────────────────────────
 */
export const prices = {
  norte: { standard: 99, studio: 249 },
  sobremesa: { standard: 79, studio: 199 },
  domus: { standard: 99, studio: 249 },
  "folio-pro": { standard: 59, studio: 149 },
  "folio-lite": { standard: 0 },
  aperture: { standard: 69, studio: 169 },
  fade: { standard: 69, studio: 169 },
  rep: { standard: 69, studio: 169 },
  cohort: { standard: 69, studio: 169 },
  orbit: { standard: 59, studio: 149 },
  counsel: { standard: 79, studio: 199 },
  drop: { store: 179 },
  ritual: { store: 179 },
} as const satisfies Record<string, Partial<Record<"standard" | "studio" | "store", number>>>;

export type PricedSlug = keyof typeof prices;
