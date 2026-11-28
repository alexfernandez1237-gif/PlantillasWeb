import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, eq, gte, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { getDb, schema as s } from "@/db";
import { requireStaffPage } from "@/server/staff";
import { isAdmin } from "@/server/auth";
import { setAppointmentStatusAction } from "@/server/actions/admin/operations";
import { SubmitButton } from "@/components/ui/form";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui/primitives";
import { dayTimeLabel } from "@/components/app/format";

export const metadata: Metadata = { title: "Turnos" };
const ST = { requested: ["A confirmar", "warn"], confirmed: ["Confirmado", "ok"], cancelled: ["Cancelado", "neutral"], completed: ["Realizado", "info"] } as const;

export default async function AppointmentsAdmin() {
  const { user, tenant } = await requireStaffPage();
  const db = await getDb();
  const trainer = alias(s.users, "trainer");
  const conds: SQL[] = [eq(s.trainerAppointments.tenantId, tenant.id), gte(s.trainerAppointments.startsAt, new Date(Date.now() - 7 * 86_400_000))];
  if (!isAdmin(user.role)) conds.push(eq(s.trainerAppointments.trainerId, user.id));
  const rows = await db
    .select({ a: s.trainerAppointments, member: s.users, trainer: trainer.name })
    .from(s.trainerAppointments)
    .innerJoin(s.users, eq(s.users.id, s.trainerAppointments.userId))
    .innerJoin(trainer, eq(trainer.id, s.trainerAppointments.trainerId))
    .where(and(...conds))
    .orderBy(asc(s.trainerAppointments.startsAt));
  const tz = tenant.settings.timezone;
  const now = Date.now();
  const btn = (id: string, status: string, label: string, variant: "primary" | "ghost" | "outline") => (
    <form action={setAppointmentStatusAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <SubmitButton size="sm" variant={variant}>
        {label}
      </SubmitButton>
    </form>
  );
  return (
    <div className="max-w-5xl">
      <PageHeader eyebrow="Operación" title="Turnos con entrenadores" description="Confirmá los pedidos de los socios. Se les avisa por la app (y por email si está configurado)." />
      {rows.length === 0 ? (
        <EmptyState title="No hay turnos" />
      ) : (
        <ul className="space-y-2">
          {rows.map(({ a, member, trainer: tName }) => (
            <li key={a.id}>
              <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-medium">
                    <Link href={`/admin/socios/${member.id}`} className="hover:text-accent">
                      {member.name}
                    </Link>{" "}
                    <span className="text-sm text-muted">con {tName}</span>
                  </p>
                  <p className="text-sm capitalize text-muted">{dayTimeLabel(a.startsAt, tz)}</p>
                  {a.notes && <p className="mt-1 text-xs text-muted">“{a.notes}”</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={ST[a.status][1]}>{ST[a.status][0]}</Badge>
                  {a.status === "requested" && btn(a.id, "confirmed", "Confirmar", "primary")}
                  {a.status === "confirmed" && a.startsAt.getTime() < now && btn(a.id, "completed", "Marcar realizado", "outline")}
                  {["requested", "confirmed"].includes(a.status) && a.startsAt.getTime() > now && btn(a.id, "cancelled", "Cancelar", "ghost")}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
