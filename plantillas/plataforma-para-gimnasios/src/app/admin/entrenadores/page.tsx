import type { Metadata } from "next";
import { and, asc, eq, inArray } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import { requireAdminPage } from "@/server/staff";
import { createTrainerAction, updateTrainerAction } from "@/server/actions/admin/operations";
import { ActionForm } from "@/components/ui/action-form";
import { SubmitButton } from "@/components/ui/form";
import { Avatar, Badge, Card, Label, PageHeader, SectionTitle } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Entrenadores y staff" };
const DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export default async function TrainersAdmin() {
  const { user, tenant } = await requireAdminPage();
  const db = await getDb();
  const [trainers, staff, avail] = await Promise.all([
    db.select({ u: s.users, p: s.trainerProfiles }).from(s.trainerProfiles).innerJoin(s.users, eq(s.users.id, s.trainerProfiles.userId)).where(eq(s.trainerProfiles.tenantId, tenant.id)).orderBy(asc(s.trainerProfiles.sort)),
    db.select().from(s.users).where(and(eq(s.users.tenantId, tenant.id), inArray(s.users.role, ["admin", "owner"]))),
    db.select().from(s.trainerAvailability).where(eq(s.trainerAvailability.tenantId, tenant.id)),
  ]);
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Operación" title="Entrenadores y staff" description="Perfil público, especialidades y horarios en los que se pueden pedir turnos." />
      <div className="space-y-3">
        {trainers.map(({ u, p }) => {
          const mine = avail.filter((a) => a.trainerId === u.id);
          return (
            <Card key={u.id} className="p-5">
              <details>
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-3">
                    <Avatar name={u.name} size={44} />
                    <span>
                      <span className="block font-semibold">{u.name}</span>
                      <span className="block text-xs text-muted">
                        {p.title} · {u.email}
                      </span>
                    </span>
                  </span>
                  <span className="flex items-center gap-2">
                    {p.bookable ? <Badge tone="ok">Acepta turnos</Badge> : <Badge>Sin turnos</Badge>}
                    <span className="text-xs text-muted">Editar ›</span>
                  </span>
                </summary>
                <ActionForm action={updateTrainerAction} className="mt-5 grid gap-3 border-t border-line pt-5 md:grid-cols-2">
                  <input type="hidden" name="userId" value={u.id} />
                  <div>
                    <Label htmlFor={`t-${u.id}`}>Título</Label>
                    <input id={`t-${u.id}`} name="title" defaultValue={p.title} className="field" />
                  </div>
                  <div>
                    <Label htmlFor={`sp-${u.id}`} hint="Separadas por coma">
                      Especialidades
                    </Label>
                    <input id={`sp-${u.id}`} name="specialties" defaultValue={p.specialties.join(", ")} className="field" />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor={`bio-${u.id}`}>Bio</Label>
                    <textarea id={`bio-${u.id}`} name="bio" rows={2} defaultValue={p.bio} className="field" />
                  </div>
                  <div>
                    <Label htmlFor={`c-${u.id}`} hint="Una por línea">
                      Certificaciones
                    </Label>
                    <textarea id={`c-${u.id}`} name="certifications" rows={3} defaultValue={p.certifications.join("\n")} className="field" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-[13px]">
                      Duración del turno (min)
                      <input name="sessionMinutes" defaultValue={p.sessionMinutes} className="field num mt-1.5" />
                    </label>
                    <label className="text-[13px]">
                      Orden
                      <input name="sort" defaultValue={p.sort} className="field num mt-1.5" />
                    </label>
                    <label className="col-span-2 flex items-center gap-2 text-sm">
                      <input type="checkbox" name="bookable" defaultChecked={p.bookable} className="size-4 accent-[var(--c-accent)]" /> Acepta turnos de socios
                    </label>
                  </div>
                  <fieldset className="md:col-span-2">
                    <legend className="mb-2 text-[13px] font-medium">Disponibilidad semanal para turnos (hasta 2 franjas por día)</legend>
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                      {DAYS.map((d, i) => {
                        const ranges = mine.filter((a) => a.weekday === i + 1);
                        return (
                          <div key={d} className="rounded-btn border border-line p-2.5">
                            <p className="mb-1.5 text-xs font-semibold">{d}</p>
                            {[0, 1].map((n) => (
                              <div key={n} className="mb-1 flex items-center gap-1">
                                <input type="time" name={`av-${i + 1}-${n}-start`} defaultValue={ranges[n]?.startTime ?? ""} className="field h-9 min-h-9 px-2 py-1 text-xs" aria-label={`${d} franja ${n + 1} desde`} />
                                <span className="text-xs text-muted">–</span>
                                <input type="time" name={`av-${i + 1}-${n}-end`} defaultValue={ranges[n]?.endTime ?? ""} className="field h-9 min-h-9 px-2 py-1 text-xs" aria-label={`${d} franja ${n + 1} hasta`} />
                              </div>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  </fieldset>
                  <div className="md:col-span-2">
                    <SubmitButton>Guardar</SubmitButton>
                  </div>
                </ActionForm>
              </details>
            </Card>
          );
        })}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <SectionTitle title="Sumar entrenador o administrador" />
          <ActionForm action={createTrainerAction} className="grid gap-3 sm:grid-cols-2" persist resetOnSuccess>
            <input name="name" placeholder="Nombre y apellido" required className="field" aria-label="Nombre" />
            <input name="email" type="email" placeholder="Email" required className="field" aria-label="Email" />
            <input name="title" placeholder="Título (ej. Entrenadora funcional)" className="field" aria-label="Título" />
            <select name="role" className="field" aria-label="Rol">
              <option value="trainer">Entrenador/a</option>
              {user.role === "owner" && <option value="admin">Administración</option>}
            </select>
            <SubmitButton>Crear cuenta</SubmitButton>
          </ActionForm>
          <p className="mt-3 text-xs text-muted">Los entrenadores ven sus clases, sus turnos, los socios y pueden asignar rutinas. No ven pagos ni configuración.</p>
        </Card>
        <Card className="p-5">
          <SectionTitle title="Administración" />
          <ul className="divide-y divide-line text-sm">
            {staff.map((x) => (
              <li key={x.id} className="flex items-center justify-between py-2.5">
                <span>
                  {x.name} <span className="text-xs text-muted">· {x.email}</span>
                </span>
                <Badge tone="accent">{x.role === "owner" ? "Dueño" : "Administración"}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
