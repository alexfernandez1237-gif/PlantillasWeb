import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { categories } from "@/data/categories";
import { homeFaqs } from "@/data/faqs";
import { platforms, products } from "@/data/products";
import { site } from "@/data/site";
import { sampleTestimonials } from "@/data/testimonials";
import { productsInCategory, sortProducts } from "@/lib/catalog";
import { cn } from "@/lib/format";
import { getPreviews } from "@/lib/previews";
import { PriceLabel, ProductCard } from "../store/product-card";
import { Accordion } from "../ui/accordion";
import { ButtonLink } from "../ui/button";
import {
  IconArrowRight,
  IconArrowUpRight,
  IconBolt,
  IconGlobe,
  IconHandoff,
  IconLayers,
  IconLicense,
  IconRefresh,
  IconSliders,
} from "../ui/icons";
import { Reveal } from "../ui/reveal";
import { Eyebrow } from "../ui/tag";

export function SectionHeading({
  eyebrow,
  title,
  text,
  action,
  className,
  inverse = false,
}: {
  eyebrow: string;
  title: ReactNode;
  text?: string;
  action?: ReactNode;
  className?: string;
  inverse?: boolean;
}) {
  return (
    <div className={cn("grid gap-6 md:grid-cols-12 md:items-end", className)}>
      <div className="md:col-span-8">
        <Eyebrow dot className={inverse ? "text-paper/60" : undefined}>
          {eyebrow}
        </Eyebrow>
        <h2 className="mt-5 max-w-[18ch] text-headline font-semibold">{title}</h2>
      </div>
      <div className="md:col-span-4 md:justify-self-end md:text-right">
        {text && <p className={cn("max-w-sm text-[15px] leading-relaxed md:ml-auto", inverse ? "text-paper/65" : "text-muted")}>{text}</p>}
        {action && <div className="mt-5">{action}</div>}
      </div>
    </div>
  );
}

/* ───────────────────────── Industries marquee ───────────────────────── */
export function IndustryMarquee() {
  const items = ["Restaurants", "Agencies", "Real estate", "Photographers", "Barbershops", "Gyms", "Law firms", "Courses", "Launches", "Streetwear", "Beauty"];
  const row = [...items, ...items];
  return (
    <div className="mt-20 overflow-hidden border-y border-line py-7 md:mt-28" aria-label="Industries we design for">
      <div className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap">
        {row.map((it, i) => (
          <span key={i} className="flex items-center gap-10 text-[clamp(1.75rem,1.2rem+1.6vw,2.75rem)] font-medium tracking-[-0.04em]">
            {it}
            <span className="serif-accent text-vermilion" aria-hidden>
              ✶
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── Brand intro ───────────────────────── */
export function BrandIntro() {
  const available = products.filter((p) => p.status === "available").length;
  const principles = [
    { n: "01", t: "Built by industry", x: "Every template starts from how a specific business actually works — menus, bookings, listings — not from a generic layout." },
    { n: "02", t: "Functional, not decorative", x: "CMS collections, filters and integration patterns are part of the product. The demo is the website, working." },
    { n: "03", t: "Made to hand off", x: "Variables for rebranding, guides, and a handoff kit so your client can edit without calling you." },
  ];
  return (
    <section className="container-x py-24 md:py-36">
      <div className="grid gap-14 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <Eyebrow dot>About {site.name}</Eyebrow>
          <h2 className="mt-5 text-headline font-semibold">
            A template studio, <span className="serif-accent">not a marketplace.</span>
          </h2>
          <p className="mt-7 max-w-md text-[17px] leading-relaxed text-muted">
            We design a small catalog of websites, each one for a specific kind of business, and we maintain them like
            products — with changelogs, support and updates.
          </p>
          <dl className="mt-12 grid grid-cols-3 gap-6 border-t border-line pt-8">
            {[
              [String(available), "templates in the catalog"],
              [String(Object.keys(platforms).length), "platforms"],
              ["EN + ES", "copy included"],
            ].map(([v, l]) => (
              <div key={l} className="flex flex-col-reverse">
                <dt className="mt-1 text-[13px] text-muted">{l}</dt>
                <dd className="text-[28px] font-semibold tracking-[-0.04em]">{v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
        <ol className="lg:col-span-6 lg:col-start-7">
          {principles.map((p, i) => (
            <Reveal key={p.n} as="li" delay={i * 90} className="grid grid-cols-[3rem_1fr] gap-4 border-t border-line py-9 first:border-t-0 first:pt-0 md:grid-cols-[5rem_1fr]">
              <span className="font-mono text-[12px] text-muted">{p.n}</span>
              <div>
                <h3 className="text-[26px] font-medium tracking-[-0.03em]">{p.t}</h3>
                <p className="mt-3 max-w-md leading-relaxed text-muted">{p.x}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────────────────── Featured catalog ───────────────────────── */
export function FeaturedCatalog() {
  const featured = sortProducts(products.filter((p) => p.tags.includes("featured")), "featured").slice(0, 4);
  return (
    <section className="container-x pb-24 md:pb-36">
      <SectionHeading
        eyebrow="Featured templates"
        title={
          <>
            Start with the <span className="serif-accent">studio’s picks.</span>
          </>
        }
        action={
          <ButtonLink href="/templates" variant="secondary">
            View all templates <IconArrowRight size={16} />
          </ButtonLink>
        }
      />
      <div className="mt-14 grid gap-x-6 gap-y-16 md:grid-cols-2">
        {featured.map((p, i) => (
          <Reveal key={p.slug} delay={(i % 2) * 120}>
            <ProductCard product={p} size="large" />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── Categories ───────────────────────── */
export function CategoryGrid() {
  return (
    <section className="bg-paper-2 py-24 md:py-36">
      <div className="container-x">
        <SectionHeading
          eyebrow="Categories"
          title={
            <>
              Find the template built for <span className="serif-accent">your kind of business.</span>
            </>
          }
          text="Five categories, each with templates designed around how that business sells."
        />
        <div className="mt-14 grid gap-3 md:grid-cols-6">
          {categories.map((c, i) => {
            const list = productsInCategory(c.id);
            const thumbs = list.slice(0, 3);
            return (
              <Reveal key={c.id} delay={i * 70} className={cn(i < 2 ? "md:col-span-3" : "md:col-span-2")}>
                <Link
                  href={`/categories/${c.id}`}
                  className="group flex h-full flex-col justify-between rounded-[20px] bg-paper p-6 ring-1 ring-line transition-[background-color,box-shadow] duration-500 hover:bg-white hover:shadow-[0_24px_50px_-28px_rgba(14,14,17,0.35)] md:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="eyebrow text-muted">{String(list.length).padStart(2, "0")} templates</p>
                      <h3 className="mt-3 text-[28px] font-medium tracking-[-0.035em]">{c.name}</h3>
                      <p className="mt-2 max-w-xs text-[14px] leading-relaxed text-muted">{c.description}</p>
                    </div>
                    <span className="grid size-10 shrink-0 place-items-center rounded-full border border-line transition-all duration-500 group-hover:rotate-45 group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
                      <IconArrowUpRight size={16} />
                    </span>
                  </div>
                  <div className={cn("mt-10 flex -space-x-6", i < 2 ? "h-28 md:h-36" : "h-24")}>
                    {thumbs.map((p, k) => {
                      const img = getPreviews(p.slug).desktop;
                      return (
                        <div
                          key={p.slug}
                          className="relative aspect-[16/10] h-full overflow-hidden rounded-lg bg-mist shadow-md ring-1 ring-ink/10 transition-transform duration-500 group-hover:-translate-y-1"
                          style={{ zIndex: 3 - k, transitionDelay: `${k * 60}ms` }}
                        >
                          {img ? (
                            <Image src={img.src} alt="" fill sizes="240px" className="object-cover object-top" />
                          ) : (
                            <span className="absolute inset-0" style={{ background: p.swatch[0] }} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Most popular ───────────────────────── */
export function PopularList() {
  const top = sortProducts(products.filter((p) => p.status === "available"), "popular").slice(0, 5);
  return (
    <section className="container-x py-24 md:py-36">
      <SectionHeading
        eyebrow="Most popular"
        title={
          <>
            What studios <span className="serif-accent">reach for first.</span>
          </>
        }
        text="Preview ranking based on demo data. At launch, it will reflect real purchases."
      />
      <ol className="mt-14 border-t border-line">
        {top.map((p, i) => {
          const img = getPreviews(p.slug).desktop;
          return (
            <Reveal as="li" key={p.slug} delay={i * 60}>
              <Link
                href={`/templates/${p.slug}`}
                className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 border-b border-line py-5 transition-colors hover:bg-ink/[0.025] md:grid-cols-[4rem_10rem_1fr_12rem_6rem_2.5rem] md:gap-6 md:px-2"
              >
                <span className="font-mono text-[13px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                <span className="relative hidden aspect-[16/10] overflow-hidden rounded-md bg-mist ring-1 ring-line md:block">
                  {img ? <Image src={img.src} alt="" fill sizes="160px" className="object-cover object-top transition-transform duration-700 group-hover:scale-105" /> : <span className="absolute inset-0" style={{ background: p.swatch[0] }} />}
                </span>
                <span className="min-w-0">
                  <span className="block text-[22px] font-medium tracking-[-0.03em] md:text-[26px]">{p.name}</span>
                  <span className="block truncate text-[14px] text-muted md:hidden">{p.industry}</span>
                </span>
                <span className="hidden text-[14px] text-muted md:block">{p.industry}</span>
                <span className="text-right text-[16px] font-medium md:text-left">
                  <PriceLabel product={p} />
                </span>
                <span className="hidden size-10 place-items-center rounded-full border border-line transition-all group-hover:border-ink group-hover:bg-ink group-hover:text-paper md:grid">
                  <IconArrowRight size={16} />
                </span>
              </Link>
            </Reveal>
          );
        })}
      </ol>
    </section>
  );
}

/* ───────────────────────── Benefits ───────────────────────── */
export function Benefits() {
  const items = [
    { icon: IconLayers, t: "Real functionality", x: "Menus, bookings, schedules, listings and filters — built into the template, not promised in the description." },
    { icon: IconSliders, t: "Rebrand in minutes", x: "Color, type and spacing run on variables. Change the brand once, everything follows." },
    { icon: IconHandoff, t: "Client handoff kit", x: "A short editing video and guide for your client, so updates don’t come back to you." },
    { icon: IconLicense, t: "Clear commercial license", x: "Standard for one site, Studio for unlimited client work. Written in plain language." },
    { icon: IconRefresh, t: "Maintained like products", x: "Public changelogs and free updates. Templates evolve with the platforms they run on." },
    { icon: IconGlobe, t: "English + Spanish", x: "Native copy in both languages, ready for clients in more markets." },
  ];
  return (
    <section className="container-x pb-24 md:pb-36">
      <SectionHeading
        eyebrow="Why Plinto"
        title={
          <>
            Everything a client site needs, <span className="serif-accent">already decided.</span>
          </>
        }
      />
      <div className="mt-14 grid gap-px overflow-hidden rounded-[20px] bg-line ring-1 ring-line sm:grid-cols-2 lg:grid-cols-3">
        {items.map(({ icon: Icon, t, x }, i) => (
          <Reveal key={t} delay={(i % 3) * 80} className="bg-paper p-8 md:p-10">
            <span className="grid size-11 place-items-center rounded-full bg-ink text-paper">
              <Icon size={20} />
            </span>
            <h3 className="mt-8 text-[21px] font-medium tracking-[-0.025em]">{t}</h3>
            <p className="mt-3 leading-relaxed text-muted">{x}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── How it works ───────────────────────── */
export function HowItWorks() {
  const steps = [
    { t: "Choose", x: "Open the live demo, click through it on your phone, check the pages and the license that fits your project." },
    { t: "Check out", x: `Pay securely with card or wallet. ${site.merchantOfRecord}, our merchant of record, calculates sales tax or VAT and issues your receipt.` },
    { t: "Get instant access", x: "Your remix link (Framer) or theme file (Shopify) is delivered automatically by email and on the order page." },
    { t: "Launch", x: "Follow the guide and videos, rebrand with variables, publish — and send your client the handoff kit." },
  ];
  return (
    <section id="how-it-works" className="scroll-mt-20 bg-ink py-24 text-paper md:py-36">
      <div className="container-x">
        <SectionHeading
          inverse
          eyebrow="How it works"
          title={
            <>
              From demo to live site, <span className="serif-accent text-vermilion">in four steps.</span>
            </>
          }
          text="No accounts to create, no installs for Framer templates, no waiting for an email from a person."
        />
        <ol className="mt-16 grid gap-px overflow-hidden rounded-[20px] bg-paper/10 md:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.t} delay={i * 100} className="flex flex-col bg-ink p-8 md:min-h-[320px] md:p-9">
              <span className="font-mono text-[12px] text-paper/50">STEP {String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-20 text-[28px] font-medium tracking-[-0.035em]">{s.t}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-paper/65">{s.x}</p>
            </Reveal>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-[13px] text-paper/55">
          <span className="flex items-center gap-2"><IconBolt size={15} /> Instant, automatic delivery</span>
          <span>Prices in USD</span>
          <span>Taxes handled at checkout</span>
          <span>Free updates</span>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Testimonials (sample) ───────────────────────── */
export function Testimonials() {
  return (
    <section className="container-x py-24 md:py-36">
      <SectionHeading
        eyebrow="What buyers say"
        title={
          <>
            Built for people who <span className="serif-accent">deliver for clients.</span>
          </>
        }
        text="These are sample testimonials — placeholder content, not real customers. They will be replaced with real, permissioned reviews after launch."
      />
      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {sampleTestimonials.map((t, i) => (
          <Reveal key={i} delay={i * 90} className="flex flex-col rounded-[20px] bg-paper-2 p-8 ring-1 ring-line">
            <span className="eyebrow w-fit rounded-full border border-dashed border-line-strong px-2.5 py-1.5 text-muted">Sample · placeholder</span>
            <blockquote className="mt-8 flex-1 text-[19px] leading-[1.45] tracking-[-0.015em]">“{t.quote}”</blockquote>
            <figcaption className="mt-10 flex items-center justify-between border-t border-line pt-5 text-[14px]">
              <span>
                <span className="block font-medium">{t.name}</span>
                <span className="text-muted">{t.role}</span>
              </span>
              <span className="eyebrow text-muted">{t.product}</span>
            </figcaption>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── FAQ ───────────────────────── */
export function HomeFaq() {
  return (
    <section className="container-x pb-24 md:pb-36">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Eyebrow dot>FAQ</Eyebrow>
          <h2 className="mt-5 text-headline font-semibold">
            Questions, <span className="serif-accent">answered.</span>
          </h2>
          <p className="mt-6 max-w-xs leading-relaxed text-muted">Licensing, delivery, refunds and platforms — the essentials before you buy.</p>
          <ButtonLink href="/faq" variant="secondary" className="mt-8">
            All questions <IconArrowRight size={16} />
          </ButtonLink>
        </div>
        <Accordion items={homeFaqs} className="lg:col-span-8" />
      </div>
    </section>
  );
}

/* ───────────────────────── Final CTA ───────────────────────── */
export function FinalCta() {
  return (
    <section className="container-x">
      <div className="grain relative overflow-hidden rounded-[28px] bg-vermilion px-6 py-20 text-ink md:px-16 md:py-28">
        <div className="relative grid gap-10 md:grid-cols-12 md:items-end">
          <h2 className="text-display font-semibold md:col-span-8">
            Pick a template. <span className="serif-accent">Launch this week.</span>
          </h2>
          <div className="flex flex-wrap gap-3 md:col-span-4 md:justify-end">
            <ButtonLink href="/templates" size="lg">
              Browse templates <IconArrowRight size={16} />
            </ButtonLink>
            <ButtonLink href="/contact" variant="secondary" size="lg" className="border-ink/25">
              Ask a question
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
