import "server-only";
import { and, asc, desc, eq, inArray, isNull } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import type { Tenant } from "@/server/tenant";

export async function getMyRoutines(tenant: Tenant, userId: string) {
  const db = await getDb();
  return db.select().from(s.routines).where(and(eq(s.routines.tenantId, tenant.id), eq(s.routines.ownerUserId, userId))).orderBy(desc(s.routines.isActive), desc(s.routines.updatedAt));
}

export async function getLibraryRoutines(tenant: Tenant) {
  const db = await getDb();
  return db.select().from(s.routines).where(and(eq(s.routines.tenantId, tenant.id), isNull(s.routines.ownerUserId), eq(s.routines.published, true))).orderBy(asc(s.routines.daysPerWeek), asc(s.routines.name));
}

/** Rutina completa con días y ejercicios. Visible si es del socio o si es de la biblioteca publicada. */
export async function getRoutineFull(tenant: Tenant, id: string, viewer: { id: string; staff: boolean }) {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const db = await getDb();
  const [r] = await db.select().from(s.routines).where(and(eq(s.routines.id, id), eq(s.routines.tenantId, tenant.id)));
  if (!r) return null;
  const visible = r.ownerUserId === viewer.id || (r.ownerUserId == null && (r.published || viewer.staff)) || viewer.staff;
  if (!visible) return null;
  const days = await db.select().from(s.routineDays).where(eq(s.routineDays.routineId, r.id)).orderBy(asc(s.routineDays.position));
  const items = days.length
    ? await db
        .select({ item: s.routineExercises, exercise: s.exercises })
        .from(s.routineExercises)
        .innerJoin(s.exercises, eq(s.exercises.id, s.routineExercises.exerciseId))
        .where(inArray(s.routineExercises.routineDayId, days.map((d) => d.id)))
        .orderBy(asc(s.routineExercises.position))
    : [];
  return { routine: r, days: days.map((d) => ({ ...d, items: items.filter((i) => i.item.routineDayId === d.id) })) };
}

export type RoutineFull = NonNullable<Awaited<ReturnType<typeof getRoutineFull>>>;
