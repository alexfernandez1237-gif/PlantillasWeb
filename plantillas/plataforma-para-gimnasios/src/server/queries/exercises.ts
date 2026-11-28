import "server-only";
import { and, asc, eq, isNull, or } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import type { Tenant } from "@/server/tenant";

/** Ejercicios visibles para un socio: biblioteca del gimnasio + los propios. */
export async function getVisibleExercises(tenant: Tenant, userId: string) {
  const db = await getDb();
  return db
    .select()
    .from(s.exercises)
    .where(and(eq(s.exercises.tenantId, tenant.id), or(isNull(s.exercises.ownerUserId), eq(s.exercises.ownerUserId, userId))))
    .orderBy(asc(s.exercises.name));
}

export async function getExercise(tenant: Tenant, userId: string | null, id: string) {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const db = await getDb();
  const [e] = await db.select().from(s.exercises).where(and(eq(s.exercises.id, id), eq(s.exercises.tenantId, tenant.id)));
  if (!e) return null;
  if (e.ownerUserId && e.ownerUserId !== userId) return null;
  return e;
}

/** Días de las rutinas del socio (para "Agregar a mi rutina"). */
export async function getMyRoutineDays(tenant: Tenant, userId: string) {
  const db = await getDb();
  return db
    .select({ dayId: s.routineDays.id, dayName: s.routineDays.name, routineName: s.routines.name, active: s.routines.isActive })
    .from(s.routineDays)
    .innerJoin(s.routines, eq(s.routines.id, s.routineDays.routineId))
    .where(and(eq(s.routines.tenantId, tenant.id), eq(s.routines.ownerUserId, userId)))
    .orderBy(asc(s.routines.name), asc(s.routineDays.position));
}
