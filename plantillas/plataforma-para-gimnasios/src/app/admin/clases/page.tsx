import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, eq } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import { requireStaffPage } from "@/server/staff";
import { isAdmin } from "@/server/auth";
import { ensureUpcomingSessions, getSessions } from "@/server/queries/classes";
import { getTrainers } from "@/server/queries/site";
import { addScheduleAction, removeScheduleAction, saveClassTypeAction } from "@/server/actions/admin/operations";
import { addDays } from "@/lib/dates";
import { ActionForm } from "@/components/ui/action-form";
import { ConfirmSubmit, SubmitButton } from "@/components/ui/form";
import { Badge, Card, Label, PageHeader, SectionTitle } from "@/components/ui/primitives";
import { dayTimeLabel } from "@/components/app/format";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Clases" };
const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

export default async function ClassesAdmin() {
  const { user, tenant } = await requireStaffPage();
  const admin = isAdmin(user.role);
  const today = (await import("@/lib/dates")).todayIn(tenant.settings.timezone);
  await ensureUpcomingSessions(tenant, today);
  const db = await getDb();
  const [types, schedules, trainers, upcoming] = await Promise.all([
    db.select().from(s.classTypes).where(eq(s.classTypes.tenantId, tenant.id)).orderBy(asc(s.classTypes.name)),
    db.select({ sc: s.classSchedules, trainer: s.users.name }).from(s.classSchedules).leftJoin(s.users, eq(s.users.id, s.classSchedules.trainerId)).where(and(eq(s.classSchedules.tenantId, tenant.id), eq(s.classSchedules.active, true))).orderBy(asc(s.classSchedules.weekday), asc(s.classSchedules.startTime)),
    getTrainers(tenant),
    getSessions(tenant, today, addDays(today, 6)),
  ]);
  const list = (admin ? upcoming : upcoming.filter((x) => x.session.trainerId === user.id)).filter((x) => x.session.endsAt > new Date());
  const typeById = new Map(types.map((t) => [t.id, t]));
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Operación" title="Clases" description="Próximas clases con su ocupación, grilla semanal y tipos de clase." />
      <Card className="p-5 md:p-6">
        <SectionTitle title={`Próximos 7 días · ${list.length} clases`} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-xs text-muted">
              <tr>
                <th className="py-2 font-normal">Clase</th>
                <th className="py-2 font-normal">Fecha</th>
                <th className="py-2 font-normal">Entrenador</th>
                <th className="py-2 font-normal">Ocupación</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.map((x) => {
                const pct = (x.booked / x.session.capacity) * 100;
                return (
                  <tr key={x.session.id} className={cn("border-t border-line", x.session.status === "cancelled" && "opacity-50")}>
                    <td className="py-2.5">
                      <span className="mr-2 inline-block size-2 rounded-full" style={{ background: x.type.color }} />
                      {x.type.name} {x.session.status === "cancelled" && <Badge tone="danger">Cancelada</Badge>}
                    </td>
                    <td className="capitalize text-muted">{dayTimeLabel(x.session.startsAt, tenant.settings.timezone)}</td>
                    <td className="text-muted">{x.trainerName ?? "—"}</td>
                    <td>
                      <span className="flex items-center gap-2">
                        <span className="h-1.5 w-20 overflow-hidden rounded-full bg-surface-2">
                          <span className={cn("block h-full rounded-full", pct >= 100 ? "bg-danger" : pct > 75 ? "bg-warn" : "bg-accent")} style={{ width: `${Math.min(100, pct)}%` }} />
                        </span>
                        <span className="num text-xs">
                          {x.booked}/{x.session.capacity}
                        </span>
                      </span>
                    </td>
                    <td className="text-right">
                      <Link href={`/admin/clases/${x.session.id}`} className="text-xs text-muted hover:text-fg">
                        Asistencia ›
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {admin && (
        <>
          <Card className="p-5 md:p-6">
            <SectionTitle title="Grilla semanal" />
            <div className="grid gap-3 md:grid-cols-4 xl:grid-cols-7">
              {DAYS.map((d, i) => (
                <div key={d}>
                  <p className="eyebrow mb-2 text-muted">{d}</p>
                  <ul className="space-y-1.5">
                    {schedules
                      .filter((x) => x.sc.weekday === i + 1)
                      .map((x) => (
                        <li key={x.sc.id} className="flex items-start justify-between gap-2 rounded-btn bg-surface-2/60 p-2 text-xs">
                          <span>
                            <span className="num font-semibold">{x.sc.startTime}</span> {typeById.get(x.sc.classTypeId)?.name}
                            <span className="block text-muted">
                              {x.trainer ?? "Sin entrenador"} · {x.sc.capacity}
                            </span>
                          </span>
                          <form action={removeScheduleAction}>
                            <input type="hidden" name="id" value={x.sc.id} />
                            <ConfirmSubmit confirm="¿Quitar este horario? Las clases futuras sin reservas se eliminan." variant="ghost" className="h-6 px-1.5 text-[11px]">
                              ✕
                            </ConfirmSubmit>
                          </form>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
            <ActionForm action={addScheduleAction} className="mt-6 grid gap-3 border-t border-line pt-5 sm:grid-cols-3 lg:grid-cols-7">
              <select name="classTypeId" className="field text-sm" aria-label="Clase">
                {types.filter((t) => t.active).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <select name="weekday" className="field text-sm" aria-label="Día">
                {DAYS.map((d, i) => (
                  <option key={d} value={i + 1}>
                    {d}
                  </option>
                ))}
              </select>
              <input name="startTime" type="time" required className="field text-sm" aria-label="Hora" />
              <input name="capacity" inputMode="numeric" placeholder="Cupo" required className="field num text-sm" aria-label="Cupo" />
              <input name="room" placeholder="Sala" className="field text-sm" aria-label="Sala" />
              <select name="trainerId" className="field text-sm" aria-label="Entrenador">
                <option value="">Sin entrenador</option>
                {trainers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <SubmitButton>Agregar horario</SubmitButton>
            </ActionForm>
          </Card>
          <section>
            <SectionTitle title="Tipos de clase" />
            <div className="grid gap-3 lg:grid-cols-2">
              {[...types, null].map((t) => (
                <Card key={t?.id ?? "new"} className="p-5">
                  <details open={!t ? false : undefined}>
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
                      {t ? (
                        <span className="flex items-center gap-2">
                          <span className="size-3 rounded-full" style={{ background: t.color }} /> <span className="font-semibold">{t.name}</span> {!t.active && <Badge>Inactiva</Badge>} {!t.includedInSelected && <Badge tone="warn">Solo Elite</Badge>}
                        </span>
                      ) : (
                        <span className="font-semibold">+ Nuevo tipo de clase</span>
                      )}
                      <span className="text-xs text-muted">Editar ›</span>
                    </summary>
                    <ActionForm action={saveClassTypeAction} className="mt-4 grid gap-3 sm:grid-cols-2">
                      <input type="hidden" name="id" value={t?.id ?? ""} />
                      <div>
                        <Label htmlFor={`ctn-${t?.id}`}>Nombre</Label>
                        <input id={`ctn-${t?.id}`} name="name" defaultValue={t?.name} required className="field" />
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <label className="text-[13px]">
                          Duración
                          <input name="durationMin" defaultValue={t?.durationMin ?? 50} className="field num mt-1.5" />
                        </label>
                        <label className="text-[13px]">
                          Intensidad
                          <select name="intensity" defaultValue={t?.intensity ?? 2} className="field mt-1.5">
                            <option value={1}>Baja</option>
                            <option value={2}>Media</option>
                            <option value={3}>Alta</option>
                          </select>
                        </label>
                        <label className="text-[13px]">
                          Color
                          <input name="color" type="color" defaultValue={t?.color ?? "#C6FF3D"} className="field mt-1.5 h-[2.9rem] p-1" />
                        </label>
                      </div>
                      <div className="sm:col-span-2">
                        <Label htmlFor={`ctd-${t?.id}`}>Descripción</Label>
                        <input id={`ctd-${t?.id}`} name="description" defaultValue={t?.description} className="field" />
                      </div>
                      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
                        <label className="flex items-center gap-2 text-sm">
                          <input type="checkbox" name="includedInSelected" defaultChecked={t?.includedInSelected ?? true} className="size-4 accent-[var(--c-accent)]" /> Incluida en planes con “clases seleccionadas”
                        </label>
                        <label className="flex items-center gap-2 text-sm">
                          <input type="checkbox" name="active" defaultChecked={t?.active ?? true} className="size-4 accent-[var(--c-accent)]" /> Activa
                        </label>
                        <SubmitButton size="sm" className="ml-auto">
                          Guardar
                        </SubmitButton>
                      </div>
                    </ActionForm>
                  </details>
                </Card>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
