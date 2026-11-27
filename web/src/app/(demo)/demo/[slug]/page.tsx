import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demos } from "@/components/demo/registry";
import { DemoShell } from "@/components/demo/kit";
import { DemoBar } from "@/components/demo/demo-bar";
import { getFromPrice, getProduct, products } from "@/data/products";

export function generateStaticParams() {
  return products.filter((p) => p.slug in demos).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  return {
    title: `${product.name} — Demo en vivo`,
    description: `Demo en vivo de la ${product.name}. ${product.summary}`,
    robots: { index: false, follow: true },
  };
}

export default async function DemoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  const demo = demos[slug];
  if (!product || !demo) notFound();
  const { Page, theme } = demo;
  return (
    <DemoShell theme={theme}>
      <div id="top" />
      <Page />
      <DemoBar
        slug={product.slug}
        name={product.shortName}
        number={product.number}
        price={product.status === "coming-soon" ? null : getFromPrice(product.slug)}
      />
    </DemoShell>
  );
}
