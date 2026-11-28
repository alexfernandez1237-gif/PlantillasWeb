import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, eq, gte } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import { requireFeature } from "@/server/access";
import { getTrainers } from "@/server/queries/site";
import { getTrainerSlots } from "@/server/queries/trainers";
import { addDays } from "@/lib/dates";
import { Avatar, Badge, Card, EmptyState, PageHeader, SectionTitle } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import { AppointmentPicker, CancelAppointment } from "@/components/app/appointment-picker";
import { dayTimeLabel } from "@/components/app/format";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Turnos con entrenador" };
const STATUS = { requested: { t: "A confirmar", tone: "warn" }, confirmed: { t: "Confirmado", tone: "ok" }, cancelled: { t: "Cancelado", tone: "neutral" }, completed: { t: "Realizado", tone: "info" } } as const;

export default async function AppointmentsPage({ searchParams }: { searchParams: Promise<{ entrenador?: string; semana?: string }> }) {
  const sp = await searchParams;
  const { user, tenant, entitlements, membership } = await requireFeature("trainerBookings");
  const tz = tenant.settings.timezone;
  const trainers = (await getTrainers(tenant)).filter((t) => t.profile.bookable);
  const trainer = trainers.find((t) => t.id === sp.entrenador) ?? trainers[0];
  const week = Math.max(0, Math.min(2, Number(sp.semana) || 0));
  const from = addDays(membership.today, week * 7);
  const days = Array.from({ length: 7 }, (_, i) => addDays(from, i));
  const data = trainer ? await getTrainerSlots(tenant, trainer.id, from, 7) : null;
  const db = await getDb();
  const mine = await db
    .select({ a: s.trainerAppointments, trainer: s.users.name })
    .from(s.trainerAppointments)
    .innerJoin(s.users, eq(s.users.id, s.trainerAppointments.trainerId))
    .where(and(eq(s.trainerAppointments.tenantId, tenant.id), eq(s.trainerAppointments.userId, user.id), gte(s.trainerAppointments.startsAt, new Date(Date.now() - 30 * 86_400_000))))
    .orderBy(asc(s.trainerAppointments.startsAt));
  const upcoming = mine.filter((m) => m.a.startsAt.getTime() > Date.now() && ["requested", "confirmed"].includes(m.a.status));
  const allowed = entitlements.trainerSessionsPerMonth;

  return (
    <div>
      <PageHeader eyebrow="Gimnasio" title="Turnos con entrenador" description={allowed ? `Tu plan incluye ${allowed} turnos por mes de asesoramiento personalizado.` : "Asesoramiento personalizado uno a uno con el equipo de entrenadores."} />
      {allowed <= 0 && (
        <p className="mb-5 rounded-card border border-warn/30 bg-warn/8 p-4 text-sm">
          Los turnos con entrenador están incluidos en el plan Elite. Igual podés ver la disponibilidad.{" "}
          <Link href="/membresias" className="font-semibold text-accent underline">
            Ver planes
          </Link>
        </p>
      )}
      {trainers.length === 0 ? (
        <EmptyState title="No hay entrenadores con agenda abierta" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
              {trainers.map((t) => (
                <Link key={t.id} href={`/app/turnos?entrenador=${t.id}`} scroll={false} className={cn("flex shrink-0 items-center gap-3 rounded-card border p-3 pr-5 transition-colors", t.id === trainer?.id ? "border-accent bg-accent/8" : "border-line hover:border-fg/40")}>
                  <Avatar name={t.name} size={40} />
                  <span>
                    <span className="block text-sm font-semibold">{t.name}</span>
                    <span className="block text-xs text-muted">{t.profile.title}</span>
                  </span>
                </Link>
              ))}
            </div>
            {trainer && data && (
              <Card className="p-5 md:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">Horarios disponibles</p>
                    <p className="text-xs text-muted">
                      Turnos de {data.profile.sessionMinutes} minutos · {trainer.profile.specialties.join(", ")}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {[0, 1, 2].map((w) => (
                      <Link key={w} href={`/app/turnos?entrenador=${trainer.id}&semana=${w}`} scroll={false} className={cn("rounded-full border px-3 py-1.5 text-xs", w === week ? "border-accent bg-accent text-accent-fg" : "border-line")}>
                        {w === 0 ? "Esta semana" : w === 1 ? "Próxima" : "En 2 semanas"}
                      </Link>
                    ))}
                  </div>
                </div>
                <AppointmentPicker trainerId={trainer.id} trainerName={trainer.name} days={days} slots={data.slots.map((x) => ({ date: x.date, start: x.start.toISOString(), time: x.time }))} timezone={tz} />
              </Card>
            )}
          </div>
          <Card className="h-fit p-5">
            <SectionTitle title="Mis turnos" />
            {mine.length ? (
              <ul className="space-y-2">
                {[...upcoming, ...mine.filter((m) => !upcoming.includes(m)).reverse().slice(0, 4)].map((m) => (
                  <li key={m.a.id} className="flex items-start justify-between gap-3 rounded-btn bg-surface-2/60 p-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium">{m.trainer}</p>
                      <p className="text-xs capitalize text-muted">{dayTimeLabel(m.a.startsAt, tz)}</p>
                      <Badge tone={STATUS[m.a.status].tone} className="mt-1.5">
                        {STATUS[m.a.status].t}
                      </Badge>
                    </div>
                    {upcoming.includes(m) && <CancelAppointment id={m.a.id} />}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No tenés turnos.</p>
            )}
            <Link href="/app/membresia" className={buttonClass("ghost", "sm", "mt-4 w-full")}>
              Ver mi plan
            </Link>
          </Card>
        </div>
      )}
    </div>
  );
}
