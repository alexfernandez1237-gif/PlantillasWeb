import { config, tx } from "@/lib/site";
import { ui } from "@/i18n/ui";
import type { Locale } from "@/lib/types";
import { SectionHeading } from "./section-heading";
import { GalleryGrid } from "./gallery-grid";

export function Gallery({ locale }: { locale: Locale }) {
  const { gallery } = config;
  const t = ui[locale];
  return (
    <section id="galeria" aria-labelledby="gallery-title" className="bg-ink py-28 md:py-40">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <SectionHeading index="04" eyebrow={tx(gallery.eyebrow, locale)} title={tx(gallery.title, locale)} id="gallery-title" className="mb-12 max-w-3xl md:mb-16" />
        <GalleryGrid
          locale={locale}
          filters={gallery.filters.map((f) => ({ id: f.id, label: tx(f.label, locale) }))}
          items={gallery.items.map((i) => ({ src: i.src, alt: tx(i.alt, locale), caption: tx(i.caption, locale), category: i.category, span: i.span }))}
          strings={{ open: t.galleryOpen, prev: t.galleryPrev, next: t.galleryNext, close: t.galleryClose, counter: t.galleryCounter, filtersLabel: t.galleryFilters }}
        />
      </div>
    </section>
  );
}
