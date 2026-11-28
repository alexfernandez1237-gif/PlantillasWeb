"use server";

import { revalidatePath } from "next/cache";
import { and, eq, gte, inArray, lt } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema as s } from "@/db";
import { requireMember } from "@/server/access";
import { getTrainerSlots } from "@/server/queries/trainers";
import { addMonths, todayIn, zonedParts, zonedToUtc } from "@/lib/dates";
import { notify } from "@/server/notify";
import type { ActionState } from "@/components/ui/form";

export async function requestAppointmentAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const { user, tenant, entitlements, hasActive } = await requireMember();
  if (!tenant.features.trainerBookings) return { ok: false, error: "Los turnos no están habilitados." };
  const parsed = z.object({ trainerId: z.string().uuid(), start: z.string().datetime(), notes: z.string().trim().max(300).optional() }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, error: "Elegí un horario." };
  if (!hasActive) return { ok: false, error: "Necesitás una membresía activa." };
  if (entitlements.trainerSessionsPerMonth <= 0) return { ok: false, error: "Tu plan no incluye turnos con entrenador. Están incluidos en el plan Elite." };
  const start = new Date(parsed.data.start);
  const today = todayIn(tenant.settings.timezone);
  const data = await getTrainerSlots(tenant, parsed.data.trainerId, today, 21);
  // El horario tiene que ser uno de los disponibles calculados en el servidor.
  const slot = data?.slots.find((x) => x.start.getTime() === start.getTime());
  if (!data || !slot) return { ok: false, error: "Ese horario ya no está disponible. Elegí otro." };

  // Límite mensual del plan (mes calendario del turno)
  const month = zonedParts(start, tenant.settings.timezone).date.slice(0, 7);
  const mStart = zonedToUtc(`${month}-01`, "00:00", tenant.settings.timezone);
  const mEnd = zonedToUtc(addMonths(`${month}-01`, 1), "00:00", tenant.settings.timezone);
  const db = await getDb();
  const used = await db
    .select({ id: s.trainerAppointments.id })
    .from(s.trainerAppointments)
    .where(and(eq(s.trainerAppointments.tenantId, tenant.id), eq(s.trainerAppointments.userId, user.id), inArray(s.trainerAppointments.status, ["requested", "confirmed", "completed"]), gte(s.trainerAppointments.startsAt, mStart), lt(s.trainerAppointments.startsAt, mEnd)));
  if (used.length >= entitlements.trainerSessionsPerMonth) return { ok: false, error: `Ya usaste tus ${entitlements.trainerSessionsPerMonth} turnos de ese mes.` };

  try {
    await db.insert(s.trainerAppointments).values({ tenantId: tenant.id, trainerId: parsed.data.trainerId, userId: user.id, startsAt: slot.start, endsAt: slot.end, status: "requested", notes: parsed.data.notes || null });
  } catch (err) {
    if (String((err as { code?: string }).code) === "23505") return { ok: false, error: "Alguien reservó ese horario recién. Elegí otro." };
    throw err;
  }
  const when = new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tenant.settings.timezone }).format(slot.start);
  await notify({ tenant, userId: parsed.data.trainerId, type: "appointment_request", title: "Nuevo pedido de turno", body: `${user.name} pidió un turno el ${when}.`, link: "/admin/turnos", dedupeKey: `appt-req:${parsed.data.trainerId}:${slot.start.toISOString()}:${user.id}` });
  revalidatePath("/app/turnos");
  return { ok: true, message: `Pediste un turno el ${when}. Te avisamos cuando el entrenador lo confirme.` };
}

export async function cancelAppointmentAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const { user, tenant } = await requireMember();
  const id = z.string().uuid().safeParse(fd.get("id"));
  if (!id.success) return { ok: false, error: "Turno inválido." };
  const db = await getDb();
  const [a] = await db.select().from(s.trainerAppointments).where(and(eq(s.trainerAppointments.id, id.data), eq(s.trainerAppointments.tenantId, tenant.id), eq(s.trainerAppointments.userId, user.id)));
  if (!a || !["requested", "confirmed"].includes(a.status)) return { ok: false, error: "No se puede cancelar este turno." };
  if (a.startsAt.getTime() - Date.now() < 3 * 60 * 60_000) return { ok: false, error: "Solo podés cancelar hasta 3 horas antes. Avisá a tu entrenador." };
  await db.update(s.trainerAppointments).set({ status: "cancelled" }).where(eq(s.trainerAppointments.id, a.id));
  await notify({ tenant, userId: a.trainerId, type: "appointment_cancelled", title: "Turno cancelado", body: `${user.name} canceló su turno.`, link: "/admin/turnos", dedupeKey: `appt-cancel:${a.id}` });
  revalidatePath("/app/turnos");
  return { ok: true, message: "Turno cancelado." };
}
