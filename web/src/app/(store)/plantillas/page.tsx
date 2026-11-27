import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogClient } from "@/components/store/catalog-client";
import { ProductCard } from "@/components/store/product-card";
import { Eyebrow } from "@/components/ui/tag";
import { products } from "@/data/products";
import { sortProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Plantillas web",
  description: "Plantillas web profesionales por rubro: restaurantes, inmobiliarias, agencias, barberías, gimnasios, portfolios, landing pages y tiendas online. Precios en pesos.",
  alternates: { canonical: "/plantillas" },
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

export default function PlantillasPage() {
  return (
    <div className="container-x pt-14 md:pt-20">
      <Eyebrow dot>Catálogo</Eyebrow>
      <div className="mt-6 grid gap-6 pb-10 md:grid-cols-12 md:items-end">
        <h1 className="text-headline font-semibold md:col-span-8">
          Cada plantilla, <span className="serif-accent">pensada para un negocio real.</span>
        </h1>
        <p className="max-w-sm text-[15px] leading-relaxed text-muted md:col-span-4 md:justify-self-end">
          Filtrá por rubro o plataforma, buscá por tipo de negocio y mirá la demo en vivo antes de comprar.
        </p>
      </div>
      <Suspense fallback={<CatalogFallback />}>
        <CatalogClient />
      </Suspense>
    </div>
  );
}
