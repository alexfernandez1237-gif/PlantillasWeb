"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, asc, desc, eq, inArray, max, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema as s } from "@/db";
import { requireMember } from "@/server/access";
import { notify } from "@/server/notify";
import { oneRepMax } from "@/lib/calc";
import { safe, UserError } from "@/server/errors";

async function ctx() {
  const m = await requireMember();
  if (!m.tenant.features.workoutMode) throw new UserError("El modo entrenamiento no está habilitado en este gimnasio.");
  if (!m.entitlements.routines) throw new UserError("Tu plan no incluye rutinas ni modo entrenamiento.");
  return m;
}

async function ownSession(tenantId: string, userId: string, sessionId: string) {
  const db = await getDb();
  const [row] = await db.select().from(s.workoutSessions).where(and(eq(s.workoutSessions.id, sessionId), eq(s.workoutSessions.tenantId, tenantId), eq(s.workoutSessions.userId, userId)));
  if (!row) throw new UserError("Entrenamiento no encontrado.");
  return row;
}

/** Último peso usado por el socio en cada ejercicio (para sugerir cargas). */
async function lastWeights(tenantId: string, userId: string, exerciseIds: string[]) {
  if (!exerciseIds.length) return new Map<string, number>();
  const db = await getDb();
  const rows = await db
    .select({ exerciseId: s.workoutSets.exerciseId, weight: s.workoutSets.weightKg, at: s.workoutSets.completedAt })
    .from(s.workoutSets)
    .innerJoin(s.workoutSessions, eq(s.workoutSessions.id, s.workoutSets.sessionId))
    .where(and(eq(s.workoutSets.tenantId, tenantId), eq(s.workoutSessions.userId, userId), eq(s.workoutSets.completed, true), inArray(s.workoutSets.exerciseId, exerciseIds)))
    .orderBy(desc(s.workoutSets.completedAt));
  const map = new Map<string, number>();
  for (const r of rows) if (!map.has(r.exerciseId) && r.weight != null) map.set(r.exerciseId, r.weight);
  return map;
}

export async function startWorkoutAction(formData: FormData) {
  const { user, tenant } = await ctx();
  const db = await getDb();
  const existing = await db
    .select({ id: s.workoutSessions.id })
    .from(s.workoutSessions)
    .where(and(eq(s.workoutSessions.tenantId, tenant.id), eq(s.workoutSessions.userId, user.id), eq(s.workoutSessions.status, "in_progress")));
  if (existing[0]) redirect(`/app/entrenar/${existing[0].id}`);

  const dayId = String(formData.get("dayId") ?? "");
  let title = "Entrenamiento libre";
  let routineId: string | null = null;
  let items: (typeof s.routineExercises.$inferSelect)[] = [];
  if (dayId && dayId !== "libre") {
    const [day] = await db
      .select({ day: s.routineDays, routine: s.routines })
      .from(s.routineDays)
      .innerJoin(s.routines, eq(s.routines.id, s.routineDays.routineId))
      .where(and(eq(s.routineDays.id, dayId), eq(s.routineDays.tenantId, tenant.id), eq(s.routines.ownerUserId, user.id)));
    if (!day) throw new UserError("Día de rutina no encontrado.");
    title = day.day.name;
    routineId = day.routine.id;
    items = await db.select().from(s.routineExercises).where(eq(s.routineExercises.routineDayId, day.day.id)).orderBy(asc(s.routineExercises.position));
  }
  const [session] = await db
    .insert(s.workoutSessions)
    .values({ tenantId: tenant.id, userId: user.id, routineId, routineDayId: dayId && dayId !== "libre" ? dayId : null, title, status: "in_progress", startedAt: new Date() })
    .returning();
  const last = await lastWeights(tenant.id, user.id, items.map((i) => i.exerciseId));
  const sets: (typeof s.workoutSets.$inferInsert)[] = [];
  items.forEach((it, order) => {
    for (let n = 1; n <= it.sets; n++) {
      sets.push({ tenantId: tenant.id, sessionId: session.id, exerciseId: it.exerciseId, exerciseOrder: order, setNumber: n, targetReps: it.repsMax, reps: null, weightKg: last.get(it.exerciseId) ?? it.targetWeightKg ?? null, restSeconds: it.restSeconds });
    }
  });
  if (sets.length) await db.insert(s.workoutSets).values(sets);
  redirect(`/app/entrenar/${session.id}`);
}

const setSchema = z.object({ setId: z.string().uuid(), reps: z.number().int().min(0).max(200).nullable(), weightKg: z.number().min(0).max(1000).nullable(), completed: z.boolean() });

export async function logSetAction(input: z.infer<typeof setSchema>) {
  return safe(async () => {
  const { user, tenant } = await ctx();
  const data = setSchema.parse(input);
  const db = await getDb();
  const [row] = await db
    .select({ set: s.workoutSets, session: s.workoutSessions })
    .from(s.workoutSets)
    .innerJoin(s.workoutSessions, eq(s.workoutSessions.id, s.workoutSets.sessionId))
    .where(and(eq(s.workoutSets.id, data.setId), eq(s.workoutSets.tenantId, tenant.id), eq(s.workoutSessions.userId, user.id)));
  if (!row) throw new UserError("Serie no encontrada.");
  if (row.session.status !== "in_progress") throw new UserError("El entrenamiento ya terminó.");
  await db
    .update(s.workoutSets)
    .set({ reps: data.reps, weightKg: data.weightKg, completed: data.completed, completedAt: data.completed ? new Date() : null })
    .where(eq(s.workoutSets.id, data.setId));
  return true;
  });
}

export async function addSetAction(input: { sessionId: string; exerciseId: string }) {
  return safe(async () => {
  const { user, tenant } = await ctx();
  const session = await ownSession(tenant.id, user.id, input.sessionId);
  if (session.status !== "in_progress") throw new UserError("El entrenamiento ya terminó.");
  const db = await getDb();
  const prev = await db
    .select()
    .from(s.workoutSets)
    .where(and(eq(s.workoutSets.sessionId, session.id), eq(s.workoutSets.exerciseId, input.exerciseId)))
    .orderBy(desc(s.workoutSets.setNumber))
    .limit(1);
  let order = prev[0]?.exerciseOrder;
  if (order == null) {
    const [m] = await db.select({ m: max(s.workoutSets.exerciseOrder) }).from(s.workoutSets).where(eq(s.workoutSets.sessionId, session.id));
    order = (m?.m ?? -1) + 1;
  }
  const [row] = await db
    .insert(s.workoutSets)
    .values({ tenantId: tenant.id, sessionId: session.id, exerciseId: input.exerciseId, exerciseOrder: order, setNumber: (prev[0]?.setNumber ?? 0) + 1, targetReps: prev[0]?.targetReps ?? 10, weightKg: prev[0]?.weightKg ?? null, restSeconds: prev[0]?.restSeconds ?? 90 })
    .returning();
  return row;
  });
}

export async function removeSetAction(input: { setId: string }) {
  return safe(async () => {
  const { user, tenant } = await ctx();
  const db = await getDb();
  const [row] = await db
    .select({ id: s.workoutSets.id, status: s.workoutSessions.status })
    .from(s.workoutSets)
    .innerJoin(s.workoutSessions, eq(s.workoutSessions.id, s.workoutSets.sessionId))
    .where(and(eq(s.workoutSets.id, input.setId), eq(s.workoutSets.tenantId, tenant.id), eq(s.workoutSessions.userId, user.id)));
  if (!row || row.status !== "in_progress") throw new UserError("No se puede borrar esta serie.");
  await db.delete(s.workoutSets).where(eq(s.workoutSets.id, input.setId));
  return true;
  });
}

export async function finishWorkoutAction(input: { sessionId: string; notes?: string }) {
  return safe(async () => {
  const { user, tenant } = await ctx();
  const session = await ownSession(tenant.id, user.id, input.sessionId);
  if (session.status !== "in_progress") redirect(`/app/entrenar/${session.id}/resumen`);
  const db = await getDb();
  const sets = await db.select().from(s.workoutSets).where(eq(s.workoutSets.sessionId, session.id));
  const done = sets.filter((x) => x.completed);
  if (!done.length) throw new UserError("Completá al menos una serie antes de terminar, o descartá el entrenamiento.");

  // Récords: compara contra el mejor 1RM estimado anterior de cada ejercicio.
  const exIds = [...new Set(done.map((x) => x.exerciseId))];
  const prevBest = await db
    .select({ exerciseId: s.workoutSets.exerciseId, best: sql<number>`max(${s.workoutSets.weightKg} * (1 + ${s.workoutSets.reps}::float / 30))::float` })
    .from(s.workoutSets)
    .innerJoin(s.workoutSessions, eq(s.workoutSessions.id, s.workoutSets.sessionId))
    .where(and(eq(s.workoutSets.tenantId, tenant.id), eq(s.workoutSessions.userId, user.id), eq(s.workoutSessions.status, "completed"), eq(s.workoutSets.completed, true), inArray(s.workoutSets.exerciseId, exIds)))
    .groupBy(s.workoutSets.exerciseId);
  const prevMap = new Map(prevBest.map((p) => [p.exerciseId, p.best ?? 0]));

  const volume = done.reduce((a, x) => a + (x.weightKg ?? 0) * (x.reps ?? 0), 0);
  const finishedAt = new Date();
  const durationSec = Math.max(60, Math.round((finishedAt.getTime() - session.startedAt.getTime()) / 1000));
  await db.delete(s.workoutSets).where(and(eq(s.workoutSets.sessionId, session.id), eq(s.workoutSets.completed, false)));
  await db.update(s.workoutSessions).set({ status: "completed", finishedAt, durationSec: Math.min(durationSec, 6 * 3600), totalVolumeKg: Math.round(volume), notes: input.notes?.slice(0, 500) || null }).where(eq(s.workoutSessions.id, session.id));

  const exercises = await db.select({ id: s.exercises.id, name: s.exercises.name }).from(s.exercises).where(inArray(s.exercises.id, exIds));
  for (const ex of exercises) {
    const best = Math.max(...done.filter((x) => x.exerciseId === ex.id && x.weightKg && x.reps).map((x) => oneRepMax(x.weightKg!, x.reps!)), 0);
    const prev = prevMap.get(ex.id) ?? 0;
    if (prev > 0 && best > prev + 0.01) {
      await notify({ tenant, userId: user.id, type: "pr", title: `Nuevo récord en ${ex.name}`, body: `1RM estimado: ${best.toLocaleString("es-AR", { maximumFractionDigits: 1 })} kg (antes ${prev.toLocaleString("es-AR", { maximumFractionDigits: 1 })} kg).`, link: `/app/progreso?ejercicio=${ex.id}`, dedupeKey: `pr:${session.id}:${ex.id}`, email: false });
    }
  }
  revalidatePath("/app");
  redirect(`/app/entrenar/${session.id}/resumen`);
  });
}

export async function discardWorkoutAction(input: { sessionId: string }) {
  const { user, tenant } = await ctx();
  const session = await ownSession(tenant.id, user.id, input.sessionId);
  const db = await getDb();
  if (session.status === "in_progress") await db.delete(s.workoutSessions).where(eq(s.workoutSessions.id, session.id));
  redirect("/app/entrenar");
}

export async function addExerciseToSessionAction(input: { sessionId: string; exerciseId: string }) {
  return safe(async () => {
  const { user, tenant } = await ctx();
  const session = await ownSession(tenant.id, user.id, input.sessionId);
  if (session.status !== "in_progress") throw new UserError("El entrenamiento ya terminó.");
  const db = await getDb();
  const [ex] = await db.select().from(s.exercises).where(and(eq(s.exercises.id, input.exerciseId), eq(s.exercises.tenantId, tenant.id)));
  if (!ex || (ex.ownerUserId && ex.ownerUserId !== user.id)) throw new UserError("Ejercicio no encontrado.");
  const [m] = await db.select({ m: max(s.workoutSets.exerciseOrder) }).from(s.workoutSets).where(eq(s.workoutSets.sessionId, session.id));
  const order = (m?.m ?? -1) + 1;
  const last = await lastWeights(tenant.id, user.id, [ex.id]);
  const rows = await db
    .insert(s.workoutSets)
    .values([1, 2, 3].map((n) => ({ tenantId: tenant.id, sessionId: session.id, exerciseId: ex.id, exerciseOrder: order, setNumber: n, targetReps: 10, weightKg: last.get(ex.id) ?? null, restSeconds: 90 })))
    .returning();
  return { exercise: ex, sets: rows };
  });
}

export async function deleteWorkoutAction(fd: FormData) {
  const { user, tenant } = await requireMember();
  const id = z.string().uuid().parse(fd.get("id"));
  const db = await getDb();
  await db.delete(s.workoutSessions).where(and(eq(s.workoutSessions.id, id), eq(s.workoutSessions.tenantId, tenant.id), eq(s.workoutSessions.userId, user.id)));
  revalidatePath("/app/progreso");
  redirect("/app/progreso");
}
