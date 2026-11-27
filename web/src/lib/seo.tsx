import type { Product } from "@/data/products";
import { getLicenseOptions } from "@/data/products";
import { site } from "@/data/site";
import { getPreviews } from "./previews";

type Json = Record<string, unknown>;

/** Renderiza JSON-LD de forma segura (escapa "<" para evitar inyección de scripts). */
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
      target: `${site.url}/plantillas?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

/** Producto + ofertas. No se emiten calificaciones ni reseñas (todavía no existen). */
export function productJsonLd(product: Product): Json {
  const url = `${site.url}/plantillas/${product.slug}`;
  const image = getPreviews(product.slug).desktop;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${product.name} — plantilla web`,
    description: product.summary,
    sku: `plinto-${product.slug}`,
    brand: { "@type": "Brand", name: site.name },
    category: "Plantillas web",
    url,
    ...(image ? { image: `${site.url}${image.src}` } : {}),
    offers: getLicenseOptions(product.slug).map((o) => ({
      "@type": "Offer",
      name: `Licencia ${o.license === "studio" ? "Estudio" : o.license === "store" ? "Tienda" : "Estándar"}`,
      price: o.price.toFixed(2),
      priceValidUntil: "2027-12-31",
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
