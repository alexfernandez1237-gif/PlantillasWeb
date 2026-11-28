import type { Metadata } from "next";
import Link from "next/link";
import { CalendarX2, MapPin, UsersRound } from "lucide-react";
import { requireFeature } from "@/server/access";
import { ensureUpcomingSessions, getSessions } from "@/server/queries/classes";
import { addDays, zonedParts } from "@/lib/dates";
import { Badge, Card, EmptyState, PageHeader, SectionTitle } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import { BookingButton } from "@/components/app/booking-button";
import { dateLabel, dayTimeLabel, timeLabel } from "@/components/app/format";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Clases" };

export default async function ClassesAppPage({ searchParams }: { searchParams: Promise<{ dia?: string }> }) {
  const sp = await searchParams;
  const { user, tenant, entitlements, hasActive, membership } = await requireFeature("classes");
  const today = membership.today;
  const tz = tenant.settings.timezone;
  await ensureUpcomingSessions(tenant, today);
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const day = days.includes(sp.dia ?? "") ? sp.dia! : today;
  const [list, mine] = await Promise.all([getSessions(tenant, day, day, user.id), getSessions(tenant, today, addDays(today, 21), user.id)]);
  const myBookings = mine.filter((x) => x.myStatus === "booked" && x.session.startsAt.getTime() > Date.now());
  const now = Date.now();

  return (
    <div>
      <PageHeader eyebrow="Gimnasio" title="Clases" description="Reservá tu lugar. Podés cancelar hasta una hora antes desde acá." />
      {!hasActive ? (
        <p className="mb-5 rounded-card border border-warn/30 bg-warn/8 p-4 text-sm">
          Necesitás una membresía activa para reservar.{" "}
          <Link href="/membresias" className="font-semibold text-accent underline">
            Ver planes
          </Link>
        </p>
      ) : entitlements.classes === "none" ? (
        <p className="mb-5 rounded-card border border-warn/30 bg-warn/8 p-4 text-sm">Tu plan no incluye clases grupales. Las podés sumar con los planes Pro y Elite.</p>
      ) : entitlements.classes === "selected" ? (
        <p className="mb-5 text-sm text-muted">Tu plan incluye las clases seleccionadas. Las marcadas como “Elite” requieren el plan Elite.</p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          <nav aria-label="Días" className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
            {days.map((d, i) => (
              <Link key={d} href={`/app/clases?dia=${d}`} scroll={false} aria-current={d === day ? "date" : undefined} className={cn("flex min-w-16 shrink-0 flex-col items-center rounded-card border px-3 py-2.5 transition-colors", d === day ? "border-accent bg-accent text-accent-fg" : "border-line hover:border-fg/40")}>
                <span className="text-[11px] capitalize opacity-80">{i === 0 ? "Hoy" : i === 1 ? "Mañana" : dateLabel(d, { weekday: "short" })}</span>
                <span className="num text-lg font-semibold">{d.slice(8)}</span>
              </Link>
            ))}
          </nav>
          {list.length === 0 ? (
            <EmptyState icon={<CalendarX2 className="size-5" />} title="No hay clases este día" />
          ) : (
            <ul className="space-y-3">
              {list.map((x) => {
                const past = x.session.startsAt.getTime() <= now;
                const cancelled = x.session.status === "cancelled";
                const full = x.left <= 0;
                const notIncluded = entitlements.classes === "selected" && !x.type.includedInSelected;
                const pct = Math.min(100, (x.booked / x.session.capacity) * 100);
                return (
                  <li key={x.session.id}>
                    <Card className={cn("relative overflow-hidden p-4 md:p-5", (past || cancelled) && "opacity-55")}>
                      <span className="absolute inset-y-0 left-0 w-1" style={{ background: x.type.color }} aria-hidden />
                      <div className="flex flex-wrap items-start justify-between gap-4 pl-2">
                        <div className="min-w-0">
                          <p className="num text-sm text-muted">
                            {timeLabel(x.session.startsAt, tz)} – {timeLabel(x.session.endsAt, tz)}
                          </p>
                          <p className="mt-0.5 flex flex-wrap items-center gap-2 text-lg font-semibold">
                            {x.type.name}
                            {notIncluded && <Badge tone="warn">Elite</Badge>}
                            {x.myStatus === "booked" && <Badge tone="ok">Reservada</Badge>}
                            {cancelled && <Badge tone="danger">Cancelada</Badge>}
                          </p>
                          <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                            <span className="flex items-center gap-1">
                              <UsersRound className="size-3.5" /> {x.trainerName ?? "A confirmar"}
                            </span>
                            {x.session.room && (
                              <span className="flex items-center gap-1">
                                <MapPin className="size-3.5" /> {x.session.room}
                              </span>
                            )}
                          </p>
                          <div className="mt-3 flex items-center gap-3">
                            <div className="h-1.5 w-32 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-label="Cupo ocupado" aria-valuenow={x.booked} aria-valuemin={0} aria-valuemax={x.session.capacity}>
                              <div className={cn("h-full rounded-full", full ? "bg-danger" : pct > 75 ? "bg-warn" : "bg-accent")} style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-xs text-muted">{full ? "Completa" : `${x.left} ${x.left === 1 ? "lugar" : "lugares"} de ${x.session.capacity}`}</span>
                          </div>
                        </div>
                        {!past && !cancelled && (
                          <BookingButton sessionId={x.session.id} mode={x.myStatus === "booked" ? "cancel" : "book"} disabled={x.myStatus !== "booked" && (full || notIncluded || !hasActive || entitlements.classes === "none")} label={x.myStatus !== "booked" && full ? "Completa" : undefined} />
                        )}
                      </div>
                    </Card>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <Card className="h-fit p-5">
          <SectionTitle title={`Mis reservas · ${myBookings.length}`} />
          {myBookings.length ? (
            <ul className="space-y-2">
              {myBookings.map((x) => (
                <li key={x.session.id} className="flex items-center gap-3 rounded-btn bg-surface-2/60 p-3">
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: x.type.color }} aria-hidden />
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-medium">{x.type.name}</p>
                    <p className="text-xs capitalize text-muted">{dayTimeLabel(x.session.startsAt, tz)}</p>
                  </div>
                  <Link href={`/app/clases?dia=${zonedParts(x.session.startsAt, tz).date}`} className="text-xs text-muted hover:text-fg">
                    Ver
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No tenés clases reservadas.</p>
          )}
          <Link href="/clases" className={buttonClass("ghost", "sm", "mt-4 w-full")}>
            Ver grilla semanal
          </Link>
        </Card>
      </div>
    </div>
  );
}
