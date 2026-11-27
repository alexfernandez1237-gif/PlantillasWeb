import { asset, config, linkTo, tx } from "@/lib/site";
import { telHref, whatsappHref } from "@/lib/links";
import { weeklyRows } from "@/lib/hours";
import { ui } from "@/i18n/ui";
import type { Locale } from "@/lib/types";
import { ContactLink } from "./demo";
import { IconArrowUp } from "./icons";
import { Logo } from "./logo";

export function SiteFooter({ locale, onHome, languages }: { locale: Locale; onHome: boolean; languages: { code: string; label: string; href: string; active: boolean }[] }) {
  const t = ui[locale];
  const { brand, contact, nav } = config;
  const home = linkTo(locale, "/");
  const href = (id: string) => (onHome ? `#${id}` : `${home}#${id}`);
  const year = new Date().getFullYear();
  const a = contact.address;
  const waMessage = `${t.availabilityMessage}.`;
  return (
    <footer className="print-hidden overflow-hidden border-t border-paper/10 bg-ink pt-24 pb-28 md:pb-10">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-14 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo name={brand.name} descriptor={brand.descriptor} image={brand.logoImage ? { ...brand.logoImage, src: asset(brand.logoImage.src) } : undefined} size="lg" />
            <p className="mt-6 max-w-xs text-[15px] leading-relaxed text-paper/60">{tx(config.footer.note, locale)}</p>
          </div>

          <nav aria-label={t.navigation} className="md:col-span-2">
            <p className="eyebrow text-paper/60">{t.navigation}</p>
            <ul className="mt-5 space-y-3 text-[15px]">
              {nav.map((n) => (
                <li key={n.id}>
                  <a href={href(n.id)} className="link-grow text-paper/80 hover:text-paper">
                    {tx(n.label, locale)}
                  </a>
                </li>
              ))}
              <li>
                <a href={href("reservas")} className="link-grow text-accent">
                  {t.reserve}
                </a>
              </li>
            </ul>
          </nav>

          <div className="md:col-span-3">
            <p className="eyebrow text-paper/60">{t.address}</p>
            <address className="mt-5 text-[15px] leading-relaxed text-paper/80 not-italic">
              {a.street}
              <br />
              {a.locality}, {a.city}
            </address>
            <p className="eyebrow mt-8 text-paper/60">{t.hours}</p>
            <ul className="mt-4 space-y-1.5 text-[14px] text-paper/70">
              {weeklyRows(locale).map((r) => (
                <li key={r.label} className="flex justify-between gap-4">
                  <span className="whitespace-nowrap capitalize">{r.label}</span>
                  <span className="text-right">{r.windows.length ? r.windows.join(" · ") : t.closed}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="eyebrow text-paper/60">{t.contact}</p>
            <ul className="mt-5 space-y-3 text-[15px] text-paper/80">
              <li>
                <ContactLink href={telHref()} kind="phone" className="link-grow hover:text-paper">
                  {contact.phone.display}
                </ContactLink>
              </li>
              <li>
                <ContactLink href={whatsappHref(waMessage)} kind="whatsapp" message={waMessage} className="link-grow hover:text-paper">
                  WhatsApp
                </ContactLink>
              </li>
              <li>
                <ContactLink href={`mailto:${contact.email}`} kind="email" message={contact.email} className="link-grow break-all hover:text-paper">
                  {contact.email}
                </ContactLink>
              </li>
            </ul>
            {(contact.instagram || contact.socials?.length) && (
              <>
                <p className="eyebrow mt-8 text-paper/60">{t.followUs}</p>
                <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
                  {contact.instagram && (
                    <li>
                      <ContactLink href={contact.instagram.url} kind="link" className="link-grow text-paper/80 hover:text-paper">
                        Instagram
                      </ContactLink>
                    </li>
                  )}
                  {contact.socials?.map((s) => (
                    <li key={s.url}>
                      <ContactLink href={s.url} kind="link" className="link-grow text-paper/80 hover:text-paper">
                        {s.label}
                      </ContactLink>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>

        <div
          aria-hidden
          data-wordmark={brand.name}
          className="display mt-24 text-center text-[clamp(5rem,26vw,24rem)] leading-[0.75] tracking-[0.12em] text-paper/[0.06] select-none before:content-[attr(data-wordmark)]"
          style={{ marginRight: "-0.12em" }}
        />

        <div className="mt-10 flex flex-col gap-6 border-t border-paper/10 pt-8 text-[13px] text-paper/50 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {brand.name} {brand.descriptor}. {t.rights}
          </p>
          {config.demo && <p className="text-paper/60">{t.demoNote}</p>}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href={linkTo(locale, "/privacy/")} className="link-grow hover:text-paper">
              {t.privacy}
            </a>
            {languages.length > 1 &&
              languages.map((l) => (
                <a key={l.code} href={l.href} hrefLang={l.code} lang={l.code} aria-current={l.active ? "true" : undefined} className={l.active ? "text-accent" : "hover:text-paper"}>
                  {l.label}
                </a>
              ))}
            <a href={onHome ? "#inicio" : `${home}#inicio`} className="flex items-center gap-2 hover:text-paper">
              {t.backToTop} <IconArrowUp size={14} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
