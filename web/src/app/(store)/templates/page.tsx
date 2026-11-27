import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogClient } from "@/components/store/catalog-client";
import { ProductCard } from "@/components/store/product-card";
import { Eyebrow } from "@/components/ui/tag";
import { products } from "@/data/products";
import { sortProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "All templates",
  description: "Browse premium, industry-specific website templates for Framer and Shopify — restaurants, agencies, real estate, portfolios, landing pages and ecommerce.",
  alternates: { canonical: "/templates" },
};

function CatalogFallback() {
  return (
    <div className="mt-24 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
      {sortProducts(products).map((p) => (
        <ProductCard key={p.slug} product={p} />
      ))}
    </div>
  );
}

export default function TemplatesPage() {
  return (
    <div className="container-x pt-14 md:pt-20">
      <Eyebrow dot>Catalog</Eyebrow>
      <div className="mt-6 grid gap-6 pb-10 md:grid-cols-12 md:items-end">
        <h1 className="text-headline font-semibold md:col-span-8">
          Every template, <span className="serif-accent">built for a real business.</span>
        </h1>
        <p className="max-w-sm text-[15px] leading-relaxed text-muted md:col-span-4 md:justify-self-end">
          Filter by category or platform, search by industry, and open any live demo before you buy.
        </p>
      </div>
      <Suspense fallback={<CatalogFallback />}>
        <CatalogClient />
      </Suspense>
    </div>
  );
}
