import Link from "next/link";
import { ArrowRight, BadgePercent, Check } from "lucide-react";
import { getTenant } from "@/server/tenant";
import { getClassCatalog, getPlans, getSitePromotions } from "@/server/queries/site";
import { ensureUpcomingSessions, getSessions } from "@/server/queries/classes";
import { todayIn, zonedParts } from "@/lib/dates";
import { formatMoney } from "@/lib/pricing";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { About, AppShowcase, Benefits, ClassesPreview, Equipment, Facilities, Faq, FinalCta, Hero, Location, Marquee, SectionHead, Testimonials, Trainers } from "@/components/site/home-sections";
import type { TenantSettings } from "@/lib/tenant-types";

function isOpen(settings: TenantSettings, now = new Date()) {
  const p = zonedParts(now, settings.timezone);
  const h = settings.hours[String(p.weekday) as keyof TenantSettings["hours"]];
  if (!h) return { open: false, weekday: p.weekday };
  const cur = `${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`;
  return { open: cur >= h.open && cur < h.close, weekday: p.weekday };
}

export default async function HomePage() {
  const tenant = await getTenant();
  const settings = tenant.settings;
  const today = todayIn(settings.timezone);
  await ensureUpcomingSessions(tenant, today);
  const [catalog, plans, promos, sessions] = await Promise.all([getClassCatalog(tenant), getPlans(tenant), getSitePromotions(tenant), getSessions(tenant, today, today)]);
  const now = Date.now();
  const upcoming = sessions.filter((x) => x.session.status === "scheduled" && x.session.startsAt.getTime() > now);
  const next = upcoming.find((x) => x.left > 0);
  const { open, weekday } = isOpen(settings);
  const timeFmt = new Intl.DateTimeFormat("es-AR", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: settings.timezone });
  const perWeek = new Map<string, number>();
  for (const sc of catalog.schedules) perWeek.set(sc.schedule.classTypeId, (perWeek.get(sc.schedule.classTypeId) ?? 0) + 1);

  return (
    <>
      <Hero
        settings={settings}
        today={{
          classes: sessions.filter((x) => x.session.status === "scheduled").length,
          spots: upcoming.reduce((a, x) => a + x.left, 0),
          next: next ? { name: next.type.name, time: timeFmt.format(next.session.startsAt), left: next.left } : null,
          open,
        }}
      />
      <Marquee items={catalog.types.map((t) => t.name).concat(["Fuerza", "Musculación", "Cardio"])} />
      <About settings={settings} />
      <Benefits settings={settings} />
      <AppShowcase />
      <Facilities settings={settings} />
      <Equipment settings={settings} />
      <ClassesPreview types={catalog.types.map((t) => ({ ...t, perWeek: perWeek.get(t.id) ?? 0 }))} />
      {tenant.features.trainerBookings || catalog.trainers.length ? <Trainers trainers={catalog.trainers} /> : null}

      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <SectionHead
          eyebrow="Membresías"
          title="Elegí cómo querés entrenar."
          text="Precios finales por mes. Con los planes trimestrales y anuales ahorrás más."
          action={
            <Link href="/membresias#comparar" className={buttonClass("outline", "md")}>
              Comparar planes <ArrowRight className="size-4" />
            </Link>
          }
        />
        {promos[0] && (
          <p className="mb-6 flex items-center gap-3 rounded-card border border-accent/40 bg-accent/8 px-5 py-4 text-sm">
            <BadgePercent className="size-5 shrink-0 text-accent" />
            <span>
              <strong className="font-semibold">{promos[0].title}.</strong> <span className="text-muted">{promos[0].description}</span> Código: <code className="num rounded bg-bg px-1.5 py-0.5 font-semibold text-accent">{promos[0].code}</code>
            </span>
          </p>
        )}
        <ul className="grid gap-4 md:grid-cols-3">
          {plans.map((p) => (
            <li key={p.id} className={cn("card relative flex flex-col p-7", p.featured && "glow border-accent/50")}>
              {p.featured && <span className="absolute -top-3 left-7 rounded-full bg-accent px-3 py-1 text-[11px] font-bold text-accent-fg">Más elegido</span>}
              <h3 className="display text-3xl">{p.name}</h3>
              <p className="mt-1 text-sm text-muted">{p.tagline}</p>
              <p className="mt-6">
                <span className="num text-4xl font-semibold">{formatMoney(p.monthlyPriceCents, settings.currency, settings.locale)}</span>
                <span className="text-sm text-muted"> /mes</span>
              </p>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                {p.benefits.slice(0, 4).map((b) => (
                  <li key={b} className="flex gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                    <span className="text-fg/85">{b}</span>
                  </li>
                ))}
              </ul>
              <Link href={`/membresias?plan=${p.id}`} className={buttonClass(p.featured ? "primary" : "secondary", "md", "mt-8 w-full")}>
                Elegir {p.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Testimonials settings={settings} />
      <Faq items={settings.content.faqs} />
      <Location settings={settings} openNow={open} todayWeekday={weekday} />
      <FinalCta settings={settings} />
    </>
  );
}
