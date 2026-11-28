import "server-only";
import { and, asc, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import type { Tenant } from "@/server/tenant";
import { addDays, zonedToUtc } from "@/lib/dates";
import { generateClassSessions } from "@/seed/class-sessions";

/** Asegura que existan las clases de las próximas semanas (idempotente). */
export async function ensureUpcomingSessions(tenant: Tenant, today: string, days = 21) {
  const db = await getDb();
  await generateClassSessions(db, { tenantId: tenant.id, timezone: tenant.settings.timezone, from: today, days });
}

/** Clases entre dos fechas (inclusive), con cupos ocupados y la reserva del socio (si se pasa userId). */
export async function getSessions(tenant: Tenant, from: string, to: string, userId?: string) {
  const db = await getDb();
  const tz = tenant.settings.timezone;
  const start = zonedToUtc(from, "00:00", tz);
  const end = zonedToUtc(addDays(to, 1), "00:00", tz);
  const booked = sql<number>`(select count(*)::int from ${s.classBookings} b where b.session_id = ${sql.raw('"class_sessions"."id"')} and b.status in ('booked','attended'))`;
  const rows = await db
    .select({ session: s.classSessions, type: s.classTypes, trainerName: s.users.name, booked })
    .from(s.classSessions)
    .innerJoin(s.classTypes, eq(s.classTypes.id, s.classSessions.classTypeId))
    .leftJoin(s.users, eq(s.users.id, s.classSessions.trainerId))
    .where(and(eq(s.classSessions.tenantId, tenant.id), gte(s.classSessions.startsAt, start), lt(s.classSessions.startsAt, end)))
    .orderBy(asc(s.classSessions.startsAt));
  let mine = new Map<string, string>();
  if (userId && rows.length) {
    const b = await db
      .select({ sessionId: s.classBookings.sessionId, status: s.classBookings.status })
      .from(s.classBookings)
      .where(and(eq(s.classBookings.tenantId, tenant.id), eq(s.classBookings.userId, userId), inArray(s.classBookings.sessionId, rows.map((r) => r.session.id))));
    mine = new Map(b.map((x) => [x.sessionId, x.status]));
  }
  return rows.map((r) => ({ ...r, booked: Number(r.booked), left: Math.max(0, r.session.capacity - Number(r.booked)), myStatus: mine.get(r.session.id) ?? null }));
}

export type SessionRow = Awaited<ReturnType<typeof getSessions>>[number];
