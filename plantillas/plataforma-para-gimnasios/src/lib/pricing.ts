/** Precios de membresías (compartido entre servidor y cliente). Montos en centavos. */
export type Duration = "monthly" | "quarterly" | "annual";
export type Durations = Record<Duration, { enabled: boolean; discountPct: number }>;

export const DURATION_MONTHS: Record<Duration, number> = { monthly: 1, quarterly: 3, annual: 12 };
export const DURATION_LABEL: Record<Duration, string> = { monthly: "Mensual", quarterly: "Trimestral", annual: "Anual" };
export const DURATION_PERIOD: Record<Duration, string> = { monthly: "mes", quarterly: "trimestre", annual: "año" };

export function planPrice(monthlyCents: number, durations: Durations, d: Duration) {
  const months = DURATION_MONTHS[d];
  const discount = durations[d]?.discountPct ?? 0;
  const full = monthlyCents * months;
  const total = Math.round((full * (100 - discount)) / 100 / 100) * 100; // redondeo a pesos enteros
  return { total, perMonth: Math.round(total / months), full, discountPct: discount, savings: full - total };
}

export type PromoLike = { kind: "percent" | "fixed"; value: number };
export function applyPromo(totalCents: number, promo: PromoLike | null) {
  if (!promo) return { total: totalCents, discount: 0 };
  const discount = promo.kind === "percent" ? Math.round((totalCents * promo.value) / 100 / 100) * 100 : Math.min(totalCents, promo.value);
  return { total: Math.max(0, totalCents - discount), discount };
}

export function formatMoney(cents: number, currency = "ARS", locale = "es-AR") {
  return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: cents % 100 === 0 ? 0 : 2 }).format(cents / 100);
}
