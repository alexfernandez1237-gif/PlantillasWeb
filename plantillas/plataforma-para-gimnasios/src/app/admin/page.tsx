import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, eq, gte, inArray } from "drizzle-orm";
import { ArrowRight, CalendarClock, TriangleAlert } from "lucide-react";
import { getDb, schema as s } from "@/db";
import { requireStaffPage } from "@/server/staff";
import { isAdmin } from "@/server/auth";
import { getDashboard } from "@/server/queries/admin";
import { getSessions } from "@/server/queries/classes";
import { addDays } from "@/lib/dates";
import { formatMoney } from "@/lib/pricing";
import { Badge, Card, PageHeader, SectionTitle, Stat } from "@/components/ui/primitives";
import { BarChart, LineChart } from "@/components/viz/charts";
import { dateLabel, dayTimeLabel, timeLabel } from "@/components/app/format";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Resumen" };
const MONTH = new Intl.DateTimeFormat("es-AR", { month: "short", timeZone: "UTC" });
const MONTH_LONG = new Intl.DateTimeFormat("es-AR", { month: "long", year: "numeric", timeZone: "UTC" });

export default async function AdminHome() {
  const { user, tenant } = await requireStaffPage();
  const st = tenant.settings;
  const tz = st.timezone;
  if (!isAdmin(user.role)) return <TrainerHome tenantId={tenant.id} userId={user.id} name={user.name} tenant={tenant} />;
  const d = await getDashboard(tenant);
  const money = (c: number) => formatMoney(c, st.currency, st.locale);
  const thisMonth = d.revenueByMonth.at(-1)!.cents;
  const lastMonth = d.revenueByMonth.at(-2)!.cents;
  const totalPlans = d.planDist.reduce((a, p) => a + p.n, 0);
  const shades = [45, 72, 100, 30, 60];

  return (
    <div className="space-y-4">
      <PageHeader eyebrow="Panel" title="Resumen del gimnasio" description={`Datos al ${dateLabel(d.today, { weekday: "long", day: "numeric", month: "long" })}.`} />
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <Stat label="Socios activos" value={d.activeMembers} sub="Con membresía vigente hoy" accent />
        <Stat label="Facturación del mes en curso" value={money(thisMonth)} sub={`Mes anterior completo: ${money(lastMonth)}`} />
        <Stat label="Ocupación de clases" value={d.occupancy == null ? "—" : `${Math.round(d.occupancy * 100)}%`} sub="Próximos 7 días" />
        <Stat label="Renovación" value={d.renewalRate == null ? "—" : `${Math.round(d.renewalRate * 100)}%`} sub={`De ${d.endedCount} membresías vencidas en 60 días`} />
      </div>
      <p className="text-[11px] text-muted">Facturación = pagos acreditados (incluye impuestos). No es ganancia ni saldo de caja.</p>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Card className="p-5 md:p-6">
          <SectionTitle title="Facturación por mes" action={<Link href="/admin/pagos" className="text-xs text-muted hover:text-fg">Pagos</Link>} />
          <BarChart data={d.revenueByMonth.map((r) => ({ label: MONTH.format(new Date(`${r.month}-01T00:00:00Z`)), longLabel: MONTH_LONG.format(new Date(`${r.month}-01T00:00:00Z`)), value: Math.round(r.cents / 100) }))} unit={st.currency} height={230} ariaLabel="Facturación mensual de los últimos 12 meses" />
        </Card>
        <Card className="p-5 md:p-6">
          <SectionTitle title="Planes activos" />
          {totalPlans ? (
            <>
              <div className="flex h-7 gap-0.5 overflow-hidden rounded" role="img" aria-label={d.planDist.map((p) => `${p.plan}: ${p.n}`).join(", ")}>
                {d.planDist.map((p, i) => {
                  const pct = (p.n / totalPlans) * 100;
                  return (
                    <span key={p.plan} className="flex items-center rounded px-2 text-[11px] font-semibold text-accent-fg" style={{ width: `${pct}%`, background: `color-mix(in oklab, var(--c-accent) ${shades[i] ?? 60}%, var(--c-surface))` }}>
                      {pct >= 14 ? `${Math.round(pct)}%` : ""}
                    </span>
                  );
                })}
              </div>
              <ul className="mt-4 space-y-2 text-sm">
                {d.planDist.map((p, i) => (
                  <li key={p.plan} className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <span className="size-2.5 rounded-sm" style={{ background: `color-mix(in oklab, var(--c-accent) ${shades[i] ?? 60}%, var(--c-surface))` }} />
                      {p.plan}
                    </span>
                    <span className="num text-muted">
                      {p.n} · {Math.round((p.n / totalPlans) * 100)}%
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-sm text-muted">Sin membresías activas.</p>
          )}
          <SectionTitle title="Ocupación por clase · 7 días" className="mt-6" />
          <ul className="space-y-2.5">
            {d.occByType.map((o) => (
              <li key={o.type}>
                <div className="flex justify-between text-xs">
                  <span>{o.type}</span>
                  <span className="num text-muted">
                    {o.booked}/{o.cap} · {Math.round(o.pct * 100)}%
                  </span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-surface-2">
                  <div className={cn("h-full rounded-full", o.pct > 0.9 ? "bg-warn" : "bg-accent")} style={{ width: `${o.pct * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="p-5 md:p-6">
          <SectionTitle title="Ingresos al gimnasio · 30 días" action={<Link href="/admin/checkin" className="text-xs text-muted hover:text-fg">Check-in</Link>} />
          <LineChart series={[{ id: "c", label: "Ingresos", points: d.checkinsByDay.map((c) => ({ x: c.date, y: c.n })), area: true }]} decimals={0} height={210} ariaLabel="Ingresos (check-ins) por día" showTable={false} yPad={0.05} />
        </Card>
        <Card className="p-5 md:p-6">
          <SectionTitle title="Altas de socios por mes" action={<Link href="/admin/socios" className="text-xs text-muted hover:text-fg">Socios</Link>} />
          <BarChart data={d.signupsByMonth.map((r) => ({ label: MONTH.format(new Date(`${r.month}-01T00:00:00Z`)), longLabel: MONTH_LONG.format(new Date(`${r.month}-01T00:00:00Z`)), value: r.n }))} unit="socios" height={210} ariaLabel="Socios nuevos por mes" showTable={false} />
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="p-5 md:p-6">
          <SectionTitle title={<span className="flex items-center gap-2"><TriangleAlert className="size-4 text-warn" /> Vencen en 7 días</span>} />
          {d.expiring.length ? (
            <ul className="divide-y divide-line">
              {d.expiring.map((x) => (
                <li key={x.m.id}>
                  <Link href={`/admin/socios/${x.user.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-accent">
                    <span>
                      {x.user.name} <span className="text-xs text-muted">· {x.plan}</span>
                    </span>
                    <span className="text-xs text-muted">{dateLabel(x.m.endsAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Ninguna membresía vence esta semana.</p>
          )}
        </Card>
        <Card className="p-5 md:p-6">
          <SectionTitle title="Pagos pendientes" action={<Link href="/admin/pagos?estado=pending" className="flex items-center gap-1 text-xs text-muted hover:text-fg">Ver todos <ArrowRight className="size-3" /></Link>} />
          {d.pendingPayments.length ? (
            <ul className="divide-y divide-line">
              {d.pendingPayments.map((x) => (
                <li key={x.p.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span>
                    {x.user} <span className="text-xs text-muted">· {x.plan ?? "Pago"} · {x.p.method === "cash" ? "en recepción" : "online"}</span>
                  </span>
                  <span className="num">{money(x.p.amountCents)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No hay pagos pendientes.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

async function TrainerHome({ tenantId, userId, name, tenant }: { tenantId: string; userId: string; name: string; tenant: Awaited<ReturnType<typeof requireStaffPage>>["tenant"] }) {
  const db = await getDb();
  const tz = tenant.settings.timezone;
  const today = (await import("@/lib/dates")).todayIn(tz);
  const [sessions, appts, assigned] = await Promise.all([
    getSessions(tenant, today, addDays(today, 2)),
    db
      .select({ a: s.trainerAppointments, member: s.users.name })
      .from(s.trainerAppointments)
      .innerJoin(s.users, eq(s.users.id, s.trainerAppointments.userId))
      .where(and(eq(s.trainerAppointments.tenantId, tenantId), eq(s.trainerAppointments.trainerId, userId), inArray(s.trainerAppointments.status, ["requested", "confirmed"]), gte(s.trainerAppointments.startsAt, new Date())))
      .orderBy(asc(s.trainerAppointments.startsAt))
      .limit(8),
    db.select({ id: s.routines.id }).from(s.routines).where(and(eq(s.routines.tenantId, tenantId), eq(s.routines.assignedById, userId))),
  ]);
  const mine = sessions.filter((x) => x.session.trainerId === userId && x.session.startsAt > new Date(Date.now() - 3600_000));
  return (
    <div className="space-y-4">
      <PageHeader eyebrow="Entrenador" title={`Hola, ${name.split(" ")[0]}`} description="Tus clases, turnos y socios." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat label="Mis clases (48 h)" value={mine.length} />
        <Stat label="Turnos por atender" value={appts.length} sub={`${appts.filter((a) => a.a.status === "requested").length} a confirmar`} />
        <Stat label="Rutinas asignadas" value={assigned.length} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <SectionTitle title="Mis próximas clases" action={<Link href="/admin/clases" className="text-xs text-muted hover:text-fg">Clases</Link>} />
          <ul className="divide-y divide-line">
            {mine.map((x) => (
              <li key={x.session.id}>
                <Link href={`/admin/clases/${x.session.id}`} className="flex items-center justify-between py-2.5 text-sm hover:text-accent">
                  <span>
                    {x.type.name} <span className="text-xs capitalize text-muted">· {dayTimeLabel(x.session.startsAt, tz)}</span>
                  </span>
                  <Badge tone={x.left === 0 ? "warn" : "neutral"}>
                    {x.booked}/{x.session.capacity}
                  </Badge>
                </Link>
              </li>
            ))}
            {mine.length === 0 && <li className="py-4 text-sm text-muted">Sin clases en las próximas 48 horas.</li>}
          </ul>
        </Card>
        <Card className="p-5">
          <SectionTitle title={<span className="flex items-center gap-2"><CalendarClock className="size-4 text-accent" /> Turnos</span>} action={<Link href="/admin/turnos" className="text-xs text-muted hover:text-fg">Ver todos</Link>} />
          <ul className="divide-y divide-line">
            {appts.map((x) => (
              <li key={x.a.id} className="flex items-center justify-between py-2.5 text-sm">
                <span>
                  {x.member} <span className="text-xs capitalize text-muted">· {dayTimeLabel(x.a.startsAt, tz)}</span>
                </span>
                <Badge tone={x.a.status === "confirmed" ? "ok" : "warn"}>{x.a.status === "confirmed" ? "Confirmado" : "A confirmar"}</Badge>
              </li>
            ))}
            {appts.length === 0 && <li className="py-4 text-sm text-muted">Sin turnos pendientes.</li>}
          </ul>
        </Card>
      </div>
      <p className="text-xs text-muted">Hora local del gimnasio. {timeLabel(new Date(), tz)} h.</p>
    </div>
  );
}
