import type { MetadataRoute } from "next";
import { categories } from "@/data/categories";
import { products } from "@/data/products";
import { site } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/templates", "/about", "/contact", "/faq", "/license", "/refund-policy", "/privacy", "/terms"];
  return [
    ...staticRoutes.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...categories.map((c) => ({ url: `${site.url}/categories/${c.id}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: `${site.url}/templates/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.9 })),
  ];
}
