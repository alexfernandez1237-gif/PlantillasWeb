import { config, tx } from "@/lib/site";
import { directionsHref, fullAddress, mapEmbedSrc, telHref, whatsappHref } from "@/lib/links";
import { weeklyRows } from "@/lib/hours";
import { ui } from "@/i18n/ui";
import type { Locale } from "@/lib/types";
import { ContactLink } from "../demo";
import { IconArrowUpRight, IconCamera, IconChat, IconMail, IconPhone } from "../icons";
import { SectionHeading } from "./section-heading";
import { LocationMap } from "./location-map";
import { HoursTable } from "./hours-table";

export function Location({ locale, status }: { locale: Locale; status: React.ReactNode }) {
  const { location, contact, hours } = config;
  const t = ui[locale];
  const a = contact.address;
  const waMessage = `${t.availabilityMessage}.`;
  const row = "flex items-center gap-4 border-b border-paper/10 py-4 text-[15px] transition-colors hover:text-accent";
  return (
    <section id="contacto" aria-labelledby="location-title" className="bg-graphite py-28 md:py-40">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading index="07" eyebrow={tx(location.eyebrow, locale)} title={tx(location.title, locale)} id="location-title" />
            <p data-reveal className="mt-6 max-w-md text-[16px] leading-relaxed text-paper/70">
              {tx(location.text, locale)}
            </p>

            <div className="mt-12 grid gap-12 sm:grid-cols-2 lg:grid-cols-1">
              <div data-reveal>
                <h3 className="eyebrow text-accent">{t.address}</h3>
                <address className="mt-4 text-[17px] leading-relaxed not-italic">
                  {a.street}
                  <br />
                  {a.locality}, {a.city}
                  <br />
                  <span className="text-paper/55">
                    {a.postalCode} · {a.region}
                  </span>
                </address>
                <a href={directionsHref()} target="_blank" rel="noopener noreferrer" className="btn btn-accent mt-6">
                  <span>{t.directions}</span>
                  <IconArrowUpRight size={15} className="btn-arrow" />
                </a>
              </div>

              <div data-reveal>
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="eyebrow text-accent">{t.hours}</h3>
                  <span className="text-[12px] text-paper/70">{status}</span>
                </div>
                <div className="mt-3">
                  <HoursTable rows={weeklyRows(locale)} closedLabel={t.closed} todayLabel={t.todayLabel} />
                </div>
                {hours.note && <p className="mt-3 text-[13px] text-paper/50">{tx(hours.note, locale)}</p>}
              </div>
            </div>

            <div data-reveal className="mt-12">
              <h3 className="eyebrow text-accent">{t.contact}</h3>
              <ul className="mt-2">
                <li>
                  <ContactLink href={telHref()} kind="phone" className={row}>
                    <IconPhone size={18} className="text-accent" /> {contact.phone.display}
                  </ContactLink>
                </li>
                <li>
                  <ContactLink href={whatsappHref(waMessage)} kind="whatsapp" message={waMessage} className={row}>
                    <IconChat size={18} className="text-accent" /> {t.whatsapp}
                  </ContactLink>
                </li>
                <li>
                  <ContactLink href={`mailto:${contact.email}`} kind="email" message={contact.email} className={row}>
                    <IconMail size={18} className="text-accent" /> {contact.email}
                  </ContactLink>
                </li>
                {contact.instagram && (
                  <li>
                    <ContactLink href={contact.instagram.url} kind="link" className={row}>
                      <IconCamera size={18} className="text-accent" /> Instagram · {contact.instagram.handle}
                    </ContactLink>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div data-reveal="image" className="lg:col-span-7">
            <div className="h-[480px] lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:h-[min(760px,calc(100vh-var(--header-h)-4rem))]">
              <LocationMap src={mapEmbedSrc()} title={`${t.mapTitle} — ${config.brand.name}`} loadLabel={t.loadMap} note={t.mapNote} place={fullAddress()} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
