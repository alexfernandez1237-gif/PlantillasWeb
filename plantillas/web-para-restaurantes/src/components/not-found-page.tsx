import { linkTo, locales } from "@/lib/site";
import { ui } from "@/i18n/ui";
import type { Locale } from "@/lib/types";
import { SiteShell } from "./site-shell";
import { IconArrowRight } from "./icons";

/** Página 404 con la marca del sitio (scripts/postbuild.mjs la copia a out/404.html). */
export function NotFoundPage({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const others = locales.filter((l) => l !== locale);
  return (
    <SiteShell locale={locale} path="/" onHome={false}>
      <section className="flex min-h-[100svh] flex-col justify-center px-5 pt-[var(--header-h)] pb-20 sm:px-8 lg:px-12">
        <div className="mx-auto w-full max-w-[1440px]">
          <p className="numeral text-[clamp(6rem,20vw,16rem)] leading-none text-accent/80">404</p>
          <h1 className="display mt-6 text-[clamp(2.4rem,5vw,4.5rem)]">{t.notFoundTitle}</h1>
          <p className="mt-5 max-w-md text-[17px] leading-relaxed text-paper/70">{t.notFoundText}</p>
          {others.map((l) => (
            <p key={l} lang={l} className="mt-2 max-w-md text-[15px] text-paper/55">
              {ui[l].notFoundTitle} {ui[l].notFoundText}
            </p>
          ))}
          <div className="mt-10 flex flex-col gap-3 xs:flex-row">
            <a href={linkTo(locale, "/")} className="btn btn-accent">
              <span>{t.notFoundCta}</span>
              <IconArrowRight size={16} className="btn-arrow" />
            </a>
            <a href={linkTo(locale, "/menu/")} className="btn btn-line text-paper">
              <span>{t.fullMenu}</span>
            </a>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
