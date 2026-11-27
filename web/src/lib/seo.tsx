import type { Product } from "@/data/products";
import { getLicenseOptions } from "@/data/products";
import { site } from "@/data/site";
import { getPreviews } from "./previews";

type Json = Record<string, unknown>;

/** Renders JSON-LD safely (escapes "<" to prevent script injection). */
export function JsonLd({ data }: { data: Json | Json[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function organizationJsonLd(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: site.url,
    logo: `${site.url}/icon.svg`,
    email: site.email,
  };
}

export function websiteJsonLd(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: site.url,
    potentialAction: {
      "@type": "SearchAction",
      target: `${site.url}/templates?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

/** Product + offers. No ratings or reviews are emitted (none exist yet). */
export function productJsonLd(product: Product): Json {
  const url = `${site.url}/templates/${product.slug}`;
  const image = getPreviews(product.slug).desktop;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${product.name} — ${product.industry} website template`,
    description: product.summary,
    sku: `plinto-${product.slug}`,
    brand: { "@type": "Brand", name: site.name },
    category: "Website templates",
    url,
    ...(image ? { image: `${site.url}${image.src}` } : {}),
    offers: getLicenseOptions(product.slug).map((o) => ({
      "@type": "Offer",
      name: `${o.license} license`,
      price: o.price.toFixed(2),
      priceCurrency: site.currency,
      availability: product.status === "available" ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
      url,
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${site.url}${it.path}`,
    })),
  };
}
