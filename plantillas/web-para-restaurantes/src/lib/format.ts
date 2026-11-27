import { config } from "./site";
import type { Locale } from "./types";

const priceFormatters = new Map<string, Intl.NumberFormat>();

export function numberLocale(locale: Locale): string {
  return config.currency.formatLocale[locale] ?? locale;
}

export function formatPrice(value: number, locale: Locale): string {
  const key = `${locale}`;
  let f = priceFormatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat(numberLocale(locale), {
      style: "currency",
      currency: config.currency.code,
      currencyDisplay: "narrowSymbol",
      maximumFractionDigits: 0,
      minimumFractionDigits: 0,
    });
    priceFormatters.set(key, f);
  }
  return f.format(value);
}

export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}
