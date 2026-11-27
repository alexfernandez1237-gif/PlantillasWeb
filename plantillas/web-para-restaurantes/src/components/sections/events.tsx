import { config, tx } from "@/lib/site";
import { whatsappHref } from "@/lib/links";
import type { Locale } from "@/lib/types";
import { Photo } from "../photo";
import { ContactLink } from "../demo";
import { IconArrowRight } from "../icons";

export function Events({ locale, reserveLabel }: { locale: Locale; reserveLabel: string }) {
  const ev = config.events;
  if (!ev) return null;
  const message = tx(ev.whatsappMessage, locale);
  return (
    <section id="eventos" aria-labelledby="events-title" className="grain relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <Photo photo={ev.photo} locale={locale} sizes="100vw" />
        <div className="absolute inset-0 bg-ink/70" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.6),transparent_70%)]" />
      </div>
      <div className="mx-auto flex min-h-[78svh] max-w-[1440px] flex-col justify-center px-5 py-28 sm:px-8 lg:px-12">
        <p data-reveal className="eyebrow flex items-center gap-4 text-accent">
          <span className="h-px w-10 bg-accent/70" aria-hidden />
          {tx(ev.eyebrow, locale)}
        </p>
        <h2 id="events-title" data-reveal style={{ ["--d" as string]: "100ms" }} className="display mt-6 max-w-3xl text-[clamp(2.6rem,6vw,5.6rem)]">
          {tx(ev.title, locale)}
        </h2>
        <p data-reveal style={{ ["--d" as string]: "200ms" }} className="mt-6 max-w-lg text-[17px] leading-relaxed text-paper/80">
          {tx(ev.text, locale)}
        </p>
        <div data-reveal style={{ ["--d" as string]: "300ms" }} className="mt-10 flex flex-col gap-3 xs:flex-row">
          <ContactLink href={whatsappHref(message)} kind="whatsapp" message={message} className="btn btn-accent">
            <span>{tx(ev.cta, locale)}</span>
            <IconArrowRight size={16} className="btn-arrow" />
          </ContactLink>
          <a href="#reservas" className="btn btn-line text-paper">
            <span>{reserveLabel}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
