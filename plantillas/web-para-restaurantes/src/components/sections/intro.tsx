import { config, tx } from "@/lib/site";
import type { Locale } from "@/lib/types";
import { Photo } from "../photo";
import { SectionHeading } from "./section-heading";

export function Intro({ locale }: { locale: Locale }) {
  const { intro } = config;
  return (
    <section id="nosotros" aria-labelledby="intro-title" className="bg-paper py-28 text-ink md:py-40">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 md:grid-cols-12 md:items-end">
          <SectionHeading index="01" eyebrow={tx(intro.eyebrow, locale)} title={tx(intro.title, locale)} id="intro-title" tone="light" className="md:col-span-7" />
          <div className="prose-noir text-[17px] leading-[1.75] text-ink/75 md:col-span-5 md:col-start-8">
            {intro.paragraphs.map((p, i) => (
              <p key={i} data-reveal style={{ ["--d" as string]: `${200 + i * 120}ms` }}>
                {tx(p, locale)}
              </p>
            ))}
          </div>
        </div>

        <div className="mt-16 grid gap-6 md:mt-24 md:grid-cols-12">
          <figure data-reveal="image" className="zoom-on-hover relative aspect-[4/5] overflow-hidden xs:aspect-[4/3] md:col-span-8 md:aspect-[16/10]">
            <Photo photo={intro.photo} locale={locale} sizes="(min-width: 768px) 66vw, 100vw" />
          </figure>
          <dl className="grid grid-cols-3 border-t border-ink/15 md:col-span-4 md:grid-cols-1 md:border-t-0 md:border-l md:pl-10">
            {intro.facts.map((f, i) => (
              <div
                key={i}
                data-reveal
                style={{ ["--d" as string]: `${i * 120}ms` }}
                className="flex flex-col justify-center gap-2 border-ink/15 py-6 pr-3 not-last:border-r md:border-b md:py-8 md:pr-0 md:not-last:border-r-0 md:last:border-b-0"
              >
                <dt className="order-2 text-[13px] leading-snug text-ink/70">{tx(f.label, locale)}</dt>
                <dd className="numeral order-1 text-[clamp(2.6rem,5vw,4.5rem)] leading-none text-accent-ink">{tx(f.value, locale)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
