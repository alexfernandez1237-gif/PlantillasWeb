import type { CategoryId } from "@/data/categories";
import { getFromPrice, products, type PlatformId, type Product } from "@/data/products";

export type SortKey = "featured" | "popular" | "newest" | "price-asc" | "price-desc";

export const sortOptions: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Destacadas" },
  { value: "popular", label: "Más elegidas" },
  { value: "newest", label: "Más nuevas" },
  { value: "price-asc", label: "Menor precio" },
  { value: "price-desc", label: "Mayor precio" },
];

export interface CatalogQuery {
  q?: string;
  category?: CategoryId | "all";
  platform?: PlatformId | "all";
  sort?: SortKey;
}

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

/** Full-text match on name, tagline, industry, categories, features and keywords. */
export function matchesQuery(product: Product, q: string): boolean {
  const terms = normalize(q).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const haystack = normalize(
    [
      product.name,
      product.shortName,
      product.tagline,
      product.summary,
      product.industry,
      product.platform,
      ...product.categories,
      ...product.highlights,
      ...product.keywords,
      ...product.features.map((f) => f.title),
    ].join(" "),
  );
  return terms.every((t) => haystack.includes(t));
}

export function sortProducts(list: Product[], sort: SortKey = "featured"): Product[] {
  const copy = [...list];
  switch (sort) {
    case "popular":
      return copy.sort((a, b) => b.popularity - a.popularity);
    case "newest":
      return copy.sort((a, b) => b.releasedAt.localeCompare(a.releasedAt));
    case "price-asc":
      return copy.sort((a, b) => getFromPrice(a.slug) - getFromPrice(b.slug));
    case "price-desc":
      return copy.sort((a, b) => getFromPrice(b.slug) - getFromPrice(a.slug));
    case "featured":
    default:
      // Featured first, then available before coming soon, then catalog number.
      return copy.sort((a, b) => {
        const fa = a.tags.includes("featured") ? 0 : 1;
        const fb = b.tags.includes("featured") ? 0 : 1;
        if (fa !== fb) return fa - fb;
        const sa = a.status === "available" ? 0 : 1;
        const sb = b.status === "available" ? 0 : 1;
        if (sa !== sb) return sa - sb;
        return a.number.localeCompare(b.number);
      });
  }
}

export function queryCatalog({ q = "", category = "all", platform = "all", sort = "featured" }: CatalogQuery): Product[] {
  const filtered = products.filter(
    (p) =>
      (category === "all" || p.categories.includes(category)) &&
      (platform === "all" || p.platform === platform) &&
      matchesQuery(p, q),
  );
  return sortProducts(filtered, sort);
}

export function productsInCategory(category: CategoryId): Product[] {
  return sortProducts(products.filter((p) => p.categories.includes(category)));
}

export function relatedProducts(product: Product, limit = 3): Product[] {
  const scored = products
    .filter((p) => p.slug !== product.slug)
    .map((p) => ({
      p,
      score:
        p.categories.filter((c) => product.categories.includes(c)).length * 2 +
        (p.platform === product.platform ? 1 : 0) +
        p.popularity / 100,
    }))
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.p);
}
