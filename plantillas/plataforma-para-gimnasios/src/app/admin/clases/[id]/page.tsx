import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { getDb, schema as s } from "@/db";
import { requireStaffPage } from "@/server/staff";
import { isAdmin } from "@/server/auth";
import { cancelSessionAction, markAttendanceAction } from "@/server/actions/admin/operations";
import { ActionForm } from "@/components/ui/action-form";
import { SubmitButton } from "@/components/ui/form";
import { Avatar, Badge, Card, PageHeader, SectionTitle } from "@/components/ui/primitives";
import { dayTimeLabel } from "@/components/app/format";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Asistencia" };
const ST = { booked: ["Reservó", "neutral"], attended: ["Asistió", "ok"], no_show: ["Ausente", "danger"], cancelled: ["Canceló", "neutral"] } as const;

export default async function SessionAdmin({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, tenant } = await requireStaffPage();
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = await getDb();
  const [row] = await db
    .select({ session: s.classSessions, type: s.classTypes, trainer: s.users.name })
    .from(s.classSessions)
    .innerJoin(s.classTypes, eq(s.classTypes.id, s.classSessions.classTypeId))
    .leftJoin(s.users, eq(s.users.id, s.classSessions.trainerId))
    .where(and(eq(s.classSessions.id, id), eq(s.classSessions.tenantId, tenant.id)));
  if (!row || (!isAdmin(user.role) && row.session.trainerId !== user.id)) notFound();
  const bookings = await db
    .select({ b: s.classBookings, member: s.users })
    .from(s.classBookings)
    .innerJoin(s.users, eq(s.users.id, s.classBookings.userId))
    .where(eq(s.classBookings.sessionId, id))
    .orderBy(asc(s.users.name));
  const active = bookings.filter((x) => x.b.status !== "cancelled");
  const started = row.session.startsAt.getTime() < Date.now();
  return (
    <div className="max-w-4xl space-y-4">
      <Link href="/admin/clases" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Clases
      </Link>
      <PageHeader eyebrow={row.session.room || "Clase"} title={row.type.name} description={`${dayTimeLabel(row.session.startsAt, tenant.settings.timezone)} · ${row.trainer ?? "Sin entrenador"} · ${active.length}/${row.session.capacity} lugares ocupados`} />
      {row.session.status === "cancelled" && <Badge tone="danger">Clase cancelada</Badge>}
      <Card className="p-5 md:p-6">
        <SectionTitle title="Socios anotados" />
        <ul className="divide-y divide-line">
          {bookings.map(({ b, member }) => (
            <li key={b.id} className={cn("flex flex-wrap items-center justify-between gap-3 py-2.5", b.status === "cancelled" && "opacity-50")}>
              <Link href={`/admin/socios/${member.id}`} className="flex items-center gap-3 hover:text-accent">
                <Avatar name={member.name} size={32} />
                <span className="text-sm">{member.name}</span>
              </Link>
              <span className="flex items-center gap-2">
                <Badge tone={ST[b.status][1]}>{ST[b.status][0]}</Badge>
                {b.status !== "cancelled" && row.session.status !== "cancelled" && (
                  <>
                    <form action={markAttendanceAction}>
                      <input type="hidden" name="bookingId" value={b.id} />
                      <input type="hidden" name="status" value="attended" />
                      <SubmitButton size="sm" variant={b.status === "attended" ? "primary" : "outline"}>
                        Asistió
                      </SubmitButton>
                    </form>
                    <form action={markAttendanceAction}>
                      <input type="hidden" name="bookingId" value={b.id} />
                      <input type="hidden" name="status" value="no_show" />
                      <SubmitButton size="sm" variant={b.status === "no_show" ? "danger" : "ghost"}>
                        Ausente
                      </SubmitButton>
                    </form>
                  </>
                )}
              </span>
            </li>
          ))}
          {bookings.length === 0 && <li className="py-4 text-sm text-muted">Nadie reservó todavía.</li>}
        </ul>
      </Card>
      {!started && row.session.status === "scheduled" && (
        <Card className="border-danger/30 p-5">
          <SectionTitle title="Cancelar la clase" />
          <ActionForm action={cancelSessionAction} className="flex flex-col gap-3 sm:flex-row" persist>
            <input type="hidden" name="sessionId" value={row.session.id} />
            <input name="reason" placeholder="Motivo (se envía a los socios)" maxLength={200} className="field flex-1" />
            <SubmitButton variant="danger">Cancelar y avisar</SubmitButton>
          </ActionForm>
        </Card>
      )}
    </div>
  );
}
