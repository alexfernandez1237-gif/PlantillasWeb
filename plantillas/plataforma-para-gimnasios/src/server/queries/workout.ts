import "server-only";
import { and, asc, desc, eq, inArray, ne } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import type { Tenant } from "@/server/tenant";

export async function getWorkout(tenant: Tenant, userId: string, id: string) {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const db = await getDb();
  const [session] = await db.select().from(s.workoutSessions).where(and(eq(s.workoutSessions.id, id), eq(s.workoutSessions.tenantId, tenant.id), eq(s.workoutSessions.userId, userId)));
  if (!session) return null;
  const rows = await db
    .select({ set: s.workoutSets, exercise: s.exercises })
    .from(s.workoutSets)
    .innerJoin(s.exercises, eq(s.exercises.id, s.workoutSets.exerciseId))
    .where(eq(s.workoutSets.sessionId, session.id))
    .orderBy(asc(s.workoutSets.exerciseOrder), asc(s.workoutSets.setNumber));
  return { session, rows };
}

/** Series de la última vez que el socio hizo cada ejercicio (excluye la sesión actual). */
export async function previousPerformance(tenant: Tenant, userId: string, exerciseIds: string[], excludeSessionId: string) {
  const out: Record<string, { weightKg: number | null; reps: number | null }[]> = {};
  if (!exerciseIds.length) return out;
  const db = await getDb();
  const rows = await db
    .select({ exerciseId: s.workoutSets.exerciseId, sessionId: s.workoutSets.sessionId, setNumber: s.workoutSets.setNumber, weightKg: s.workoutSets.weightKg, reps: s.workoutSets.reps, startedAt: s.workoutSessions.startedAt })
    .from(s.workoutSets)
    .innerJoin(s.workoutSessions, eq(s.workoutSessions.id, s.workoutSets.sessionId))
    .where(and(eq(s.workoutSets.tenantId, tenant.id), eq(s.workoutSessions.userId, userId), eq(s.workoutSessions.status, "completed"), ne(s.workoutSessions.id, excludeSessionId), eq(s.workoutSets.completed, true), inArray(s.workoutSets.exerciseId, exerciseIds)))
    .orderBy(desc(s.workoutSessions.startedAt), asc(s.workoutSets.setNumber));
  const lastSession = new Map<string, string>();
  for (const r of rows) {
    if (!lastSession.has(r.exerciseId)) lastSession.set(r.exerciseId, r.sessionId);
    if (lastSession.get(r.exerciseId) === r.sessionId) (out[r.exerciseId] ??= []).push({ weightKg: r.weightKg, reps: r.reps });
  }
  return out;
}
