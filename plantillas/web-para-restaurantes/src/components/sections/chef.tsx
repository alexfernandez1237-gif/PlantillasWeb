import { config, tx } from "@/lib/site";
import type { Locale } from "@/lib/types";
import { Photo } from "../photo";
import { SectionHeading } from "./section-heading";

export function Chef({ locale }: { locale: Locale }) {
  const { chef } = config;
  return (
    <section id="chef" aria-labelledby="chef-title" className="overflow-hidden bg-graphite py-28 md:py-40">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <figure data-reveal="image" className="grain zoom-on-hover relative -mx-5 aspect-[4/5] overflow-hidden sm:mx-0 lg:col-span-6 lg:aspect-[5/6]">
            <Photo photo={chef.photo} locale={locale} sizes="(min-width: 1024px) 50vw, 100vw" />
            <figcaption className="absolute bottom-0 left-0 bg-ink/80 px-5 py-4 backdrop-blur-sm sm:px-6">
              <span className="display block text-xl">{chef.name}</span>
              <span className="mt-1 block text-[12px] tracking-[0.14em] text-paper/60 uppercase">{tx(chef.role, locale)}</span>
            </figcaption>
          </figure>

          <div className="flex flex-col justify-center lg:col-span-5 lg:col-start-8">
            <SectionHeading index="03" eyebrow={tx(chef.eyebrow, locale)} title={tx(chef.title, locale)} id="chef-title" />
            <div className="prose-noir mt-10 text-[16px] leading-[1.8] text-paper/70">
              {chef.story.map((p, i) => (
                <p key={i} data-reveal style={{ ["--d" as string]: `${i * 100}ms` }}>
                  {tx(p, locale)}
                </p>
              ))}
            </div>
            <blockquote data-reveal className="mt-10 border-l border-accent pl-6">
              <p className="display text-[clamp(1.5rem,2.4vw,2.1rem)] leading-snug italic">“{tx(chef.quote, locale)}”</p>
              <footer className="mt-4 text-[12px] tracking-[0.16em] text-accent uppercase">— {chef.name}</footer>
            </blockquote>
          </div>
        </div>

        <div className="mt-24 grid gap-12 md:mt-32 lg:grid-cols-12 lg:gap-16">
          <ol className="lg:col-span-6">
            {chef.process.map((step, i) => (
              <li key={i} data-reveal style={{ ["--d" as string]: `${i * 120}ms` }} className="grid grid-cols-[4.5rem_1fr] items-baseline border-t border-paper/12 py-8 last:border-b">
                <span className="numeral text-4xl text-accent">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="display text-3xl">{tx(step.title, locale)}</h3>
                  <p className="mt-3 max-w-md text-[15px] leading-relaxed text-paper/65">{tx(step.text, locale)}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="grid grid-cols-2 gap-4 lg:col-span-5 lg:col-start-8 lg:gap-6">
            {chef.processPhotos.slice(0, 2).map((p, i) => (
              <figure key={p.src} data-reveal="image" style={{ ["--d" as string]: `${i * 160}ms` }} className={`zoom-on-hover relative aspect-[3/4] overflow-hidden ${i === 1 ? "mt-16" : ""}`}>
                <Photo photo={p} locale={locale} sizes="(min-width: 1024px) 22vw, 50vw" />
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
