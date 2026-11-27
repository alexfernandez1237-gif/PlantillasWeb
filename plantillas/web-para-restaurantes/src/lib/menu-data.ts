import { config, tx } from "./site";
import { formatPrice } from "./format";
import type { Locale } from "./types";
import type { ClientItem } from "@/components/selection";

/** Carta resuelta para un idioma (textos y precios ya formateados). */
export function resolveMenu(locale: Locale) {
  const { menu } = config;
  const categoryLabel = (id: string) => tx(menu.categories.find((c) => c.id === id)?.label, locale);
  const items: ClientItem[] = menu.items.map((i) => ({
    id: i.id,
    category: i.category,
    categoryLabel: categoryLabel(i.category),
    name: tx(i.name, locale),
    description: tx(i.description, locale),
    price: i.price,
    priceLabel: i.price != null ? formatPrice(i.price, locale) : "",
    priceNote: tx(i.priceNote, locale),
    photo: i.photo,
    tags: i.tags ?? [],
    pairing: i.pairing,
  }));
  const categories = menu.categories.map((c) => ({
    id: c.id,
    label: tx(c.label, locale),
    description: tx(c.description, locale),
    cover: c.cover,
    count: items.filter((i) => i.category === c.id).length,
  }));
  const diets = menu.diets.map((d) => ({ id: d.id, label: tx(d.label, locale), short: d.short }));
  const tasting = menu.tasting
    ? {
        title: tx(menu.tasting.title, locale),
        description: tx(menu.tasting.description, locale),
        price: formatPrice(menu.tasting.price, locale),
        pairingPrice: menu.tasting.pairingPrice != null ? formatPrice(menu.tasting.pairingPrice, locale) : "",
        note: tx(menu.tasting.note, locale),
      }
    : null;
  return { items, categories, diets, tasting, footnote: tx(menu.footnote, locale) };
}

export type ResolvedMenu = ReturnType<typeof resolveMenu>;
