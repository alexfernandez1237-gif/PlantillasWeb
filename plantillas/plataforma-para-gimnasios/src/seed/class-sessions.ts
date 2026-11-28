import { and, eq } from "drizzle-orm";
import * as s from "../db/schema";
import type { Db } from "../db/types";
import { addDays, weekdayOf, zonedToUtc } from "../lib/dates";

/**
 * Genera las clases concretas a partir de la grilla semanal, para un rango de días.
 * Es idempotente: no duplica clases ya creadas (índice único por grilla + horario).
 */
export async function generateClassSessions(db: Db, opts: { tenantId: string; timezone: string; from: string; days: number }) {
  const schedules = await db
    .select({ sc: s.classSchedules, ct: s.classTypes })
    .from(s.classSchedules)
    .innerJoin(s.classTypes, eq(s.classTypes.id, s.classSchedules.classTypeId))
    .where(and(eq(s.classSchedules.tenantId, opts.tenantId), eq(s.classSchedules.active, true), eq(s.classTypes.active, true)));
  const rows: (typeof s.classSessions.$inferInsert)[] = [];
  for (let i = 0; i < opts.days; i++) {
    const date = addDays(opts.from, i);
    const wd = weekdayOf(date);
    for (const { sc, ct } of schedules) {
      if (sc.weekday !== wd) continue;
      const startsAt = zonedToUtc(date, sc.startTime, opts.timezone);
      rows.push({
        tenantId: opts.tenantId,
        classTypeId: ct.id,
        scheduleId: sc.id,
        trainerId: sc.trainerId,
        startsAt,
        endsAt: new Date(startsAt.getTime() + ct.durationMin * 60_000),
        capacity: sc.capacity,
        room: sc.room,
      });
    }
  }
  if (rows.length) await db.insert(s.classSessions).values(rows).onConflictDoNothing();
  return rows.length;
}
