import { config, tx } from "@/lib/site";
import { ui } from "@/i18n/ui";
import type { Locale } from "@/lib/types";
import { SectionHeading } from "./section-heading";
import { TestimonialsCarousel } from "./testimonials-carousel";

export function Testimonials({ locale }: { locale: Locale }) {
  const tm = config.testimonials;
  const t = ui[locale];
  if (!tm.items.length) return null;
  return (
    <section id="resenas" aria-labelledby="reviews-title" className="bg-ink py-28 md:py-40">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="mb-14 flex flex-col gap-6 md:mb-20 md:flex-row md:items-end md:justify-between">
          <SectionHeading index="06" eyebrow={tx(tm.eyebrow, locale)} title={tx(tm.title, locale)} id="reviews-title" className="max-w-3xl" />
          {tm.samples && (
            <p className="max-w-xs border-l border-accent/60 pl-4 text-[13px] leading-relaxed text-paper/60">
              <span className="eyebrow block text-accent">{t.sampleReviews}</span>
              <span className="mt-1.5 block">{t.sampleReviewsNote}</span>
            </p>
          )}
        </div>
        <TestimonialsCarousel
          items={tm.items.map((i) => ({ quote: tx(i.quote, locale), author: i.author, detail: tx(i.detail, locale) }))}
          strings={{ prev: t.prevReview, next: t.nextReview }}
        />
      </div>
    </section>
  );
}
