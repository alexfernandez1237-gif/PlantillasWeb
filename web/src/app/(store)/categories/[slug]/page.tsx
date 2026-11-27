import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/store/product-card";
import { Eyebrow } from "@/components/ui/tag";
import { categories, categoryById, type CategoryId } from "@/data/categories";
import { productsInCategory } from "@/lib/catalog";
import { cn } from "@/lib/format";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo";

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = categoryById[slug as CategoryId];
  if (!category) return {};
  return {
    title: category.title,
    description: `${category.description} ${category.intro}`.slice(0, 300),
    alternates: { canonical: `/categories/${category.id}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = categoryById[slug as CategoryId];
  if (!category) notFound();
  const list = productsInCategory(category.id);

  return (
    <div className="container-x pt-14 md:pt-20">
      <JsonLd data={breadcrumbJsonLd([{ name: "Templates", path: "/templates" }, { name: category.name, path: `/categories/${category.id}` }])} />
      <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
        <Link href="/templates" className="hover:text-ink">Templates</Link> <span aria-hidden>/</span> <span className="text-ink">{category.name}</span>
      </nav>
      <div className="mt-8 grid gap-8 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <Eyebrow dot>{String(list.length).padStart(2, "0")} templates</Eyebrow>
          <h1 className="mt-5 text-display font-semibold">{category.name}</h1>
        </div>
        <p className="max-w-md text-[17px] leading-relaxed text-muted md:col-span-4 md:justify-self-end">{category.intro}</p>
      </div>

      <div className="no-scrollbar mt-12 flex gap-2 overflow-x-auto border-y border-line py-4" role="navigation" aria-label="Other categories">
        <Link href="/templates" className="h-9 shrink-0 rounded-full bg-ink/[0.04] px-4 text-[13.5px] leading-9 hover:bg-ink/[0.08]">All templates</Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/categories/${c.id}`}
            aria-current={c.id === category.id ? "page" : undefined}
            className={cn("h-9 shrink-0 rounded-full px-4 text-[13.5px] leading-9 transition-colors", c.id === category.id ? "bg-ink text-paper" : "bg-ink/[0.04] hover:bg-ink/[0.08]")}
          >
            {c.name}
          </Link>
        ))}
      </div>

      <div className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p, i) => (
          <ProductCard key={p.slug} product={p} priority={i < 3} />
        ))}
      </div>

      <section className="mt-28 grid gap-8 rounded-[24px] bg-paper-2 p-8 ring-1 ring-line md:grid-cols-12 md:p-12">
        <h2 className="text-title font-semibold md:col-span-5">{category.title}</h2>
        <div className="space-y-4 text-[15px] leading-relaxed text-muted md:col-span-7">
          <p>{category.description} Every template in this category ships with a live demo, a customization guide, video walkthroughs and a client handoff kit.</p>
          <p>
            Choose the <Link href="/license" className="text-ink underline underline-offset-4">Standard license</Link> for one website or the Studio license if you build for several clients. Payments and sales tax are handled at checkout by our merchant of record.
          </p>
        </div>
      </section>
    </div>
  );
}
