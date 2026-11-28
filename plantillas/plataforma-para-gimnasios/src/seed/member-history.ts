/**
 * Genera el historial completo de un socio de demostración: peso, medidas, evaluaciones,
 * rutina activa, entrenamientos con cargas progresivas, reservas, turnos, notificaciones,
 * membresía y fotos de progreso de ejemplo (siluetas generadas, no personas reales).
 *
 * Se usa en el seed y cada vez que alguien entra a la demo como socio (cada visitante
 * recibe su propia copia, así nadie pisa los datos de otro).
 */
import { and, eq, gte, inArray, isNull } from "drizzle-orm";
import sharp from "sharp";
import * as s from "../db/schema";
import type { Db } from "../db/types";
import { addDays, todayIn, weekdayOf, zonedToUtc } from "../lib/dates";
import { bmi, navyBodyFat } from "../lib/calc";
import { storage } from "../lib/storage";

/** Pseudoaleatorio con semilla (resultados reproducibles). */
export function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const BASE_WEIGHTS: Record<string, number> = {
  "press-banca-barra": 35, "remo-barra": 35, "press-hombros-mancuernas": 10, "jalon-pecho": 35, "curl-barra": 15,
  "extension-triceps-polea": 15, sentadilla: 50, "peso-muerto-rumano": 45, prensa: 100, "camilla-isquios": 25,
  "gemelos-pie": 40, "press-inclinado-mancuernas": 12, "remo-sentado-polea": 35, "elevaciones-laterales": 5,
  dominadas: 0, "curl-martillo": 8, "press-frances": 15, "hip-thrust": 60, "sentadilla-bulgara": 10,
  "sillon-cuadriceps": 30, "elevacion-piernas": 0,
};

/** Copia una rutina (de la biblioteca o de otro socio) al perfil de un socio. */
export async function copyRoutine(db: Db, opts: { tenantId: string; routineId: string; ownerUserId: string; name?: string; active?: boolean; assignedById?: string | null }) {
  const [src] = await db.select().from(s.routines).where(and(eq(s.routines.id, opts.routineId), eq(s.routines.tenantId, opts.tenantId)));
  if (!src) throw new Error("Rutina no encontrada");
  if (opts.active) {
    await db.update(s.routines).set({ isActive: false }).where(and(eq(s.routines.tenantId, opts.tenantId), eq(s.routines.ownerUserId, opts.ownerUserId)));
  }
  const [copy] = await db
    .insert(s.routines)
    .values({
      tenantId: opts.tenantId,
      ownerUserId: opts.ownerUserId,
      name: opts.name ?? src.name,
      description: src.description,
      goal: src.goal,
      level: src.level,
      split: src.split,
      daysPerWeek: src.daysPerWeek,
      sessionMinutes: src.sessionMinutes,
      recommendations: src.recommendations,
      published: false,
      isActive: !!opts.active,
      sourceRoutineId: src.id,
      assignedById: opts.assignedById ?? null,
    })
    .returning();
  const days = await db.select().from(s.routineDays).where(eq(s.routineDays.routineId, src.id)).orderBy(s.routineDays.position);
  for (const d of days) {
    const [nd] = await db.insert(s.routineDays).values({ tenantId: opts.tenantId, routineId: copy.id, position: d.position, name: d.name, focus: d.focus }).returning();
    const items = await db.select().from(s.routineExercises).where(eq(s.routineExercises.routineDayId, d.id));
    if (items.length) {
      await db.insert(s.routineExercises).values(
        items.map((i) => ({
          tenantId: opts.tenantId,
          routineDayId: nd.id,
          exerciseId: i.exerciseId,
          position: i.position,
          sets: i.sets,
          repsMin: i.repsMin,
          repsMax: i.repsMax,
          restSeconds: i.restSeconds,
          targetWeightKg: i.targetWeightKg,
          notes: i.notes,
        })),
      );
    }
  }
  return copy;
}

/** Foto de progreso de ejemplo: silueta abstracta (no es una persona real). */
async function placeholderPhoto(opts: { pose: "front" | "side" | "back"; date: string; waist: number; accent: string }): Promise<Buffer> {
  const w = 600;
  const h = 800;
  const waist = opts.waist; // 0..1 (más bajo = cintura más chica)
  const torsoW = 120 + waist * 50;
  const sideScale = opts.pose === "side" ? 0.55 : 1;
  const tw = torsoW * sideScale;
  const shoulder = (opts.pose === "side" ? 95 : 170) / 2;
  const cx = w / 2;
  const body = `
    <ellipse cx="${cx}" cy="165" rx="${42 * (opts.pose === "side" ? 0.9 : 1)}" ry="52"/>
    <rect x="${cx - 16}" y="205" width="32" height="40" rx="10"/>
    <path d="M ${cx - shoulder} 255 Q ${cx} 235 ${cx + shoulder} 255 L ${cx + tw / 2 + 6} 420 Q ${cx + tw / 2} 470 ${cx + tw / 2 + 10} 520 L ${cx - tw / 2 - 10} 520 Q ${cx - tw / 2} 470 ${cx - tw / 2 - 6} 420 Z"/>
    ${opts.pose === "side" ? `<path d="M ${cx - 10} 265 L ${cx + 14} 265 L ${cx + 22} 470 L ${cx + 4} 470 Z"/>` : `<path d="M ${cx - shoulder} 258 L ${cx - shoulder - 26} 270 L ${cx - shoulder - 40} 470 L ${cx - shoulder - 18} 472 L ${cx - shoulder + 2} 300 Z"/><path d="M ${cx + shoulder} 258 L ${cx + shoulder + 26} 270 L ${cx + shoulder + 40} 470 L ${cx + shoulder + 18} 472 L ${cx + shoulder - 2} 300 Z"/>`}
    <path d="M ${cx - tw / 2 - 8} 515 L ${cx - 6} 515 L ${cx - 14} 750 L ${cx - tw / 2 + 6} 750 Z"/>
    <path d="M ${cx + 6} 515 L ${cx + tw / 2 + 8} 515 L ${cx + tw / 2 - 6} 750 L ${cx + 14} 750 Z"/>`;
  const label = opts.pose === "front" ? "FRENTE" : opts.pose === "side" ? "PERFIL" : "ESPALDA";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262626"/><stop offset="1" stop-color="#0e0e0e"/></linearGradient>
      <linearGradient id="fig" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3b3b3b"/><stop offset="0.5" stop-color="#555"/><stop offset="1" stop-color="#2e2e2e"/></linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#bg)"/>
    <g fill="url(#fig)" stroke="${opts.accent}" stroke-opacity=".55" stroke-width="2">${body}</g>
    <rect x="24" y="24" width="188" height="34" rx="17" fill="#000" fill-opacity=".55"/>
    <text x="40" y="47" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="${opts.accent}" letter-spacing="2">FOTO DE EJEMPLO</text>
    <text x="24" y="${h - 30}" font-family="Arial, sans-serif" font-size="18" fill="#bbb" letter-spacing="3">${label} · ${opts.date}</text>
  </svg>`;
  return sharp(Buffer.from(svg)).webp({ quality: 80 }).toBuffer();
}

export async function generateMemberHistory(db: Db, opts: { tenantId: string; userId: string; seed?: number; trainerId?: string | null; accent?: string; timezone: string }) {
  const { tenantId, userId, timezone } = opts;
  const rand = rng(opts.seed ?? 42);
  const today = todayIn(timezone);
  const jitter = (n: number) => (rand() - 0.5) * 2 * n;

  // Perfil
  await db
    .update(s.users)
    .set({ sex: "female", heightCm: 168, birthDate: "1994-05-12", goal: "recomposicion", goalWeightKg: 63, phone: "+54 11 5555-0101", preferences: { email: true, push: false, trainingReminders: true } })
    .where(eq(s.users.id, userId));

  // Peso: 120 días, de ~71,8 a ~66,4 kg
  const weights: (typeof s.weightEntries.$inferInsert)[] = [];
  for (let i = 120; i >= 0; i--) {
    if (i !== 0 && rand() < 0.3) continue;
    const progress = (120 - i) / 120;
    const trend = 71.8 - 5.4 * (1 - Math.pow(1 - progress, 1.4));
    weights.push({ tenantId, userId, date: addDays(today, -i), weightKg: Math.round((trend + jitter(0.35)) * 10) / 10 });
  }
  await db.insert(s.weightEntries).values(weights);

  // Medidas cada 14 días
  const meas: (typeof s.measurements.$inferInsert)[] = [];
  for (let k = 8; k >= 0; k--) {
    const p = (8 - k) / 8;
    meas.push({
      tenantId,
      userId,
      date: addDays(today, -k * 14),
      waistCm: Math.round((82 - 6.2 * p + jitter(0.3)) * 10) / 10,
      chestCm: Math.round((94 - 1.2 * p + jitter(0.3)) * 10) / 10,
      armCm: Math.round((28.6 + 1.1 * p + jitter(0.2)) * 10) / 10,
      hipCm: Math.round((102 - 3.4 * p + jitter(0.3)) * 10) / 10,
      thighCm: Math.round((58.5 - 2 * p + jitter(0.3)) * 10) / 10,
      abdomenCm: Math.round((88 - 7 * p + jitter(0.4)) * 10) / 10,
      neckCm: 33,
    });
  }
  await db.insert(s.measurements).values(meas);

  // Evaluaciones corporales (mensuales)
  for (const m of meas.filter((_, i) => i % 2 === 0)) {
    const w = weights.reduce((best, e) => (Math.abs(Date.parse(e.date) - Date.parse(m.date)) < Math.abs(Date.parse(best.date) - Date.parse(m.date)) ? e : best), weights[0]).weightKg;
    await db.insert(s.bodyAssessments).values({
      tenantId,
      userId,
      date: m.date,
      age: 32,
      sex: "female",
      heightCm: 168,
      weightKg: w,
      waistCm: m.waistCm!,
      neckCm: m.neckCm!,
      hipCm: m.hipCm!,
      bmi: Math.round(bmi(w, 168) * 10) / 10,
      bodyFatPct: Math.round((navyBodyFat({ sex: "female", heightCm: 168, waistCm: m.waistCm, neckCm: m.neckCm, hipCm: m.hipCm }) ?? 0) * 10) / 10,
    });
  }

  // Objetivos
  await db.insert(s.goals).values([
    { tenantId, userId, kind: "target_weight", title: "Llegar a 63 kg", metric: "weight", startValue: 71.8, targetValue: 63, targetDate: addDays(today, 75) },
    { tenantId, userId, kind: "measurement", title: "Bajar 6 cm de cintura", metric: "waist", startValue: 82, targetValue: 76, status: "achieved", achievedAt: new Date(Date.now() - 5 * 86_400_000) },
  ]);

  // Rutina activa: copia de Upper / Lower 4 días
  const [template] = await db
    .select()
    .from(s.routines)
    .where(and(eq(s.routines.tenantId, tenantId), isNull(s.routines.ownerUserId), eq(s.routines.name, "Upper / Lower 4 días")));
  let routineId: string | null = null;
  if (template) {
    const copy = await copyRoutine(db, { tenantId, routineId: template.id, ownerUserId: userId, active: true, assignedById: opts.trainerId ?? null });
    routineId = copy.id;
  }
  const fullBody = (await db.select().from(s.routines).where(and(eq(s.routines.tenantId, tenantId), isNull(s.routines.ownerUserId), eq(s.routines.name, "Full Body 3 días"))))[0];
  if (fullBody) await copyRoutine(db, { tenantId, routineId: fullBody.id, ownerUserId: userId, name: "Mi rutina de inicio", active: false });

  // Entrenamientos de las últimas 10 semanas siguiendo la rutina activa
  if (routineId) {
    const days = await db.select().from(s.routineDays).where(eq(s.routineDays.routineId, routineId)).orderBy(s.routineDays.position);
    const items = await db
      .select({ re: s.routineExercises, ex: s.exercises })
      .from(s.routineExercises)
      .innerJoin(s.exercises, eq(s.exercises.id, s.routineExercises.exerciseId))
      .where(inArray(s.routineExercises.routineDayId, days.map((d) => d.id)));
    const trainingWeekdays = [1, 2, 4, 5];
    let dayIdx = 0;
    const checkIns: (typeof s.checkIns.$inferInsert)[] = [];
    for (let i = 70; i >= 1; i--) {
      const date = addDays(today, -i);
      if (!trainingWeekdays.includes(weekdayOf(date))) continue;
      if (rand() < 0.12) continue; // algún día salteado
      const day = days[dayIdx % days.length];
      dayIdx++;
      const weekProgress = (70 - i) / 70;
      const start = zonedToUtc(date, rand() < 0.5 ? "07:30" : "19:00", timezone);
      const duration = Math.round((52 + rand() * 18) * 60);
      const finish = new Date(start.getTime() + duration * 1000);
      const [session] = await db
        .insert(s.workoutSessions)
        .values({ tenantId, userId, routineId, routineDayId: day.id, title: day.name, status: "completed", startedAt: start, finishedAt: finish, durationSec: duration })
        .returning();
      const dayItems = items.filter((r) => r.re.routineDayId === day.id).sort((a, b) => a.re.position - b.re.position);
      const sets: (typeof s.workoutSets.$inferInsert)[] = [];
      let volume = 0;
      dayItems.forEach(({ re, ex }, order) => {
        const base = BASE_WEIGHTS[ex.slug] ?? 20;
        const kg = base === 0 ? 0 : Math.round((base * (1 + 0.18 * weekProgress)) / 2.5) * 2.5;
        for (let n = 1; n <= re.sets; n++) {
          const reps = Math.max(re.repsMin, Math.min(re.repsMax, Math.round(re.repsMin + rand() * (re.repsMax - re.repsMin + 1) - (n === re.sets ? 1 : 0))));
          volume += kg * reps;
          sets.push({ tenantId, sessionId: session.id, exerciseId: ex.id, exerciseOrder: order, setNumber: n, targetReps: re.repsMax, reps, weightKg: kg, restSeconds: re.restSeconds, completed: true, completedAt: new Date(start.getTime() + (order * re.sets + n) * 150_000) });
        }
      });
      await db.insert(s.workoutSets).values(sets);
      await db.update(s.workoutSessions).set({ totalVolumeKg: volume }).where(eq(s.workoutSessions.id, session.id));
      checkIns.push({ tenantId, userId, at: new Date(start.getTime() - 5 * 60_000) });
    }
    if (checkIns.length) await db.insert(s.checkIns).values(checkIns);
  }

  // Reservas de clases: próximas y pasadas
  const upcoming = await db
    .select()
    .from(s.classSessions)
    .where(and(eq(s.classSessions.tenantId, tenantId), gte(s.classSessions.startsAt, new Date())))
    .orderBy(s.classSessions.startsAt)
    .limit(40);
  const picks = upcoming.filter((_, i) => i % 7 === 2).slice(0, 2);
  for (const p of picks) await db.insert(s.classBookings).values({ tenantId, sessionId: p.id, userId, status: "booked" }).onConflictDoNothing();

  // Turno con entrenador
  if (opts.trainerId) {
    const day = (() => {
      for (let i = 2; i < 10; i++) {
        const d = addDays(today, i);
        if (weekdayOf(d) <= 5) return d;
      }
      return addDays(today, 3);
    })();
    const startsAt = zonedToUtc(day, "18:00", timezone);
    await db
      .insert(s.trainerAppointments)
      .values({ tenantId, trainerId: opts.trainerId, userId, startsAt, endsAt: new Date(startsAt.getTime() + 3_600_000), status: "confirmed", notes: "Revisión de técnica en sentadilla." })
      .onConflictDoNothing();
  }

  // Membresía Elite trimestral vigente (muestra todas las funciones) + historial Basic
  const [pro] = await db.select().from(s.plans).where(and(eq(s.plans.tenantId, tenantId), eq(s.plans.name, "Elite")));
  const [basic] = await db.select().from(s.plans).where(and(eq(s.plans.tenantId, tenantId), eq(s.plans.name, "Basic")));
  if (basic) {
    const [old] = await db.insert(s.memberships).values({ tenantId, userId, planId: basic.id, duration: "monthly", status: "expired", startsAt: addDays(today, -110), endsAt: addDays(today, -50) }).returning();
    await db.insert(s.payments).values({ tenantId, userId, membershipId: old.id, planId: basic.id, duration: "monthly", amountCents: basic.monthlyPriceCents, currency: "ARS", method: "cash", status: "approved", approvedAt: new Date(Date.now() - 110 * 86_400_000), createdAt: new Date(Date.now() - 110 * 86_400_000) });
  }
  if (pro) {
    const [m] = await db.insert(s.memberships).values({ tenantId, userId, planId: pro.id, duration: "quarterly", status: "active", startsAt: addDays(today, -50), endsAt: addDays(today, 40) }).returning();
    const amount = Math.round(pro.monthlyPriceCents * 3 * 0.9);
    await db.insert(s.payments).values({ tenantId, userId, membershipId: m.id, planId: pro.id, duration: "quarterly", amountCents: amount, currency: "ARS", method: "card", status: "approved", approvedAt: new Date(Date.now() - 50 * 86_400_000), createdAt: new Date(Date.now() - 50 * 86_400_000) });
  }

  // Fotos de progreso de ejemplo
  const accent = opts.accent ?? "#C6FF3D";
  for (const [k, offset] of [84, 42, 2].entries()) {
    const date = addDays(today, -offset);
    for (const pose of ["front", "side"] as const) {
      const data = await placeholderPhoto({ pose, date, waist: 1 - k * 0.45, accent });
      const key = `${tenantId}/private/photos/${userId}/${crypto.randomUUID()}.webp`;
      await storage().put(key, data, "image/webp");
      await db.insert(s.progressPhotos).values({ tenantId, userId, date, pose, storageKey: key, width: 600, height: 800, sizeBytes: data.length });
    }
  }

  // Notificaciones
  await db.insert(s.notifications).values([
    { tenantId, userId, type: "welcome", title: "¡Bienvenida a APEX!", body: "Explorá tu panel: rutina, progreso, clases y turnos.", link: "/app", createdAt: new Date(Date.now() - 100 * 86_400_000), readAt: new Date() },
    { tenantId, userId, type: "routine_assigned", title: "Tu entrenador te asignó una rutina", body: "Upper / Lower 4 días ya está activa en tu perfil.", link: "/app/rutinas", createdAt: new Date(Date.now() - 70 * 86_400_000), readAt: new Date() },
    { tenantId, userId, type: "goal_achieved", title: "¡Objetivo cumplido!", body: "Bajaste 6 cm de cintura. Seguí así.", link: "/app/progreso", createdAt: new Date(Date.now() - 5 * 86_400_000) },
    { tenantId, userId, type: "booking_confirmed", title: "Reserva confirmada", body: "Tenés lugar en tu próxima clase. Te esperamos.", link: "/app/clases", createdAt: new Date(Date.now() - 1 * 86_400_000) },
  ]);
}
