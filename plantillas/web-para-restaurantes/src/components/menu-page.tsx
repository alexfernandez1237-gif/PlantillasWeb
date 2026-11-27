import { config } from "@/lib/site";
import { resolveMenu } from "@/lib/menu-data";
import { ui } from "@/i18n/ui";
import type { Locale } from "@/lib/types";
import { SiteShell, statusStrings } from "./site-shell";
import { MenuDocument } from "./menu-document";
import { OpenStatus } from "./open-status";

export function MenuPage({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const menu = resolveMenu(locale);
  return (
    <SiteShell locale={locale} path="/menu/" onHome={false}>
      <div className="mx-auto max-w-3xl px-5 pt-[calc(var(--header-h)+3.5rem)] pb-28 sm:px-8 print:max-w-none print:p-0">
        <header className="pb-8 print:pb-4">
          <p className="eyebrow text-accent print:text-black">{t.menuPageIntro}</p>
          <h1 className="display mt-4 text-[clamp(3rem,10vw,5rem)] tracking-[0.12em] print:text-5xl">{config.brand.name}</h1>
          <p className="print-hidden mt-4 text-[13px] text-paper/70">
            <OpenStatus locale={locale} strings={statusStrings(locale)} />
          </p>
        </header>
        <MenuDocument
          menu={menu}
          strings={{
            dietFilter: t.dietFilter,
            categories: t.menuCategories,
            signature: t.signature,
            pairing: t.pairing,
            print: t.printMenu,
            noResults: t.noResults,
            tastingPairing: t.tastingPairing,
          }}
        />
      </div>
    </SiteShell>
  );
}
