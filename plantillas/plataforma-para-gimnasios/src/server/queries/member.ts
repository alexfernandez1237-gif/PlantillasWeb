import "server-only";
import { and, asc, desc, eq, gte, sql } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import type { Tenant } from "@/server/tenant";
import { addDays, todayIn } from "@/lib/dates";
import { MUSCLES, type MuscleId } from "@/data/muscles";

const own = <T extends { tenantId: unknown; userId: unknown }>(t: T, tenantId: string, userId: string) => and(eq(t.tenantId as never, tenantId), eq(t.userId as never, userId));

export async function getWeights(tenant: Tenant, userId: string) {
  const db = await getDb();
  return db.select().from(s.weightEntries).where(own(s.weightEntries, tenant.id, userId)).orderBy(asc(s.weightEntries.date));
}
export async function getMeasurements(tenant: Tenant, userId: string) {
  const db = await getDb();
  return db.select().from(s.measurements).where(own(s.measurements, tenant.id, userId)).orderBy(asc(s.measurements.date));
}
export async function getAssessments(tenant: Tenant, userId: string) {
  const db = await getDb();
  return db.select().from(s.bodyAssessments).where(own(s.bodyAssessments, tenant.id, userId)).orderBy(asc(s.bodyAssessments.date));
}
export async function getGoals(tenant: Tenant, userId: string) {
  const db = await getDb();
  return db.select().from(s.goals).where(own(s.goals, tenant.id, userId)).orderBy(desc(s.goals.createdAt));
}

/**
 * Zona horaria como literal SQL (validada). Se usa literal y no parámetro porque la misma expresión
 * aparece en SELECT y GROUP BY, y Postgres exige que sean idénticas.
 */
export function tzSql(tz: string) {
  if (!/^[A-Za-z]+(?:\/[A-Za-z0-9_+-]+)*$/.test(tz)) throw new Error("Zona horaria inválida");
  return sql.raw(`'${tz}'`);
}
/** Fecha local (zona del gimnasio) de un timestamp, en SQL. */
const localDate = (tz: string, col: unknown) => sql<string>`to_char((${col} at time zone ${tzSql(tz)})::date, 'YYYY-MM-DD')`;

/** Entrenamientos completados (más recientes primero). */
export async function getSessionsList(tenant: Tenant, userId: string, limit = 50, offset = 0) {
  const db = await getDb();
  const tz = tenant.settings.timezone;
  return db
    .select({
      id: s.workoutSessions.id,
      title: s.workoutSessions.title,
      startedAt: s.workoutSessions.startedAt,
      date: localDate(tz, s.workoutSessions.startedAt),
      durationSec: s.workoutSessions.durationSec,
      volume: s.workoutSessions.totalVolumeKg,
      sets: sql<number>`(select count(*)::int from ${s.workoutSets} ws where ws.session_id = ${sql.raw('"workout_sessions"."id"')} and ws.completed)`,
    })
    .from(s.workoutSessions)
    .where(and(own(s.workoutSessions, tenant.id, userId), eq(s.workoutSessions.status, "completed")))
    .orderBy(desc(s.workoutSessions.startedAt))
    .limit(limit)
    .offset(offset);
}

/** Días entrenados en los últimos N días (para el calendario de constancia). */
export async function getTrainingDays(tenant: Tenant, userId: string, days: number) {
  const db = await getDb();
  const tz = tenant.settings.timezone;
  const since = new Date(Date.now() - days * 86_400_000);
  const d = localDate(tz, s.workoutSessions.startedAt);
  const rows = await db
    .select({ date: d, sessions: sql<number>`count(*)::int`, volume: sql<number>`coalesce(sum(${s.workoutSessions.totalVolumeKg}),0)::float` })
    .from(s.workoutSessions)
    .where(and(own(s.workoutSessions, tenant.id, userId), eq(s.workoutSessions.status, "completed"), gte(s.workoutSessions.startedAt, since)))
    .groupBy(d);
  return rows;
}

/** Récords personales por ejercicio: mejor 1RM estimado (Epley) y mayor peso levantado. */
export async function getPersonalRecords(tenant: Tenant, userId: string) {
  const db = await getDb();
  const tz = tenant.settings.timezone;
  const e1rm = sql<number>`max(case when ${s.workoutSets.reps} = 1 then ${s.workoutSets.weightKg} else ${s.workoutSets.weightKg} * (1 + ${s.workoutSets.reps}::float / 30) end)::float`;
  const rows = await db
    .select({
      exerciseId: s.exercises.id,
      name: s.exercises.name,
      slug: s.exercises.slug,
      primary: s.exercises.primaryMuscle,
      pattern: s.exercises.pattern,
      bestWeight: sql<number>`max(${s.workoutSets.weightKg})::float`,
      bestE1rm: e1rm,
      sets: sql<number>`count(*)::int`,
      lastDate: sql<string>`max(${localDate(tz, s.workoutSessions.startedAt)})`,
    })
    .from(s.workoutSets)
    .innerJoin(s.workoutSessions, eq(s.workoutSessions.id, s.workoutSets.sessionId))
    .innerJoin(s.exercises, eq(s.exercises.id, s.workoutSets.exerciseId))
    .where(and(eq(s.workoutSets.tenantId, tenant.id), eq(s.workoutSessions.userId, userId), eq(s.workoutSessions.status, "completed"), eq(s.workoutSets.completed, true), sql`${s.workoutSets.weightKg} > 0`, sql`${s.workoutSets.reps} > 0`))
    .groupBy(s.exercises.id, s.exercises.name, s.exercises.slug, s.exercises.primaryMuscle, s.exercises.pattern)
    .orderBy(desc(e1rm));
  return rows.map((r) => ({ ...r, bestE1rm: Math.round(r.bestE1rm * 2) / 2 }));
}

/** Evolución de un ejercicio por sesión: serie más pesada, 1RM estimado y volumen. */
export async function getExerciseProgress(tenant: Tenant, userId: string, exerciseId: string) {
  const db = await getDb();
  const tz = tenant.settings.timezone;
  const d = localDate(tz, s.workoutSessions.startedAt);
  const rows = await db
    .select({
      sessionId: s.workoutSessions.id,
      date: d,
      top: sql<number>`max(${s.workoutSets.weightKg})::float`,
      e1rm: sql<number>`max(${s.workoutSets.weightKg} * (1 + ${s.workoutSets.reps}::float / 30))::float`,
      volume: sql<number>`sum(${s.workoutSets.weightKg} * ${s.workoutSets.reps})::float`,
      reps: sql<number>`sum(${s.workoutSets.reps})::int`,
      sets: sql<number>`count(*)::int`,
    })
    .from(s.workoutSets)
    .innerJoin(s.workoutSessions, eq(s.workoutSessions.id, s.workoutSets.sessionId))
    .where(and(eq(s.workoutSets.tenantId, tenant.id), eq(s.workoutSessions.userId, userId), eq(s.workoutSets.exerciseId, exerciseId), eq(s.workoutSessions.status, "completed"), eq(s.workoutSets.completed, true)))
    .groupBy(s.workoutSessions.id, d)
    .orderBy(asc(d));
  return rows.map((r) => ({ ...r, e1rm: Math.round((r.e1rm ?? 0) * 2) / 2 }));
}

/** Volumen total por semana (kg × reps) en las últimas N semanas. */
export async function getWeeklyVolume(tenant: Tenant, userId: string, weeks: number) {
  const db = await getDb();
  const tz = tenant.settings.timezone;
  const since = new Date(Date.now() - (weeks * 7 + 7) * 86_400_000);
  const wk = sql<string>`to_char(date_trunc('week', (${s.workoutSessions.startedAt} at time zone ${tzSql(tz)}))::date, 'YYYY-MM-DD')`;
  return db
    .select({ week: wk, volume: sql<number>`coalesce(sum(${s.workoutSessions.totalVolumeKg}),0)::float`, sessions: sql<number>`count(*)::int` })
    .from(s.workoutSessions)
    .where(and(own(s.workoutSessions, tenant.id, userId), eq(s.workoutSessions.status, "completed"), gte(s.workoutSessions.startedAt, since)))
    .groupBy(wk)
    .orderBy(asc(wk));
}

/** Series por músculo en los últimos N días (principal = 1, secundario = 0,5). */
export async function getMuscleLoad(tenant: Tenant, userId: string, days: number, sessionId?: string) {
  const db = await getDb();
  const since = new Date(Date.now() - days * 86_400_000);
  const rows = await db
    .select({ primary: s.exercises.primaryMuscle, secondary: s.exercises.secondaryMuscles, sets: sql<number>`count(*)::int` })
    .from(s.workoutSets)
    .innerJoin(s.workoutSessions, eq(s.workoutSessions.id, s.workoutSets.sessionId))
    .innerJoin(s.exercises, eq(s.exercises.id, s.workoutSets.exerciseId))
    .where(
      and(
        eq(s.workoutSets.tenantId, tenant.id),
        eq(s.workoutSessions.userId, userId),
        eq(s.workoutSets.completed, true),
        sessionId ? eq(s.workoutSessions.id, sessionId) : and(eq(s.workoutSessions.status, "completed"), gte(s.workoutSessions.startedAt, since)),
      ),
    )
    .groupBy(s.exercises.primaryMuscle, s.exercises.secondaryMuscles);
  const load: Partial<Record<MuscleId, number>> = {};
  for (const r of rows) {
    if (r.primary in MUSCLES) load[r.primary as MuscleId] = (load[r.primary as MuscleId] ?? 0) + r.sets;
    for (const m of r.secondary) if (m in MUSCLES) load[m as MuscleId] = (load[m as MuscleId] ?? 0) + r.sets * 0.5;
  }
  const max = Math.max(1, ...Object.values(load).map((v) => v ?? 0));
  const normalized: Partial<Record<MuscleId, number>> = {};
  for (const [k, v] of Object.entries(load)) normalized[k as MuscleId] = (v ?? 0) / max;
  return { load, normalized };
}

export async function getInProgressSession(tenant: Tenant, userId: string) {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(s.workoutSessions)
    .where(and(own(s.workoutSessions, tenant.id, userId), eq(s.workoutSessions.status, "in_progress")))
    .orderBy(desc(s.workoutSessions.startedAt))
    .limit(1);
  return row ?? null;
}

export async function getActiveRoutine(tenant: Tenant, userId: string) {
  const db = await getDb();
  const [r] = await db
    .select()
    .from(s.routines)
    .where(and(eq(s.routines.tenantId, tenant.id), eq(s.routines.ownerUserId, userId), eq(s.routines.isActive, true)))
    .limit(1);
  if (!r) return null;
  const days = await db.select().from(s.routineDays).where(and(eq(s.routineDays.tenantId, tenant.id), eq(s.routineDays.routineId, r.id))).orderBy(asc(s.routineDays.position));
  return { routine: r, days };
}

/** Próximo día de la rutina activa: el siguiente al último que se entrenó. */
export async function nextRoutineDay(tenant: Tenant, userId: string) {
  const active = await getActiveRoutine(tenant, userId);
  if (!active || !active.days.length) return null;
  const db = await getDb();
  const [last] = await db
    .select({ dayId: s.workoutSessions.routineDayId })
    .from(s.workoutSessions)
    .where(and(own(s.workoutSessions, tenant.id, userId), eq(s.workoutSessions.status, "completed"), eq(s.workoutSessions.routineId, active.routine.id)))
    .orderBy(desc(s.workoutSessions.startedAt))
    .limit(1);
  const idx = last ? active.days.findIndex((d) => d.id === last.dayId) : -1;
  const day = active.days[(idx + 1) % active.days.length];
  const exCount = await db.select({ n: sql<number>`count(*)::int` }).from(s.routineExercises).where(eq(s.routineExercises.routineDayId, day.id));
  return { ...active, day, exerciseCount: exCount[0]?.n ?? 0 };
}

export function recentRange(tenant: Tenant, days: number) {
  const today = todayIn(tenant.settings.timezone);
  return { today, from: addDays(today, -days + 1) };
}
