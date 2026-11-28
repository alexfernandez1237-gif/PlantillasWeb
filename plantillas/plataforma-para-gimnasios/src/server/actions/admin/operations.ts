"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { and, eq, gt, inArray, notExists, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema as s } from "@/db";
import { adminCtx, isAdmin, staffCtx } from "@/server/staff";
import { safe, UserError } from "@/server/errors";
import { audit } from "@/server/audit";
import { notify } from "@/server/notify";
import { hashPassword } from "@/lib/password";
import { todayIn } from "@/lib/dates";
import { generateClassSessions } from "@/seed/class-sessions";
import type { ActionState } from "@/components/ui/form";

const st = async (fn: () => Promise<string>): Promise<ActionState> => {
  const r = await safe(fn);
  return r.ok ? { ok: true, message: r.data } : { ok: false, error: r.error };
};
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Hora inválida (HH:MM).");

export async function saveClassTypeAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  return st(async () => {
    const { user, tenant } = await adminCtx();
    const d = z
      .object({
        id: z.union([z.string().uuid(), z.literal("")]),
        name: z.string().trim().min(2).max(40),
        description: z.string().trim().max(200),
        intensity: z.coerce.number().int().min(1).max(3),
        durationMin: z.coerce.number().int().min(15).max(180),
        color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
      })
      .parse(Object.fromEntries(fd));
    const values = { name: d.name, description: d.description, intensity: d.intensity, durationMin: d.durationMin, color: d.color, includedInSelected: fd.get("includedInSelected") === "on", active: fd.get("active") === "on" };
    const db = await getDb();
    if (d.id) await db.update(s.classTypes).set(values).where(and(eq(s.classTypes.id, d.id), eq(s.classTypes.tenantId, tenant.id)));
    else await db.insert(s.classTypes).values({ tenantId: tenant.id, ...values });
    await audit({ tenantId: tenant.id, actorId: user.id, action: d.id ? "class_type.updated" : "class_type.created", entity: "class_type", entityId: d.id || null, meta: { name: d.name } });
    revalidatePath("/admin/clases");
    return d.id ? "Clase actualizada." : "Clase creada.";
  });
}

export async function addScheduleAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  return st(async () => {
    const { user, tenant } = await adminCtx();
    const d = z
      .object({ classTypeId: z.string().uuid(), weekday: z.coerce.number().int().min(1).max(7), startTime: time, capacity: z.coerce.number().int().min(1).max(200), room: z.string().trim().max(40), trainerId: z.union([z.string().uuid(), z.literal("")]) })
      .parse(Object.fromEntries(fd));
    const db = await getDb();
    const [type] = await db.select().from(s.classTypes).where(and(eq(s.classTypes.id, d.classTypeId), eq(s.classTypes.tenantId, tenant.id)));
    if (!type) throw new UserError("Clase no encontrada.");
    await db.insert(s.classSchedules).values({ tenantId: tenant.id, classTypeId: type.id, weekday: d.weekday, startTime: d.startTime, capacity: d.capacity, room: d.room, trainerId: d.trainerId || null });
    await generateClassSessions(db, { tenantId: tenant.id, timezone: tenant.settings.timezone, from: todayIn(tenant.settings.timezone), days: 21 });
    await audit({ tenantId: tenant.id, actorId: user.id, action: "schedule.created", entity: "class_schedule", meta: { type: type.name, weekday: d.weekday, time: d.startTime } });
    revalidatePath("/admin/clases");
    return "Horario agregado. Las próximas 3 semanas ya están disponibles para reservar.";
  });
}

export async function removeScheduleAction(fd: FormData) {
  const { user, tenant } = await adminCtx();
  const id = z.string().uuid().parse(fd.get("id"));
  const db = await getDb();
  await db.update(s.classSchedules).set({ active: false }).where(and(eq(s.classSchedules.id, id), eq(s.classSchedules.tenantId, tenant.id)));
  // Borra las clases futuras de ese horario que todavía no tienen reservas.
  await db
    .delete(s.classSessions)
    .where(
      and(
        eq(s.classSessions.tenantId, tenant.id),
        eq(s.classSessions.scheduleId, id),
        gt(s.classSessions.startsAt, new Date()),
        notExists(db.select({ x: sql`1` }).from(s.classBookings).where(and(sql`${s.classBookings.sessionId} = "class_sessions"."id"`, eq(s.classBookings.status, "booked")))),
      ),
    );
  await audit({ tenantId: tenant.id, actorId: user.id, action: "schedule.removed", entity: "class_schedule", entityId: id });
  revalidatePath("/admin/clases");
}

async function sessionForStaff(sessionId: string) {
  const ctx = await staffCtx();
  const db = await getDb();
  const [row] = await db
    .select({ session: s.classSessions, type: s.classTypes })
    .from(s.classSessions)
    .innerJoin(s.classTypes, eq(s.classTypes.id, s.classSessions.classTypeId))
    .where(and(eq(s.classSessions.id, sessionId), eq(s.classSessions.tenantId, ctx.tenant.id)));
  if (!row) throw new UserError("Clase no encontrada.");
  if (!isAdmin(ctx.user.role) && row.session.trainerId !== ctx.user.id) throw new UserError("Solo podés gestionar tus clases.");
  return { ...ctx, ...row };
}

export async function cancelSessionAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  return st(async () => {
    const id = z.string().uuid().parse(fd.get("sessionId"));
    const reason = z.string().trim().max(200).parse(fd.get("reason") ?? "");
    const { user, tenant, session, type } = await sessionForStaff(id);
    if (session.status === "cancelled") throw new UserError("La clase ya estaba cancelada.");
    const db = await getDb();
    const booked = await db.select().from(s.classBookings).where(and(eq(s.classBookings.sessionId, session.id), eq(s.classBookings.status, "booked")));
    await db.update(s.classSessions).set({ status: "cancelled" }).where(eq(s.classSessions.id, session.id));
    if (booked.length) await db.update(s.classBookings).set({ status: "cancelled", cancelledAt: new Date() }).where(inArray(s.classBookings.id, booked.map((b) => b.id)));
    const when = new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tenant.settings.timezone }).format(session.startsAt);
    for (const b of booked) await notify({ tenant, userId: b.userId, type: "class_cancelled", title: `Se canceló ${type.name}`, body: `La clase del ${when} se suspendió.${reason ? ` Motivo: ${reason}.` : ""} Tu reserva se liberó.`, link: "/app/clases", dedupeKey: `class-cancel:${session.id}` });
    await audit({ tenantId: tenant.id, actorId: user.id, action: "class.cancelled", entity: "class_session", entityId: session.id, meta: { notified: booked.length, reason } });
    revalidatePath(`/admin/clases/${session.id}`);
    return `Clase cancelada. Avisamos a ${booked.length} ${booked.length === 1 ? "socio" : "socios"}.`;
  });
}

export async function markAttendanceAction(fd: FormData) {
  const bookingId = z.string().uuid().parse(fd.get("bookingId"));
  const status = z.enum(["attended", "no_show", "booked"]).parse(fd.get("status"));
  const db = await getDb();
  const [b] = await db.select().from(s.classBookings).where(eq(s.classBookings.id, bookingId));
  if (!b) return;
  const { tenant } = await sessionForStaff(b.sessionId);
  if (b.tenantId !== tenant.id) return;
  await db.update(s.classBookings).set({ status }).where(eq(s.classBookings.id, b.id));
  revalidatePath(`/admin/clases/${b.sessionId}`);
}

// ── Entrenadores ────────────────────────────────────────────────────────────
export async function createTrainerAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  return st(async () => {
    const { user, tenant } = await adminCtx();
    const d = z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().toLowerCase().email(), title: z.string().trim().max(60), role: z.enum(["trainer", "admin"]) }).parse(Object.fromEntries(fd));
    if (d.role === "admin" && user.role !== "owner") throw new UserError("Solo el dueño puede crear administradores.");
    const db = await getDb();
    const [exists] = await db.select({ id: s.users.id }).from(s.users).where(and(eq(s.users.tenantId, tenant.id), eq(s.users.email, d.email)));
    if (exists) throw new UserError("Ya existe una cuenta con ese email.");
    const pw = `${randomBytes(4).toString("hex")}-${randomBytes(4).toString("hex")}`;
    const [u] = await db.insert(s.users).values({ tenantId: tenant.id, email: d.email, name: d.name, role: d.role, passwordHash: await hashPassword(pw), isDemo: tenant.isDemo }).returning();
    if (d.role === "trainer") await db.insert(s.trainerProfiles).values({ userId: u.id, tenantId: tenant.id, title: d.title, bookable: false });
    await audit({ tenantId: tenant.id, actorId: user.id, action: "staff.created", entity: "user", entityId: u.id, meta: { role: d.role } });
    revalidatePath("/admin/entrenadores");
    return `Cuenta creada. Contraseña temporal: ${pw} (se muestra una sola vez).`;
  });
}

export async function updateTrainerAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  return st(async () => {
    const { user, tenant } = await adminCtx();
    const d = z
      .object({ userId: z.string().uuid(), title: z.string().trim().max(60), bio: z.string().trim().max(500), specialties: z.string().max(200), certifications: z.string().max(600), sessionMinutes: z.coerce.number().int().min(15).max(180), sort: z.coerce.number().int().min(0).max(99) })
      .parse(Object.fromEntries(fd));
    const db = await getDb();
    const [t] = await db.select().from(s.trainerProfiles).where(and(eq(s.trainerProfiles.userId, d.userId), eq(s.trainerProfiles.tenantId, tenant.id)));
    if (!t) throw new UserError("Entrenador no encontrado.");
    await db
      .update(s.trainerProfiles)
      .set({ title: d.title, bio: d.bio, specialties: d.specialties.split(",").map((x) => x.trim()).filter(Boolean).slice(0, 8), certifications: d.certifications.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 8), sessionMinutes: d.sessionMinutes, sort: d.sort, bookable: fd.get("bookable") === "on" })
      .where(eq(s.trainerProfiles.userId, d.userId));
    // Disponibilidad semanal: campos av-<día>-<n>-start / end
    const rows: { weekday: number; startTime: string; endTime: string }[] = [];
    for (let wd = 1; wd <= 7; wd++)
      for (let n = 0; n < 2; n++) {
        const a = String(fd.get(`av-${wd}-${n}-start`) ?? "");
        const b = String(fd.get(`av-${wd}-${n}-end`) ?? "");
        if (!a && !b) continue;
        if (!time.safeParse(a).success || !time.safeParse(b).success || a >= b) throw new UserError("Revisá los horarios de disponibilidad (inicio antes que fin).");
        rows.push({ weekday: wd, startTime: a, endTime: b });
      }
    await db.delete(s.trainerAvailability).where(and(eq(s.trainerAvailability.tenantId, tenant.id), eq(s.trainerAvailability.trainerId, d.userId)));
    if (rows.length) await db.insert(s.trainerAvailability).values(rows.map((r) => ({ ...r, tenantId: tenant.id, trainerId: d.userId })));
    await audit({ tenantId: tenant.id, actorId: user.id, action: "trainer.updated", entity: "user", entityId: d.userId });
    revalidatePath("/admin/entrenadores");
    revalidatePath("/");
    return "Perfil y disponibilidad guardados.";
  });
}

// ── Turnos ──────────────────────────────────────────────────────────────────
export async function setAppointmentStatusAction(fd: FormData) {
  const { user, tenant } = await staffCtx();
  const id = z.string().uuid().parse(fd.get("id"));
  const status = z.enum(["confirmed", "cancelled", "completed"]).parse(fd.get("status"));
  const db = await getDb();
  const [a] = await db.select().from(s.trainerAppointments).where(and(eq(s.trainerAppointments.id, id), eq(s.trainerAppointments.tenantId, tenant.id)));
  if (!a) return;
  if (!isAdmin(user.role) && a.trainerId !== user.id) throw new UserError("Solo podés gestionar tus turnos.");
  await db.update(s.trainerAppointments).set({ status }).where(eq(s.trainerAppointments.id, a.id));
  const when = new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tenant.settings.timezone }).format(a.startsAt);
  if (status !== "completed")
    await notify({ tenant, userId: a.userId, type: `appointment_${status}`, title: status === "confirmed" ? "Turno confirmado" : "Turno cancelado", body: status === "confirmed" ? `Tu turno del ${when} está confirmado.` : `Tu turno del ${when} fue cancelado. Podés pedir otro horario.`, link: "/app/turnos", dedupeKey: `appt:${a.id}:${status}` });
  await audit({ tenantId: tenant.id, actorId: user.id, action: `appointment.${status}`, entity: "trainer_appointment", entityId: a.id });
  revalidatePath("/admin/turnos");
}
