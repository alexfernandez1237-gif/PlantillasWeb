import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasDemo } from "@/components/demo/registry";
import { PosterFallback } from "@/components/store/product-media";
import { ProductCard } from "@/components/store/product-card";
import { ProductGallery } from "@/components/store/product-gallery";
import { PurchasePanel } from "@/components/store/purchase-panel";
import { Accordion } from "@/components/ui/accordion";
import { IconCheck } from "@/components/ui/icons";
import { ProductTags } from "@/components/ui/tag";
import { categoryById } from "@/data/categories";
import { faqs as generalFaqs } from "@/data/faqs";
import { licenses } from "@/data/licenses";
import { getLicenseOptions, getProduct, platforms, products } from "@/data/products";
import { relatedProducts } from "@/lib/catalog";
import { formatDate, formatPrice } from "@/lib/format";
import { getPreviews } from "@/lib/previews";
import { breadcrumbJsonLd, JsonLd, productJsonLd } from "@/lib/seo";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  const image = getPreviews(product.slug).desktop;
  const title = `${product.name} — Plantilla web para ${product.industry.toLowerCase()}`;
  return {
    title,
    description: product.summary,
    alternates: { canonical: `/plantillas/${product.slug}` },
    openGraph: {
      title,
      description: product.summary,
      type: "website",
      images: image ? [{ url: image.src, width: image.width, height: image.height, alt: `Vista previa de ${product.name}` }] : undefined,
    },
  };
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="lg:col-span-4">
      <p className="eyebrow flex items-center gap-2 text-muted"><span className="size-1.5 rounded-full bg-vermilion" />{eyebrow}</p>
      <h2 className="mt-4 text-title font-semibold">{title}</h2>
    </div>
  );
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const category = categoryById[product.categories[0]!];
  const options = getLicenseOptions(product.slug);
  const previews = getPreviews(product.slug);
  const related = relatedProducts(product, 3);
  const platform = platforms[product.platform];
  const productFaqs = [...product.faqs, ...generalFaqs.filter((f) => f.group === "Soporte y reembolsos").slice(0, 2)];

  return (
    <>
      <JsonLd
        data={[
          productJsonLd(product),
          breadcrumbJsonLd([
            { name: "Plantillas", path: "/plantillas" },
            { name: category.name, path: `/categorias/${category.id}` },
            { name: product.name, path: `/plantillas/${product.slug}` },
          ]),
        ]}
      />
      <div className="container-x pt-8 md:pt-12">
        <nav aria-label="Ruta de navegación" className="text-[13px] text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/plantillas" className="hover:text-ink">Plantillas</Link></li>
            <li aria-hidden>/</li>
            <li><Link href={`/categorias/${category.id}`} className="hover:text-ink">{category.name}</Link></li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-ink">{product.name}</li>
          </ol>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <ProductGallery name={product.name} images={previews.gallery} fallback={<PosterFallback product={product} />} />
          </div>
          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <div className="flex items-center gap-3">
                <span className="eyebrow text-muted">N.º {product.number}</span>
                <ProductTags tags={product.tags} status={product.status} />
              </div>
              <h1 className="mt-4 text-[clamp(2.5rem,1.8rem+2.6vw,4rem)] font-semibold leading-[0.95] tracking-[-0.045em]">{product.name}</h1>
              <p className="mt-3 text-[13px] text-muted">
                {product.industry} · {platform.name} · v{product.version} · Actualizada el {formatDate(product.updatedAt)}
              </p>
              <p className="mt-5 text-[19px] leading-snug tracking-[-0.01em]">{product.tagline}</p>
              <div className="mt-8">
                <PurchasePanel
                  slug={product.slug}
                  name={product.name}
                  status={product.status}
                  options={options}
                  demoHref={product.demoUrl ?? (hasDemo(product.slug) ? `/demo/${product.slug}` : null)}
                  deliveryNote={platform.delivery}
                />
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Overview */}
      <section className="container-x mt-24 grid gap-10 border-t border-line pt-16 md:mt-32 lg:grid-cols-12">
        <SectionTitle eyebrow="Descripción" title="De qué se trata" />
        <div className="lg:col-span-7 lg:col-start-6">
          {product.description.map((p) => (
            <p key={p.slice(0, 20)} className="mb-5 text-[17px] leading-relaxed text-graphite">{p}</p>
          ))}
          <ul className="mt-8 flex flex-wrap gap-2">
            {product.highlights.map((h) => (
              <li key={h} className="rounded-full border border-line-strong px-4 py-2 text-[13.5px]">{h}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Features */}
      <section className="container-x mt-20 grid gap-10 border-t border-line pt-16 lg:grid-cols-12">
        <SectionTitle eyebrow="Características" title="Qué hace" />
        <div className="grid gap-px overflow-hidden rounded-[18px] bg-line ring-1 ring-line sm:grid-cols-2 lg:col-span-8">
          {product.features.map((f) => (
            <div key={f.title} className="bg-paper p-7">
              <h3 className="text-[17px] font-medium tracking-[-0.015em]">{f.title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pages + What's included */}
      <section className="container-x mt-20 grid gap-10 border-t border-line pt-16 lg:grid-cols-12">
        <SectionTitle eyebrow="Qué incluye" title="Páginas y qué recibís" />
        <div className="grid gap-10 md:grid-cols-2 lg:col-span-8">
          <div>
            <h3 className="eyebrow text-muted">Páginas incluidas ({product.pages.length})</h3>
            <ol className="mt-4 border-t border-line">
              {product.pages.map((pg, i) => (
                <li key={pg} className="flex gap-4 border-b border-line py-3 text-[15px]">
                  <span className="w-6 font-mono text-[11px] leading-6 text-muted">{String(i + 1).padStart(2, "0")}</span>
                  {pg}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="eyebrow text-muted">Qué incluye la compra</h3>
            <ul className="mt-4 space-y-3">
              {product.includes.map((inc) => (
                <li key={inc} className="flex gap-3 text-[15px] leading-snug">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-ink text-paper"><IconCheck size={12} /></span>
                  {inc}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[13.5px] leading-relaxed text-muted">{platform.note}</p>
          </div>
        </div>
      </section>

      {/* Compatibility */}
      <section className="container-x mt-20 grid gap-10 border-t border-line pt-16 lg:grid-cols-12">
        <SectionTitle eyebrow="Compatibilidad" title="Requisitos" />
        <dl className="lg:col-span-8">
          {product.compatibility.map((c) => (
            <div key={c.label} className="grid gap-1 border-b border-line py-4 sm:grid-cols-3">
              <dt className="text-[14px] text-muted">{c.label}</dt>
              <dd className="text-[15px] sm:col-span-2">{c.value}</dd>
            </div>
          ))}
          {product.integrations.length > 0 && (
            <div className="grid gap-1 border-b border-line py-4 sm:grid-cols-3">
              <dt className="text-[14px] text-muted">Integraciones</dt>
              <dd className="flex flex-wrap gap-2 sm:col-span-2">
                {product.integrations.map((it) => (
                  <span key={it} className="rounded-full bg-ink/[0.05] px-3 py-1 text-[13px]">{it}</span>
                ))}
              </dd>
            </div>
          )}
        </dl>
      </section>

      {/* Licenses */}
      <section className="container-x mt-20 grid gap-10 border-t border-line pt-16 lg:grid-cols-12">
        <SectionTitle eyebrow="Licencias" title="Elegí la licencia que te sirve" />
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
          {options.map((o) => (
            <div key={o.license} className="rounded-[18px] bg-paper-2 p-7 ring-1 ring-line">
              <div className="flex items-baseline justify-between">
                <h3 className="text-xl font-medium">{licenses[o.license].name}</h3>
                <span className="whitespace-nowrap text-xl font-medium tabular-nums">{product.status === "coming-soon" ? "—" : formatPrice(o.price)}</span>
              </div>
              <ul className="mt-5 space-y-2 text-[14.5px] text-muted">
                {licenses[o.license].points.map((pt) => (
                  <li key={pt} className="flex gap-2.5"><IconCheck size={16} className="mt-0.5 shrink-0 text-ink" />{pt}</li>
                ))}
              </ul>
            </div>
          ))}
          <p className="text-[13.5px] text-muted sm:col-span-2">
            Ninguna licencia permite revender ni compartir la plantilla. <Link href="/licencia" className="underline underline-offset-4 hover:text-ink">Ver la licencia completa</Link>.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-x mt-20 grid gap-10 border-t border-line pt-16 lg:grid-cols-12">
        <SectionTitle eyebrow="Preguntas" title="Preguntas frecuentes" />
        <Accordion items={productFaqs} className="lg:col-span-8" />
      </section>

      {/* Changelog */}
      <section className="container-x mt-20 grid gap-10 border-t border-line pt-16 lg:grid-cols-12">
        <SectionTitle eyebrow="Historial" title="Versiones y cambios" />
        <ol className="lg:col-span-8">
          {product.changelog.map((c) => (
            <li key={c.version} className="grid gap-1 border-b border-line py-4 sm:grid-cols-6">
              <span className="font-mono text-[13px]">v{c.version}</span>
              <span className="text-[14px] text-muted sm:col-span-2">{formatDate(c.date)}</span>
              <span className="text-[15px] sm:col-span-3">{c.notes}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Related */}
      <section className="container-x mt-28 border-t border-line pt-16">
        <div className="flex items-end justify-between gap-6">
          <h2 className="text-title font-semibold">También te puede interesar</h2>
          <Link href="/plantillas" className="text-[14px] text-muted hover:text-ink">Ver todas →</Link>
        </div>
        <div className="mt-10 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>
    </>
  );
}
