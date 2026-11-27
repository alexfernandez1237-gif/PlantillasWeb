import { config, tx } from "@/lib/site";
import { ui } from "@/i18n/ui";
import type { Locale } from "@/lib/types";
import { Photo } from "../photo";
import { SectionHeading } from "./section-heading";
import { ReservationForm } from "./reservation-form";

export function Reservation({ locale }: { locale: Locale }) {
  const s = config.reservationSection;
  return (
    <section id="reservas" aria-labelledby="reservation-title" className="relative bg-paper text-ink">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        <div className="grain relative hidden min-h-full overflow-clip lg:block">
          <div className="sticky top-0 h-screen">
            <Photo photo={s.photo} locale={locale} sizes="50vw" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
          </div>
        </div>
        <div className="min-w-0 px-5 py-28 sm:px-8 md:py-36 lg:px-16 xl:px-24">
          <SectionHeading index="05" eyebrow={tx(s.eyebrow, locale)} title={tx(s.title, locale)} id="reservation-title" tone="light" />
          <p data-reveal className="mt-6 max-w-md text-[17px] leading-relaxed text-ink/70">
            {tx(s.text, locale)}
          </p>
          <div className="mt-12">
            <ReservationForm locale={locale} t={ui[locale]} />
          </div>
        </div>
      </div>
    </section>
  );
}
