import { config, linkTo, tx } from "@/lib/site";
import { ui } from "@/i18n/ui";
import type { Locale } from "@/lib/types";
import type { ResolvedMenu } from "@/lib/menu-data";
import { SectionHeading } from "./section-heading";
import { MenuBoard } from "./menu-board";

export function MenuSection({ locale, menu }: { locale: Locale; menu: ResolvedMenu }) {
  const t = ui[locale];
  return (
    <section id="carta" aria-labelledby="menu-title" className="bg-ink py-28 md:py-40">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="mb-14 grid gap-8 md:mb-20 md:grid-cols-12 md:items-end">
          <SectionHeading index="02" eyebrow={tx(config.menu.eyebrow, locale)} title={tx(config.menu.title, locale)} id="menu-title" className="md:col-span-7" />
          <p data-reveal style={{ ["--d" as string]: "200ms" }} className="max-w-md text-[16px] leading-relaxed text-paper/65 md:col-span-4 md:col-start-9">
            {tx(config.menu.intro, locale)}
          </p>
        </div>
        <MenuBoard
          locale={locale}
          menu={menu}
          fullMenuHref={linkTo(locale, "/menu/")}
          strings={{
            dietFilter: t.dietFilter,
            categories: t.menuCategories,
            noResults: t.noResults,
            clearFilters: t.clearFilters,
            signature: t.signature,
            pairing: t.pairing,
            addToSelection: t.addToSelection,
            removeFromSelection: t.removeFromSelection,
            fullMenu: t.fullMenu,
            tastingPairing: t.tastingPairing,
            tastingCta: t.tastingCta,
            tastingPrefill: t.tastingPrefill,
            itemsCount: t.itemsCount,
          }}
        />
      </div>
    </section>
  );
}
