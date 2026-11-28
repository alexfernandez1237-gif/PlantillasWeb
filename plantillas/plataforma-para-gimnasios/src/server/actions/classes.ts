"use server";

import { revalidatePath } from "next/cache";
import { and, eq, gt, inArray, lt, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema as s } from "@/db";
import { requireMember } from "@/server/access";
import { notify } from "@/server/notify";
import { audit } from "@/server/audit";
import type { ActionState } from "@/components/ui/form";
import { UserError } from "@/server/errors";

const CANCEL_LIMIT_MS = 60 * 60_000; // se puede cancelar hasta 1 hora antes

export async function bookClassAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const { user, tenant, entitlements, hasActive } = await requireMember();
  if (!tenant.features.classes) return { ok: false, error: "Las clases no están habilitadas." };
  const id = z.string().uuid().safeParse(fd.get("sessionId"));
  if (!id.success) return { ok: false, error: "Clase inválida." };
  if (!hasActive) return { ok: false, error: "Necesitás una membresía activa para reservar." };
  if (entitlements.classes === "none") return { ok: false, error: "Tu plan no incluye clases grupales. Podés cambiar de plan desde Membresía." };
  const db = await getDb();
  try {
    const result = await db.transaction(async (tx) => {
      // Bloquea la fila de la clase: dos reservas simultáneas no pueden superar el cupo.
      const [row] = await tx
        .select({ session: s.classSessions, type: s.classTypes })
        .from(s.classSessions)
        .innerJoin(s.classTypes, eq(s.classTypes.id, s.classSessions.classTypeId))
        .where(and(eq(s.classSessions.id, id.data), eq(s.classSessions.tenantId, tenant.id)))
        .for("update", { of: s.classSessions });
      if (!row) throw new UserError("La clase no existe.");
      if (row.session.status !== "scheduled") throw new UserError("La clase fue cancelada.");
      if (row.session.startsAt.getTime() <= Date.now()) throw new UserError("La clase ya empezó.");
      if (entitlements.classes === "selected" && !row.type.includedInSelected) throw new UserError(`${row.type.name} no está incluida en tu plan. Está disponible en el plan Elite.`);
      const [existing] = await tx.select().from(s.classBookings).where(and(eq(s.classBookings.sessionId, row.session.id), eq(s.classBookings.userId, user.id)));
      if (existing && existing.status === "booked") throw new UserError("Ya tenés lugar en esta clase.");
      const [{ n }] = await tx
        .select({ n: sql<number>`count(*)::int` })
        .from(s.classBookings)
        .where(and(eq(s.classBookings.sessionId, row.session.id), inArray(s.classBookings.status, ["booked", "attended"])));
      if (n >= row.session.capacity) throw new UserError("La clase está completa.");
      // Superposición con otra clase reservada
      const overlap = await tx
        .select({ id: s.classBookings.id })
        .from(s.classBookings)
        .innerJoin(s.classSessions, eq(s.classSessions.id, s.classBookings.sessionId))
        .where(and(eq(s.classBookings.tenantId, tenant.id), eq(s.classBookings.userId, user.id), eq(s.classBookings.status, "booked"), ne(s.classSessions.id, row.session.id), lt(s.classSessions.startsAt, row.session.endsAt), gt(s.classSessions.endsAt, row.session.startsAt)));
      if (overlap.length) throw new UserError("Ya tenés otra clase reservada en ese horario.");
      if (existing) await tx.update(s.classBookings).set({ status: "booked", cancelledAt: null, createdAt: new Date() }).where(eq(s.classBookings.id, existing.id));
      else await tx.insert(s.classBookings).values({ tenantId: tenant.id, sessionId: row.session.id, userId: user.id, status: "booked" });
      return row;
    });
    const when = new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tenant.settings.timezone }).format(result.session.startsAt);
    await notify({ tenant, userId: user.id, type: "booking", title: `Reserva confirmada: ${result.type.name}`, body: `Te esperamos el ${when}${result.session.room ? ` en ${result.session.room}` : ""}.`, link: "/app/clases", dedupeKey: `booking:${result.session.id}:${Date.now()}`, email: false });
    revalidatePath("/app/clases");
    return { ok: true, message: `¡Listo! Reservaste ${result.type.name}.` };
  } catch (err) {
    if (err instanceof UserError) return { ok: false, error: err.message };
    // Violación de la restricción única (doble clic simultáneo): la reserva ya existe.
    if (String((err as { code?: string }).code) === "23505") return { ok: false, error: "Ya tenés lugar en esta clase." };
    console.error("[reserva]", err);
    return { ok: false, error: "No pudimos completar la reserva. Probá de nuevo." };
  }
}

export async function cancelBookingAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const { user, tenant } = await requireMember();
  const id = z.string().uuid().safeParse(fd.get("sessionId"));
  if (!id.success) return { ok: false, error: "Clase inválida." };
  const db = await getDb();
  const [row] = await db
    .select({ booking: s.classBookings, session: s.classSessions })
    .from(s.classBookings)
    .innerJoin(s.classSessions, eq(s.classSessions.id, s.classBookings.sessionId))
    .where(and(eq(s.classBookings.sessionId, id.data), eq(s.classBookings.userId, user.id), eq(s.classBookings.tenantId, tenant.id)));
  if (!row || row.booking.status !== "booked") return { ok: false, error: "No tenés una reserva en esta clase." };
  if (row.session.startsAt.getTime() - Date.now() < CANCEL_LIMIT_MS) return { ok: false, error: "Solo podés cancelar hasta una hora antes. Avisá en recepción." };
  await db.update(s.classBookings).set({ status: "cancelled", cancelledAt: new Date() }).where(eq(s.classBookings.id, row.booking.id));
  await audit({ tenantId: tenant.id, actorId: user.id, action: "booking.cancelled", entity: "class_booking", entityId: row.booking.id });
  revalidatePath("/app/clases");
  return { ok: true, message: "Reserva cancelada. Liberaste tu lugar." };
}
