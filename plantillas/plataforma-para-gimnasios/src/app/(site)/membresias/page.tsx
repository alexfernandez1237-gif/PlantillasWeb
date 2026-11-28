import type { Metadata } from "next";
import { BadgePercent, CalendarClock, RefreshCcw, ShieldCheck } from "lucide-react";
import { getTenant } from "@/server/tenant";
import { getPlans, getSitePromotions } from "@/server/queries/site";
import { PlansClient } from "@/components/site/plans-client";
import { Faq } from "@/components/site/home-sections";
import { formatMoney } from "@/lib/pricing";

export const metadata: Metadata = { title: "Membresías", description: "Planes Basic, Pro y Elite: mensual, trimestral o anual con descuento." };

const dateFmt = (locale: string, tz: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: tz });

export default async function MembershipsPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan } = await searchParams;
  const tenant = await getTenant();
  const st = tenant.settings;
  const [plans, promos] = await Promise.all([getPlans(tenant), getSitePromotions(tenant)]);
  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="grid-bg absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-20 text-center md:px-8 md:pb-20 md:pt-28">
          <p className="eyebrow text-accent">Membresías</p>
          <h1 className="display mx-auto mt-5 max-w-4xl text-5xl md:text-8xl">Invertí en vos.</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted">Tres planes, tres formas de entrenar. Pagá por mes o ahorrá con los planes trimestrales y anuales.</p>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
        {promos.length > 0 && (
          <ul className="mb-12 grid gap-3 md:grid-cols-2">
            {promos.map((p) => (
              <li key={p.id} className="flex items-start gap-4 rounded-card border border-accent/40 bg-accent/8 p-5">
                <BadgePercent className="mt-0.5 size-6 shrink-0 text-accent" />
                <div>
                  <p className="font-semibold">{p.title}</p>
                  <p className="mt-1 text-sm text-muted">{p.description}</p>
                  <p className="mt-2 text-sm">
                    Código <code className="num rounded bg-bg px-1.5 py-0.5 font-semibold text-accent">{p.code}</code>
                    {p.kind === "fixed" && <span className="text-muted"> · {formatMoney(p.value, st.currency, st.locale)} de descuento</span>}
                    {p.endsAt && <span className="text-muted"> · hasta el {dateFmt(st.locale, st.timezone).format(p.endsAt)}</span>}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
        <PlansClient plans={plans} currency={st.currency} locale={st.locale} highlight={plan} />

        <section className="mt-24 grid gap-4 md:grid-cols-3">
          {[
            { icon: RefreshCcw, t: "Renovación", d: "Tu membresía vence al final del período. Te avisamos 7 días antes para que la renueves desde la app o en recepción." },
            { icon: CalendarClock, t: "Cambio de plan", d: "Podés cambiar de plan cuando quieras. El nuevo empieza cuando termina el actual." },
            { icon: ShieldCheck, t: "Pago seguro", d: "Pagás online con Mercado Pago o en recepción. Nunca guardamos los datos de tu tarjeta." },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="card p-6">
              <Icon className="size-5 text-accent" />
              <h2 className="mt-4 font-semibold">{t}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </section>
      </div>
      <Faq items={st.content.membershipFaqs} title="Dudas sobre membresías" eyebrow="Membresías" />
    </>
  );
}
