import type { ReactNode } from "react";
import { asset, config, linkTo, locales, tx } from "@/lib/site";
import { fullAddress, telHref, whatsappHref } from "@/lib/links";
import { ui } from "@/i18n/ui";
import type { Locale } from "@/lib/types";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { OpenStatus } from "./open-status";

/** Encabezado + contenido + pie, para cualquier página del sitio. */
export function SiteShell({ locale, path, onHome, children }: { locale: Locale; path: string; onHome: boolean; children: ReactNode }) {
  const t = ui[locale];
  const { brand } = config;
  const languages = locales.map((l) => ({ code: l, label: ui[l].languageName, href: linkTo(l, path), active: l === locale }));
  const waMessage = `${t.availabilityMessage}.`;
  return (
    <>
      <SiteHeader
        logo={{ name: brand.name, descriptor: brand.descriptor, image: brand.logoImage ? { ...brand.logoImage, src: asset(brand.logoImage.src) } : undefined }}
        homeHref={linkTo(locale, "/")}
        onHome={onHome}
        nav={config.nav.map((n) => ({ id: n.id, label: tx(n.label, locale) }))}
        reserveLabel={t.reserve}
        strings={{ openMenu: t.openMenu, closeMenu: t.closeMenu, navigation: t.navigation }}
        languages={languages}
        contact={{
          phoneLabel: config.contact.phone.display,
          phoneHref: telHref(),
          whatsappHref: whatsappHref(waMessage),
          whatsappMessage: waMessage,
          whatsappLabel: t.whatsapp,
          address: fullAddress(),
        }}
        status={<OpenStatus locale={locale} strings={statusStrings(locale)} />}
      />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter locale={locale} onHome={onHome} languages={languages} />
    </>
  );
}

export function statusStrings(locale: Locale) {
  const t = ui[locale];
  return { openNow: t.openNow, closedNow: t.closedNow, closesAt: t.closesAt, opensAt: t.opensAt, today: t.today, tomorrow: t.tomorrow };
}
