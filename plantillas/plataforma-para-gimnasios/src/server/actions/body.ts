"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema as s } from "@/db";
import { requireMember } from "@/server/access";
import type { ActionState } from "@/components/ui/form";
import { ageFrom, todayIn } from "@/lib/dates";
import { bmi, navyBodyFat } from "@/lib/calc";
import { notify } from "@/server/notify";

const dateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida.");
const optNum = (min: number, max: number) =>
  z.preprocess((v) => (v === "" || v == null ? null : Number(String(v).replace(",", "."))), z.number().min(min, `Mínimo ${min}.`).max(max, `Máximo ${max}.`).nullable());
const reqNum = (min: number, max: number, msg: string) => z.preprocess((v) => (v === "" || v == null ? undefined : Number(String(v).replace(",", "."))), z.number({ message: msg }).min(min, `Mínimo ${min}.`).max(max, `Máximo ${max}.`));

async function ctx() {
  const m = await requireMember();
  if (!m.tenant.features.bodyComposition) throw new Error("Función no habilitada.");
  return m;
}
const err = (e: z.ZodError): ActionState => ({ ok: false, error: e.issues[0]?.message ?? "Revisá los datos." });
const future = (date: string, tz: string) => date > todayIn(tz);

export async function saveWeightAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const { user, tenant } = await ctx();
  const parsed = z.object({ date: dateStr, weightKg: reqNum(20, 400, "Ingresá tu peso."), note: z.string().trim().max(200).optional() }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return err(parsed.error);
  if (future(parsed.data.date, tenant.settings.timezone)) return { ok: false, error: "La fecha no puede ser futura." };
  const db = await getDb();
  await db
    .insert(s.weightEntries)
    .values({ tenantId: tenant.id, userId: user.id, date: parsed.data.date, weightKg: Math.round(parsed.data.weightKg * 10) / 10, note: parsed.data.note || null })
    .onConflictDoUpdate({ target: [s.weightEntries.userId, s.weightEntries.date], set: { weightKg: Math.round(parsed.data.weightKg * 10) / 10, note: parsed.data.note || null } });
  await checkGoals(user.id, tenant);
  revalidatePath("/app/peso");
  return { ok: true, message: "Peso guardado." };
}

export async function deleteWeightAction(fd: FormData) {
  const { user, tenant } = await ctx();
  const id = z.string().uuid().parse(fd.get("id"));
  const db = await getDb();
  await db.delete(s.weightEntries).where(and(eq(s.weightEntries.id, id), eq(s.weightEntries.tenantId, tenant.id), eq(s.weightEntries.userId, user.id)));
  revalidatePath("/app/peso");
}

export async function setGoalWeightAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const { user, tenant } = await ctx();
  const parsed = z.object({ goalWeightKg: optNum(30, 300) }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return err(parsed.error);
  const db = await getDb();
  await db.update(s.users).set({ goalWeightKg: parsed.data.goalWeightKg }).where(and(eq(s.users.id, user.id), eq(s.users.tenantId, tenant.id)));
  revalidatePath("/app/peso");
  return { ok: true, message: parsed.data.goalWeightKg ? "Peso objetivo guardado." : "Peso objetivo eliminado." };
}

const MEAS = ["waistCm", "chestCm", "armCm", "hipCm", "thighCm", "abdomenCm", "neckCm"] as const;

export async function saveMeasurementAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const { user, tenant } = await ctx();
  const shape = Object.fromEntries(MEAS.map((k) => [k, optNum(10, 250)])) as Record<(typeof MEAS)[number], ReturnType<typeof optNum>>;
  const parsed = z.object({ date: dateStr, ...shape }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return err(parsed.error);
  if (future(parsed.data.date, tenant.settings.timezone)) return { ok: false, error: "La fecha no puede ser futura." };
  const values = Object.fromEntries(MEAS.map((k) => [k, parsed.data[k] as number | null]));
  if (Object.values(values).every((v) => v == null)) return { ok: false, error: "Cargá al menos una medida." };
  const db = await getDb();
  await db
    .insert(s.measurements)
    .values({ tenantId: tenant.id, userId: user.id, date: parsed.data.date, ...values })
    .onConflictDoUpdate({ target: [s.measurements.userId, s.measurements.date], set: values });
  await checkGoals(user.id, tenant);
  revalidatePath("/app/peso");
  return { ok: true, message: "Medidas guardadas." };
}

export async function deleteMeasurementAction(fd: FormData) {
  const { user, tenant } = await ctx();
  const id = z.string().uuid().parse(fd.get("id"));
  const db = await getDb();
  await db.delete(s.measurements).where(and(eq(s.measurements.id, id), eq(s.measurements.tenantId, tenant.id), eq(s.measurements.userId, user.id)));
  revalidatePath("/app/peso");
}

const METRIC_COL = { weight: null, waist: "waistCm", chest: "chestCm", arm: "armCm", hip: "hipCm", thigh: "thighCm", abdomen: "abdomenCm" } as const;

async function latestMetric(tenantId: string, userId: string, metric: keyof typeof METRIC_COL): Promise<number | null> {
  const db = await getDb();
  if (metric === "weight") {
    const rows = await db.select().from(s.weightEntries).where(and(eq(s.weightEntries.tenantId, tenantId), eq(s.weightEntries.userId, userId)));
    return rows.sort((a, b) => b.date.localeCompare(a.date))[0]?.weightKg ?? null;
  }
  const col = METRIC_COL[metric]!;
  const rows = await db.select().from(s.measurements).where(and(eq(s.measurements.tenantId, tenantId), eq(s.measurements.userId, userId)));
  return rows.filter((r) => r[col] != null).sort((a, b) => b.date.localeCompare(a.date))[0]?.[col] ?? null;
}

export async function createGoalAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const { user, tenant } = await ctx();
  const parsed = z
    .object({
      title: z.string().trim().min(3, "Poné un nombre a tu objetivo.").max(80),
      metric: z.enum(["weight", "waist", "chest", "arm", "hip", "thigh", "abdomen"]),
      targetValue: reqNum(10, 400, "Ingresá el valor objetivo."),
      targetDate: z.union([dateStr, z.literal("")]).optional(),
    })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return err(parsed.error);
  const start = await latestMetric(tenant.id, user.id, parsed.data.metric);
  if (start == null) return { ok: false, error: "Primero registrá un valor actual de esa medida." };
  if (start === parsed.data.targetValue) return { ok: false, error: "El objetivo tiene que ser distinto del valor actual." };
  const kind = parsed.data.metric === "weight" ? (parsed.data.targetValue < start ? "lose_weight" : "gain_weight") : "measurement";
  const db = await getDb();
  await db.insert(s.goals).values({ tenantId: tenant.id, userId: user.id, kind, title: parsed.data.title, metric: parsed.data.metric, startValue: start, targetValue: parsed.data.targetValue, targetDate: parsed.data.targetDate || null });
  revalidatePath("/app/peso");
  return { ok: true, message: "Objetivo creado." };
}

export async function updateGoalAction(fd: FormData) {
  const { user, tenant } = await ctx();
  const id = z.string().uuid().parse(fd.get("id"));
  const status = z.enum(["active", "achieved", "abandoned", "delete"]).parse(fd.get("status"));
  const db = await getDb();
  const where = and(eq(s.goals.id, id), eq(s.goals.tenantId, tenant.id), eq(s.goals.userId, user.id));
  if (status === "delete") await db.delete(s.goals).where(where);
  else await db.update(s.goals).set({ status, achievedAt: status === "achieved" ? new Date() : null }).where(where);
  revalidatePath("/app/peso");
}

/** Marca como cumplidos los objetivos alcanzados y avisa al socio. */
async function checkGoals(userId: string, tenant: Awaited<ReturnType<typeof ctx>>["tenant"]) {
  const db = await getDb();
  const goals = await db.select().from(s.goals).where(and(eq(s.goals.tenantId, tenant.id), eq(s.goals.userId, userId), eq(s.goals.status, "active")));
  for (const g of goals) {
    const cur = await latestMetric(tenant.id, userId, g.metric);
    if (cur == null) continue;
    const down = g.targetValue < g.startValue;
    if ((down && cur <= g.targetValue) || (!down && cur >= g.targetValue)) {
      await db.update(s.goals).set({ status: "achieved", achievedAt: new Date() }).where(eq(s.goals.id, g.id));
      await notify({ tenant, userId, type: "goal", title: "¡Objetivo cumplido!", body: `${g.title}. Seguí así.`, link: "/app/peso?tab=objetivos", dedupeKey: `goal:${g.id}`, email: false });
    }
  }
}

// ── Composición corporal ────────────────────────────────────────────────────
export async function saveAssessmentAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const { user, tenant } = await ctx();
  const parsed = z
    .object({
      sex: z.enum(["male", "female"], { message: "Elegí el sexo biológico para la fórmula." }),
      birthDate: dateStr,
      heightCm: reqNum(120, 230, "Ingresá tu altura."),
      weightKg: reqNum(30, 300, "Ingresá tu peso."),
      waistCm: optNum(40, 200),
      neckCm: optNum(20, 70),
      hipCm: optNum(50, 200),
    })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return err(parsed.error);
  const d = parsed.data;
  const today = todayIn(tenant.settings.timezone);
  const age = ageFrom(d.birthDate, today);
  if (age < 14 || age > 100) return { ok: false, error: "Revisá la fecha de nacimiento." };
  const fat = navyBodyFat({ sex: d.sex, heightCm: d.heightCm, waistCm: d.waistCm, neckCm: d.neckCm, hipCm: d.hipCm });
  const db = await getDb();
  await db.insert(s.bodyAssessments).values({ tenantId: tenant.id, userId: user.id, date: today, age, sex: d.sex, heightCm: d.heightCm, weightKg: d.weightKg, waistCm: d.waistCm, neckCm: d.neckCm, hipCm: d.hipCm, bmi: Math.round(bmi(d.weightKg, d.heightCm) * 10) / 10, bodyFatPct: fat == null ? null : Math.round(fat * 10) / 10 });
  // Actualiza el perfil y registra el peso del día.
  await db.update(s.users).set({ sex: d.sex, birthDate: d.birthDate, heightCm: d.heightCm }).where(and(eq(s.users.id, user.id), eq(s.users.tenantId, tenant.id)));
  await db
    .insert(s.weightEntries)
    .values({ tenantId: tenant.id, userId: user.id, date: today, weightKg: d.weightKg })
    .onConflictDoUpdate({ target: [s.weightEntries.userId, s.weightEntries.date], set: { weightKg: d.weightKg } });
  revalidatePath("/app/composicion");
  return { ok: true, message: "Evaluación guardada en tu historial." };
}
