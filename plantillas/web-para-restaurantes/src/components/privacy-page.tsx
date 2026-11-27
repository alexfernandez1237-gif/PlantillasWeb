import { config } from "@/lib/site";
import { privacyContent } from "@/content/privacy";
import type { Locale } from "@/lib/types";
import { SiteShell } from "./site-shell";

export function PrivacyPage({ locale }: { locale: Locale }) {
  const c = privacyContent(locale);
  const updated = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${config.privacy.lastUpdated}T12:00:00Z`));
  return (
    <SiteShell locale={locale} path="/privacy/" onHome={false}>
      <article className="mx-auto max-w-3xl px-5 pt-[calc(var(--header-h)+5rem)] pb-28 sm:px-8 md:pb-40">
        <p className="eyebrow text-accent">{config.brand.name}</p>
        <h1 className="display mt-6 text-[clamp(2.6rem,6vw,4.5rem)]">{c.title}</h1>
        <p className="mt-4 text-sm text-paper/50">{updated}</p>
        <p className="mt-10 text-[17px] leading-relaxed text-paper/80">{c.intro}</p>
        {c.sections.map((s) => (
          <section key={s.h} className="mt-12 border-t border-paper/10 pt-8">
            <h2 className="display text-2xl">{s.h}</h2>
            <div className="prose-noir mt-4 text-[16px] leading-[1.8] text-paper/70">
              {s.p.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </article>
    </SiteShell>
  );
}
