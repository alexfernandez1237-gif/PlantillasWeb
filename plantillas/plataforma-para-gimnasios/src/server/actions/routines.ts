"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, asc, eq, inArray, isNull, max, or } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema as s } from "@/db";
import { requireMember } from "@/server/access";
import { copyRoutine } from "@/seed/member-history";
import { generateRoutine, type GeneratorInput } from "@/lib/routine-generator";
import type { ActionState } from "@/components/ui/form";
import { EQUIPMENT, GOALS, LEVELS, MUSCLES, PATTERN_LABELS, SPLITS } from "@/data/muscles";

async function ctx() {
  const m = await requireMember();
  if (!m.tenant.features.routines) throw new Error("Las rutinas no están habilitadas en este gimnasio.");
  if (!m.entitlements.routines) throw new Error("Tu plan no incluye rutinas personalizadas.");
  return m;
}

async function ownRoutine(tenantId: string, userId: string, id: string) {
  const db = await getDb();
  const [r] = await db.select().from(s.routines).where(and(eq(s.routines.id, id), eq(s.routines.tenantId, tenantId), eq(s.routines.ownerUserId, userId)));
  if (!r) throw new Error("Rutina no encontrada.");
  return r;
}

export async function addFromLibraryAction(fd: FormData) {
  const { user, tenant } = await ctx();
  const id = z.string().uuid().parse(fd.get("routineId"));
  const db = await getDb();
  const [src] = await db.select().from(s.routines).where(and(eq(s.routines.id, id), eq(s.routines.tenantId, tenant.id), isNull(s.routines.ownerUserId), eq(s.routines.published, true)));
  if (!src) throw new Error("Rutina no disponible.");
  const hasActive = await db.select({ id: s.routines.id }).from(s.routines).where(and(eq(s.routines.tenantId, tenant.id), eq(s.routines.ownerUserId, user.id), eq(s.routines.isActive, true)));
  const copy = await copyRoutine(db, { tenantId: tenant.id, routineId: src.id, ownerUserId: user.id, active: hasActive.length === 0 });
  revalidatePath("/app/rutinas");
  redirect(`/app/rutinas/${copy.id}?agregada=1`);
}

export async function activateRoutineAction(fd: FormData) {
  const { user, tenant } = await ctx();
  const r = await ownRoutine(tenant.id, user.id, z.string().uuid().parse(fd.get("id")));
  const db = await getDb();
  await db.update(s.routines).set({ isActive: false }).where(and(eq(s.routines.tenantId, tenant.id), eq(s.routines.ownerUserId, user.id)));
  await db.update(s.routines).set({ isActive: true }).where(eq(s.routines.id, r.id));
  revalidatePath("/app/rutinas");
  revalidatePath("/app");
}

export async function duplicateRoutineAction(fd: FormData) {
  const { user, tenant } = await ctx();
  const r = await ownRoutine(tenant.id, user.id, z.string().uuid().parse(fd.get("id")));
  const db = await getDb();
  const copy = await copyRoutine(db, { tenantId: tenant.id, routineId: r.id, ownerUserId: user.id, name: `${r.name} (copia)`.slice(0, 80) });
  redirect(`/app/rutinas/${copy.id}`);
}

export async function deleteRoutineAction(fd: FormData) {
  const { user, tenant } = await ctx();
  const r = await ownRoutine(tenant.id, user.id, z.string().uuid().parse(fd.get("id")));
  const db = await getDb();
  await db.delete(s.routines).where(eq(s.routines.id, r.id));
  redirect("/app/rutinas");
}

export async function createBlankRoutineAction() {
  const { user, tenant } = await ctx();
  const db = await getDb();
  const [r] = await db
    .insert(s.routines)
    .values({ tenantId: tenant.id, ownerUserId: user.id, name: "Mi rutina", description: "", goal: user.goal ?? "hipertrofia", level: "intermedio", split: "custom", daysPerWeek: 3, sessionMinutes: 60 })
    .returning();
  await db.insert(s.routineDays).values({ tenantId: tenant.id, routineId: r.id, position: 0, name: "Día 1", focus: "" });
  redirect(`/app/rutinas/${r.id}?editar=1`);
}

const genSchema = z.object({
  name: z.string().trim().min(2).max(80),
  goal: z.enum(Object.keys(GOALS) as [string, ...string[]]),
  level: z.enum(Object.keys(LEVELS) as [string, ...string[]]),
  daysPerWeek: z.coerce.number().int().min(1).max(7),
  sessionMinutes: z.coerce.number().int().min(20).max(150),
  split: z.enum(Object.keys(SPLITS) as [string, ...string[]]),
  focus: z.array(z.string()).default([]),
  equipment: z.array(z.string()).min(1, "Elegí al menos un tipo de equipamiento."),
  prefer: z.array(z.string()).default([]),
  avoid: z.array(z.string()).default([]),
});

export async function generateRoutineAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const { user, tenant } = await ctx();
  const parsed = genSchema.safeParse({
    name: fd.get("name"),
    goal: fd.get("goal"),
    level: fd.get("level"),
    daysPerWeek: fd.get("daysPerWeek"),
    sessionMinutes: fd.get("sessionMinutes"),
    split: fd.get("split"),
    focus: fd.getAll("focus").map(String).filter((m) => m in MUSCLES),
    equipment: fd.getAll("equipment").map(String).filter((e) => e in EQUIPMENT),
    prefer: fd.getAll("prefer").map(String),
    avoid: fd.getAll("avoid").map(String),
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Revisá los datos." };
  const db = await getDb();
  const library = await db
    .select()
    .from(s.exercises)
    .where(and(eq(s.exercises.tenantId, tenant.id), or(isNull(s.exercises.ownerUserId), eq(s.exercises.ownerUserId, user.id))));
  const plan = generateRoutine(library, parsed.data as GeneratorInput);
  if (!plan.days.some((d) => d.items.length)) return { ok: false, error: "No encontramos ejercicios con ese equipamiento. Sumá más opciones." };
  const [r] = await db
    .insert(s.routines)
    .values({ tenantId: tenant.id, ownerUserId: user.id, name: parsed.data.name, description: plan.description, goal: parsed.data.goal, level: parsed.data.level as "principiante", split: parsed.data.split, daysPerWeek: parsed.data.daysPerWeek, sessionMinutes: parsed.data.sessionMinutes, recommendations: plan.recommendations })
    .returning();
  for (const [i, d] of plan.days.entries()) {
    const [day] = await db.insert(s.routineDays).values({ tenantId: tenant.id, routineId: r.id, position: i, name: d.name, focus: d.focus }).returning();
    if (d.items.length) await db.insert(s.routineExercises).values(d.items.map((it, position) => ({ tenantId: tenant.id, routineDayId: day.id, position, ...it })));
  }
  redirect(`/app/rutinas/${r.id}?generada=1`);
}

// ── Editor ──────────────────────────────────────────────────────────────────
const saveSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(2, "La rutina necesita un nombre.").max(80),
  description: z.string().trim().max(600),
  goal: z.enum(Object.keys(GOALS) as [string, ...string[]]),
  level: z.enum(["principiante", "intermedio", "avanzado"]),
  split: z.enum(Object.keys(SPLITS) as [string, ...string[]]),
  sessionMinutes: z.number().int().min(15).max(180),
  days: z
    .array(
      z.object({
        name: z.string().trim().min(1, "Cada día necesita un nombre.").max(60),
        focus: z.string().trim().max(120),
        items: z
          .array(
            z.object({
              exerciseId: z.string().uuid(),
              sets: z.number().int().min(1).max(12),
              repsMin: z.number().int().min(1).max(100),
              repsMax: z.number().int().min(1).max(100),
              restSeconds: z.number().int().min(0).max(600),
              targetWeightKg: z.number().min(0).max(1000).nullable(),
              notes: z.string().trim().max(200).nullable(),
            }),
          )
          .max(20, "Máximo 20 ejercicios por día."),
      }),
    )
    .min(1, "La rutina necesita al menos un día.")
    .max(7, "Máximo 7 días."),
});
export type RoutinePayload = z.infer<typeof saveSchema>;

export async function saveRoutineAction(payload: RoutinePayload): Promise<{ ok: boolean; error?: string }> {
  const { user, tenant } = await ctx();
  const parsed = saveSchema.safeParse(payload);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Revisá los datos." };
  const p = parsed.data;
  for (const d of p.days) for (const it of d.items) if (it.repsMax < it.repsMin) return { ok: false, error: "Las repeticiones máximas no pueden ser menores que las mínimas." };
  const r = await ownRoutine(tenant.id, user.id, p.id);
  const db = await getDb();
  const exIds = [...new Set(p.days.flatMap((d) => d.items.map((i) => i.exerciseId)))];
  if (exIds.length) {
    const ok = await db
      .select({ id: s.exercises.id })
      .from(s.exercises)
      .where(and(eq(s.exercises.tenantId, tenant.id), inArray(s.exercises.id, exIds), or(isNull(s.exercises.ownerUserId), eq(s.exercises.ownerUserId, user.id))));
    if (ok.length !== exIds.length) return { ok: false, error: "Hay ejercicios que no están disponibles." };
  }
  await db.transaction(async (tx) => {
    await tx.update(s.routines).set({ name: p.name, description: p.description, goal: p.goal, level: p.level, split: p.split, sessionMinutes: p.sessionMinutes, daysPerWeek: p.days.length, updatedAt: new Date() }).where(eq(s.routines.id, r.id));
    await tx.delete(s.routineDays).where(eq(s.routineDays.routineId, r.id));
    for (const [i, d] of p.days.entries()) {
      const [day] = await tx.insert(s.routineDays).values({ tenantId: tenant.id, routineId: r.id, position: i, name: d.name, focus: d.focus }).returning();
      if (d.items.length) await tx.insert(s.routineExercises).values(d.items.map((it, position) => ({ tenantId: tenant.id, routineDayId: day.id, position, ...it })));
    }
  });
  revalidatePath(`/app/rutinas/${r.id}`);
  revalidatePath("/app/rutinas");
  return { ok: true };
}

export async function addExerciseToRoutineDayAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const { user, tenant } = await ctx();
  const dayId = z.string().uuid().safeParse(fd.get("dayId"));
  const exerciseId = z.string().uuid().safeParse(fd.get("exerciseId"));
  if (!dayId.success || !exerciseId.success) return { ok: false, error: "Elegí un día de una de tus rutinas." };
  const db = await getDb();
  const [day] = await db
    .select({ day: s.routineDays })
    .from(s.routineDays)
    .innerJoin(s.routines, eq(s.routines.id, s.routineDays.routineId))
    .where(and(eq(s.routineDays.id, dayId.data), eq(s.routines.tenantId, tenant.id), eq(s.routines.ownerUserId, user.id)));
  if (!day) return { ok: false, error: "Día no encontrado." };
  const [m] = await db.select({ m: max(s.routineExercises.position) }).from(s.routineExercises).where(eq(s.routineExercises.routineDayId, day.day.id));
  await db.insert(s.routineExercises).values({ tenantId: tenant.id, routineDayId: day.day.id, exerciseId: exerciseId.data, position: (m?.m ?? -1) + 1, sets: 3, repsMin: 8, repsMax: 12, restSeconds: 90 });
  return { ok: true, message: `Agregado a ${day.day.name}.` };
}

// ── Ejercicios propios ──────────────────────────────────────────────────────
export async function createCustomExerciseAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const { user, tenant } = await ctx();
  const parsed = z
    .object({
      name: z.string().trim().min(3, "Poné un nombre.").max(80),
      primary: z.enum(Object.keys(MUSCLES) as [string, ...string[]], { message: "Elegí el músculo principal." }),
      secondary: z.array(z.enum(Object.keys(MUSCLES) as [string, ...string[]])).max(6),
      equipment: z.enum(Object.keys(EQUIPMENT) as [string, ...string[]]),
      difficulty: z.coerce.number().int().min(1).max(3),
      mechanics: z.enum(["compound", "isolation"]),
      pattern: z.enum(Object.keys(PATTERN_LABELS) as [string, ...string[]]),
      instructions: z.string().trim().max(1500),
    })
    .safeParse({ ...Object.fromEntries(fd), secondary: fd.getAll("secondary").map(String) });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Revisá los datos." };
  const d = parsed.data;
  const db = await getDb();
  const slug = `${d.name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${Date.now().toString(36)}`;
  const [e] = await db
    .insert(s.exercises)
    .values({ tenantId: tenant.id, ownerUserId: user.id, slug, name: d.name, primaryMuscle: d.primary, secondaryMuscles: d.secondary.filter((m) => m !== d.primary), equipment: d.equipment, difficulty: d.difficulty, mechanics: d.mechanics, pattern: d.pattern, instructions: d.instructions.split("\n").map((l) => l.trim()).filter(Boolean) })
    .returning();
  redirect(`/app/ejercicios/${e.id}`);
}

export async function deleteCustomExerciseAction(fd: FormData) {
  const { user, tenant } = await ctx();
  const id = z.string().uuid().parse(fd.get("id"));
  const db = await getDb();
  await db.delete(s.exercises).where(and(eq(s.exercises.id, id), eq(s.exercises.tenantId, tenant.id), eq(s.exercises.ownerUserId, user.id)));
  redirect("/app/ejercicios");
}
