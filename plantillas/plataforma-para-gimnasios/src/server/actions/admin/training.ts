"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema as s } from "@/db";
import { adminCtx, staffCtx } from "@/server/staff";
import { safe, UserError } from "@/server/errors";
import { audit } from "@/server/audit";
import { copyRoutine } from "@/seed/member-history";
import { EQUIPMENT, GOALS, MUSCLES, PATTERN_LABELS, SPLITS } from "@/data/muscles";
import type { RoutinePayload } from "@/server/actions/routines";
import type { ActionState } from "@/components/ui/form";

async function libraryRoutine(tenantId: string, id: string) {
  const db = await getDb();
  const [r] = await db.select().from(s.routines).where(and(eq(s.routines.id, id), eq(s.routines.tenantId, tenantId), isNull(s.routines.ownerUserId)));
  if (!r) throw new UserError("Rutina no encontrada.");
  return r;
}

export async function createLibraryRoutineAction() {
  const { tenant, user } = await staffCtx();
  const db = await getDb();
  const [r] = await db.insert(s.routines).values({ tenantId: tenant.id, name: "Nueva rutina", goal: "hipertrofia", level: "intermedio", split: "custom", daysPerWeek: 3, sessionMinutes: 60, published: false }).returning();
  await db.insert(s.routineDays).values({ tenantId: tenant.id, routineId: r.id, position: 0, name: "Día 1", focus: "" });
  await audit({ tenantId: tenant.id, actorId: user.id, action: "library_routine.created", entity: "routine", entityId: r.id });
  redirect(`/admin/rutinas/${r.id}`);
}

const payload = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(600),
  goal: z.enum(Object.keys(GOALS) as [string, ...string[]]),
  level: z.enum(["principiante", "intermedio", "avanzado"]),
  split: z.enum(Object.keys(SPLITS) as [string, ...string[]]),
  sessionMinutes: z.number().int().min(15).max(180),
  days: z
    .array(z.object({ name: z.string().trim().min(1).max(60), focus: z.string().trim().max(120), items: z.array(z.object({ exerciseId: z.string().uuid(), sets: z.number().int().min(1).max(12), repsMin: z.number().int().min(1).max(100), repsMax: z.number().int().min(1).max(100), restSeconds: z.number().int().min(0).max(600), targetWeightKg: z.number().min(0).max(1000).nullable(), notes: z.string().max(200).nullable() })).max(20) }))
    .min(1)
    .max(7),
});

export async function saveLibraryRoutineAction(p: RoutinePayload): Promise<{ ok: boolean; error?: string }> {
  const r = await safe(async () => {
    const { tenant, user } = await staffCtx();
    const d = payload.parse(p);
    const routine = await libraryRoutine(tenant.id, d.id);
    const db = await getDb();
    const ids = [...new Set(d.days.flatMap((x) => x.items.map((i) => i.exerciseId)))];
    if (ids.length) {
      const ok = await db.select({ id: s.exercises.id }).from(s.exercises).where(and(eq(s.exercises.tenantId, tenant.id), isNull(s.exercises.ownerUserId), inArray(s.exercises.id, ids)));
      if (ok.length !== ids.length) throw new UserError("Usá solo ejercicios de la biblioteca del gimnasio.");
    }
    await db.transaction(async (tx) => {
      await tx.update(s.routines).set({ name: d.name, description: d.description, goal: d.goal, level: d.level, split: d.split, sessionMinutes: d.sessionMinutes, daysPerWeek: d.days.length, updatedAt: new Date() }).where(eq(s.routines.id, routine.id));
      await tx.delete(s.routineDays).where(eq(s.routineDays.routineId, routine.id));
      for (const [i, day] of d.days.entries()) {
        const [row] = await tx.insert(s.routineDays).values({ tenantId: tenant.id, routineId: routine.id, position: i, name: day.name, focus: day.focus }).returning();
        if (day.items.length) await tx.insert(s.routineExercises).values(day.items.map((it, position) => ({ tenantId: tenant.id, routineDayId: row.id, position, ...it })));
      }
    });
    await audit({ tenantId: tenant.id, actorId: user.id, action: "library_routine.updated", entity: "routine", entityId: routine.id });
    revalidatePath("/admin/rutinas");
    return true;
  });
  return r.ok ? { ok: true } : { ok: false, error: r.error };
}

export async function togglePublishAction(fd: FormData) {
  const { tenant, user } = await staffCtx();
  const r = await libraryRoutine(tenant.id, z.string().uuid().parse(fd.get("id")));
  const db = await getDb();
  await db.update(s.routines).set({ published: !r.published }).where(eq(s.routines.id, r.id));
  await audit({ tenantId: tenant.id, actorId: user.id, action: r.published ? "library_routine.unpublished" : "library_routine.published", entity: "routine", entityId: r.id });
  revalidatePath("/admin/rutinas");
}

export async function duplicateLibraryRoutineAction(fd: FormData) {
  const { tenant } = await staffCtx();
  const r = await libraryRoutine(tenant.id, z.string().uuid().parse(fd.get("id")));
  const db = await getDb();
  // Copia como rutina de biblioteca (sin dueño): se crea con un dueño temporal y se libera.
  const copy = await copyRoutine(db, { tenantId: tenant.id, routineId: r.id, ownerUserId: (await staffCtx()).user.id, name: `${r.name} (copia)` });
  await db.update(s.routines).set({ ownerUserId: null, published: false, isActive: false, sourceRoutineId: null }).where(eq(s.routines.id, copy.id));
  redirect(`/admin/rutinas/${copy.id}`);
}

export async function deleteLibraryRoutineAction(fd: FormData) {
  const { tenant, user } = await adminCtx();
  const r = await libraryRoutine(tenant.id, z.string().uuid().parse(fd.get("id")));
  const db = await getDb();
  await db.delete(s.routines).where(eq(s.routines.id, r.id));
  await audit({ tenantId: tenant.id, actorId: user.id, action: "library_routine.deleted", entity: "routine", entityId: r.id, meta: { name: r.name } });
  redirect("/admin/rutinas");
}

export async function saveExerciseAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const r = await safe(async () => {
    const { tenant, user } = await staffCtx();
    const d = z
      .object({
        id: z.union([z.string().uuid(), z.literal("")]),
        name: z.string().trim().min(3).max(80),
        primary: z.enum(Object.keys(MUSCLES) as [string, ...string[]]),
        equipment: z.enum(Object.keys(EQUIPMENT) as [string, ...string[]]),
        difficulty: z.coerce.number().int().min(1).max(3),
        mechanics: z.enum(["compound", "isolation"]),
        pattern: z.enum(Object.keys(PATTERN_LABELS) as [string, ...string[]]),
        instructions: z.string().max(1500),
        tips: z.string().trim().max(300),
      })
      .parse(Object.fromEntries(fd));
    const secondary = fd.getAll("secondary").map(String).filter((m) => m in MUSCLES && m !== d.primary);
    const values = { name: d.name, primaryMuscle: d.primary, secondaryMuscles: secondary, equipment: d.equipment, difficulty: d.difficulty, mechanics: d.mechanics, pattern: d.pattern, instructions: d.instructions.split("\n").map((x) => x.trim()).filter(Boolean), tips: d.tips || null };
    const db = await getDb();
    if (d.id) {
      const res = await db.update(s.exercises).set(values).where(and(eq(s.exercises.id, d.id), eq(s.exercises.tenantId, tenant.id), isNull(s.exercises.ownerUserId))).returning({ id: s.exercises.id });
      if (!res.length) throw new UserError("Ejercicio no encontrado.");
    } else {
      const slug = `${d.name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${Date.now().toString(36)}`;
      await db.insert(s.exercises).values({ tenantId: tenant.id, slug, ...values });
    }
    await audit({ tenantId: tenant.id, actorId: user.id, action: d.id ? "exercise.updated" : "exercise.created", entity: "exercise", entityId: d.id || null, meta: { name: d.name } });
    revalidatePath("/admin/ejercicios");
    return d.id ? "Ejercicio actualizado." : "Ejercicio creado.";
  });
  return r.ok ? { ok: true, message: r.data } : { ok: false, error: r.error };
}

export async function deleteExerciseAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const r = await safe(async () => {
    const { tenant, user } = await adminCtx();
    const id = z.string().uuid().parse(fd.get("id"));
    const db = await getDb();
    const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(s.workoutSets).where(and(eq(s.workoutSets.tenantId, tenant.id), eq(s.workoutSets.exerciseId, id)));
    const [{ m }] = await db.select({ m: sql<number>`count(*)::int` }).from(s.routineExercises).where(and(eq(s.routineExercises.tenantId, tenant.id), eq(s.routineExercises.exerciseId, id)));
    if (n || m) throw new UserError(`No se puede borrar: está en ${m} rutinas y ${n} series registradas. Editalo en lugar de borrarlo.`);
    await db.delete(s.exercises).where(and(eq(s.exercises.id, id), eq(s.exercises.tenantId, tenant.id), isNull(s.exercises.ownerUserId)));
    await audit({ tenantId: tenant.id, actorId: user.id, action: "exercise.deleted", entity: "exercise", entityId: id });
    revalidatePath("/admin/ejercicios");
    return "Ejercicio eliminado.";
  });
  return r.ok ? { ok: true, message: r.data } : { ok: false, error: r.error };
}
