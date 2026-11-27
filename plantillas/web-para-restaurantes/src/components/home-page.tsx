import { config, tx } from "@/lib/site";
import { telHref, whatsappHref } from "@/lib/links";
import { numberLocale } from "@/lib/format";
import { resolveMenu } from "@/lib/menu-data";
import { ui } from "@/i18n/ui";
import type { Locale } from "@/lib/types";
import { SiteShell, statusStrings } from "./site-shell";
import { SelectionProvider } from "./selection";
import { OpenStatus } from "./open-status";
import { MobileBookBar } from "./mobile-book-bar";
import { JsonLd } from "./json-ld";
import { Hero } from "./sections/hero";
import { Intro } from "./sections/intro";
import { MenuSection } from "./sections/menu-section";
import { Chef } from "./sections/chef";
import { Gallery } from "./sections/gallery";
import { Events } from "./sections/events";
import { Reservation } from "./sections/reservation";
import { Testimonials } from "./sections/testimonials";
import { Location } from "./sections/location";

export function HomePage({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const menu = resolveMenu(locale);
  const status = <OpenStatus locale={locale} strings={statusStrings(locale)} />;
  const waMessage = `${t.availabilityMessage}.`;
  return (
    <SiteShell locale={locale} path="/" onHome>
      <SelectionProvider
        storageKey={`${config.brand.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}:seleccion`}
        items={menu.items}
        formatTotal={{ locale: numberLocale(locale), currency: config.currency.code }}
        strings={{
          selection: t.selection,
          empty: t.selectionEmpty,
          estimate: t.selectionEstimate,
          estimateNote: t.selectionEstimateNote,
          attach: t.selectionAttach,
          share: t.selectionShare,
          copied: t.selectionCopied,
          clear: t.selectionClear,
          close: t.selectionClose,
          shared: t.selectionShared,
          remove: t.removeFromSelection,
          messageTitle: t.selectionMessageTitle,
        }}
      >
        <Hero locale={locale} status={status} scrollLabel={t.scroll} />
        <Intro locale={locale} />
        <MenuSection locale={locale} menu={menu} />
        <Chef locale={locale} />
        <Gallery locale={locale} />
        <Events locale={locale} reserveLabel={tx(config.hero.ctaReserve, locale)} />
        <Reservation locale={locale} />
        <Testimonials locale={locale} />
        <Location locale={locale} status={status} />
        <MobileBookBar
          reserveLabel={t.reserve}
          callLabel={t.call}
          whatsappLabel={t.whatsapp}
          telHref={telHref()}
          whatsappHref={whatsappHref(waMessage)}
          whatsappMessage={waMessage}
        />
      </SelectionProvider>
      <JsonLd locale={locale} />
    </SiteShell>
  );
}
