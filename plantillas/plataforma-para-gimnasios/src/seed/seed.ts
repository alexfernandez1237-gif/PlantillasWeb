/**
 * Carga de datos.
 *  - createTenant: crea un gimnasio nuevo con la biblioteca base (ejercicios y rutinas) y su administrador.
 *  - seedDemo: crea el gimnasio de demostración APEX FITNESS con socios, historial y estadísticas.
 */
import { and, eq, isNull } from "drizzle-orm";
import * as s from "../db/schema";
import type { Db } from "../db/types";
import { allFeatures, type Tier } from "../lib/features";
import { hashPassword } from "../lib/password";
import { addDays, todayIn, zonedToUtc } from "../lib/dates";
import type { TenantSettings } from "../lib/tenant-types";
import { EXERCISES } from "../data/exercises";
import { ROUTINE_TEMPLATES } from "../data/routine-templates";
import { APEX_CLASS_TYPES, APEX_PLANS, APEX_PROMOTIONS, APEX_SCHEDULE, APEX_SETTINGS, APEX_TRAINERS, DEFAULT_DURATIONS } from "./apex";
import { generateClassSessions } from "./class-sessions";
import { generateMemberHistory, rng } from "./member-history";

type Log = (...a: unknown[]) => void;

export const DEMO_PASSWORD = "demo-apex-2026";

/** Copia la biblioteca base de ejercicios y rutinas a un gimnasio. */
export async function seedLibrary(db: Db, tenantId: string) {
  const inserted = await db
    .insert(s.exercises)
    .values(
      EXERCISES.map((e) => ({
        tenantId,
        slug: e.slug,
        name: e.name,
        primaryMuscle: e.primary,
        secondaryMuscles: e.secondary,
        equipment: e.equipment,
        difficulty: e.difficulty,
        mechanics: e.mechanics,
        pattern: e.pattern,
        instructions: e.instructions,
        tips: e.tips ?? null,
      })),
    )
    .returning({ id: s.exercises.id, slug: s.exercises.slug });
  const bySlug = new Map(inserted.map((r) => [r.slug, r.id]));
  for (const t of ROUTINE_TEMPLATES) {
    const [r] = await db
      .insert(s.routines)
      .values({ tenantId, name: t.name, description: t.description, goal: t.goal, level: t.level, split: t.split, daysPerWeek: t.daysPerWeek, sessionMinutes: t.sessionMinutes, recommendations: t.recommendations, published: true })
      .returning();
    for (const [i, d] of t.days.entries()) {
      const [day] = await db.insert(s.routineDays).values({ tenantId, routineId: r.id, position: i, name: d.name, focus: d.focus }).returning();
      await db.insert(s.routineExercises).values(
        d.items.map(([slug, sets, repsMin, repsMax, rest], position) => {
          const exerciseId = bySlug.get(slug);
          if (!exerciseId) throw new Error(`Ejercicio inexistente en rutina ${t.slug}: ${slug}`);
          return { tenantId, routineDayId: day.id, exerciseId, position, sets, repsMin, repsMax, restSeconds: rest };
        }),
      );
    }
  }
  return bySlug;
}

export async function createTenant(
  db: Db,
  opts: { slug: string; name: string; tier?: Tier; settings: TenantSettings; adminEmail: string; adminPassword: string; adminName: string; isDemo?: boolean; domain?: string | null },
) {
  const [tenant] = await db
    .insert(s.tenants)
    .values({ slug: opts.slug, name: opts.name, tier: opts.tier ?? "completo", features: allFeatures(true), settings: opts.settings, isDemo: !!opts.isDemo, domain: opts.domain ?? null })
    .returning();
  await seedLibrary(db, tenant.id);
  const [admin] = await db
    .insert(s.users)
    .values({ tenantId: tenant.id, email: opts.adminEmail.toLowerCase(), passwordHash: await hashPassword(opts.adminPassword), name: opts.adminName, role: "owner" })
    .returning();
  return { tenant, admin };
}

const FIRST = ["Sofía", "Mateo", "Valentina", "Benjamín", "Camila", "Joaquín", "Martina", "Lautaro", "Julieta", "Thiago", "Catalina", "Santino", "Emilia", "Bautista", "Isabella", "Facundo", "Mía", "Agustín", "Renata", "Franco", "Lucía", "Tomás", "Delfina", "Ignacio", "Abril", "Gonzalo", "Florencia", "Ramiro", "Paula", "Federico", "Milagros", "Ezequiel", "Carla", "Matías", "Agustina", "Nahuel", "Rocío", "Leandro", "Micaela", "Pablo"];
const LAST = ["González", "Rodríguez", "Fernández", "López", "Martínez", "Díaz", "Pérez", "Sánchez", "Romero", "Álvarez", "Torres", "Ruiz", "Ramírez", "Flores", "Acosta", "Benítez", "Medina", "Suárez", "Herrera", "Aguirre", "Giménez", "Molina", "Castro", "Ortiz", "Silva", "Núñez", "Luna", "Juárez", "Cabrera", "Ríos"];

const slugify = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, ".");

export async function seedDemo(db: Db, opts: { log: Log }) {
  const log = opts.log;
  const existing = await db.select().from(s.tenants).where(eq(s.tenants.slug, "apex"));
  if (existing.length) {
    await db.delete(s.tenants).where(eq(s.tenants.slug, "apex"));
    log("· Gimnasio demo anterior borrado");
  }
  const tz = APEX_SETTINGS.timezone;
  const today = todayIn(tz);
  const { tenant, admin } = await createTenant(db, {
    slug: "apex",
    name: "APEX FITNESS",
    settings: APEX_SETTINGS,
    adminEmail: "admin@apexfitness.example",
    adminPassword: DEMO_PASSWORD,
    adminName: "Admin Demo",
    isDemo: true,
  });
  const tenantId = tenant.id;
  await db.update(s.users).set({ isDemo: true }).where(eq(s.users.id, admin.id));
  log("✓ Gimnasio APEX FITNESS + biblioteca (ejercicios y rutinas)");

  // Planes y promociones
  const planRows = await db
    .insert(s.plans)
    .values(APEX_PLANS.map((p, i) => ({ tenantId, ...p, durations: DEFAULT_DURATIONS, sort: i })))
    .returning();
  await db.insert(s.promotions).values(APEX_PROMOTIONS.map((p) => ({ tenantId, ...p, endsAt: new Date(Date.now() + 60 * 86_400_000) })));
  log("✓ Planes y promociones");

  // Entrenadores
  const pw = await hashPassword(DEMO_PASSWORD);
  const trainers: (typeof s.users.$inferSelect)[] = [];
  for (const [i, t] of APEX_TRAINERS.entries()) {
    const [u] = await db
      .insert(s.users)
      .values({ tenantId, email: `${t.email}@apexfitness.example`, passwordHash: pw, name: t.name, role: "trainer", isDemo: true })
      .returning();
    await db.insert(s.trainerProfiles).values({ userId: u.id, tenantId, title: t.title, bio: t.bio, specialties: t.specialties, certifications: t.certifications, sort: i });
    const slots = i % 2 === 0 ? [[1, "08:00", "12:00"], [3, "08:00", "12:00"], [5, "16:00", "20:00"]] : [[2, "15:00", "20:00"], [4, "15:00", "20:00"], [6, "09:00", "13:00"]];
    await db.insert(s.trainerAvailability).values(slots.map(([weekday, startTime, endTime]) => ({ tenantId, trainerId: u.id, weekday: weekday as number, startTime: startTime as string, endTime: endTime as string })));
    trainers.push(u);
  }
  log("✓ Entrenadores y disponibilidad");

  // Clases y grilla
  const typeIds = new Map<string, string>();
  for (const c of APEX_CLASS_TYPES) {
    const [row] = await db.insert(s.classTypes).values({ tenantId, name: c.name, description: c.description, intensity: c.intensity, durationMin: c.durationMin, color: c.color, image: c.image, includedInSelected: c.includedInSelected }).returning();
    typeIds.set(c.key, row.id);
  }
  await db.insert(s.classSchedules).values(
    APEX_SCHEDULE.map(([key, weekday, startTime, trainer, capacity, room]) => ({ tenantId, classTypeId: typeIds.get(key)!, trainerId: trainers[trainer].id, weekday, startTime, capacity, room })),
  );
  await generateClassSessions(db, { tenantId, timezone: tz, from: addDays(today, -28), days: 28 + 21 });
  log("✓ Clases, grilla semanal y próximas fechas");

  // Socios ficticios con membresías y pagos (12 meses de historia)
  const rand = rng(7);
  const members: (typeof s.users.$inferSelect)[] = [];
  const memberRows = Array.from({ length: 46 }, (_, i) => {
    const first = FIRST[i % FIRST.length];
    const last = LAST[(i * 7) % LAST.length];
    const joinedDaysAgo = Math.floor(rand() * 360) + 3;
    return {
      tenantId,
      email: `${slugify(first)}.${slugify(last)}${i}@demo.example`,
      passwordHash: pw,
      name: `${first} ${last}`,
      role: "member" as const,
      isDemo: true,
      sex: (i % 2 === 0 ? "female" : "male") as "female" | "male",
      heightCm: i % 2 === 0 ? 158 + Math.round(rand() * 16) : 168 + Math.round(rand() * 18),
      goal: (["hipertrofia", "perdida_grasa", "fuerza", "recomposicion", "principiante"] as const)[i % 5],
      createdAt: new Date(Date.now() - joinedDaysAgo * 86_400_000),
      status: (i === 13 ? "suspended" : "active") as "active" | "suspended",
    };
  });
  members.push(...(await db.insert(s.users).values(memberRows).returning()));
  const durations = ["monthly", "monthly", "monthly", "quarterly", "annual"] as const;
  const factor = { monthly: 1, quarterly: 3, annual: 12 };
  const discount = { monthly: 0, quarterly: 0.1, annual: 0.2 };
  for (const [i, m] of members.entries()) {
    const plan = planRows[i % 7 === 0 ? 2 : i % 3 === 0 ? 0 : 1];
    const duration = durations[i % durations.length];
    let start = m.createdAt.toISOString().slice(0, 10);
    const lapses = i % 6 === 0; // algunos dejaron de renovar
    while (start <= today) {
      const months = factor[duration];
      const end = addDays(start, months * 30);
      const isCurrent = end >= today;
      const stopped = lapses && Date.parse(start) > Date.now() - 75 * 86_400_000;
      if (stopped) break;
      const [ms] = await db
        .insert(s.memberships)
        .values({ tenantId, userId: m.id, planId: plan.id, duration, status: isCurrent ? "active" : "expired", startsAt: start, endsAt: end })
        .returning();
      const amount = Math.round(plan.monthlyPriceCents * months * (1 - discount[duration]));
      const paidAt = new Date(`${start}T15:00:00Z`);
      await db.insert(s.payments).values({ tenantId, userId: m.id, membershipId: ms.id, planId: plan.id, duration, amountCents: amount, currency: "ARS", method: (["cash", "transfer", "mercadopago", "card"] as const)[i % 4], status: "approved", approvedAt: paidAt, createdAt: paidAt, recordedById: admin.id });
      start = end;
    }
  }
  // Pagos pendientes en recepción (altas nuevas)
  await db.insert(s.payments).values(members.slice(0, 2).map((m) => ({ tenantId, userId: m.id, planId: planRows[1].id, duration: "monthly" as const, amountCents: planRows[1].monthlyPriceCents, currency: "ARS", method: "cash" as const, status: "pending" as const, notes: "Paga en recepción" })));
  log(`✓ ${members.length} socios ficticios con membresías y pagos`);

  // Asistencia de los últimos 30 días
  const checkIns: (typeof s.checkIns.$inferInsert)[] = [];
  for (let d = 30; d >= 0; d--) {
    const date = addDays(today, -d);
    for (const m of members) {
      if (rand() < 0.28) {
        const hour = [7, 8, 9, 12, 13, 18, 19, 20][Math.floor(rand() * 8)];
        checkIns.push({ tenantId, userId: m.id, at: zonedToUtc(date, `${String(hour).padStart(2, "0")}:${String(Math.floor(rand() * 60)).padStart(2, "0")}`, tz) });
      }
    }
  }
  await db.insert(s.checkIns).values(checkIns);

  // Reservas de clases (pasadas y próximas)
  const sessions = await db.select().from(s.classSessions).where(eq(s.classSessions.tenantId, tenantId));
  const bookings: (typeof s.classBookings.$inferInsert)[] = [];
  for (const cs of sessions) {
    const fill = Math.floor(cs.capacity * (0.35 + rand() * 0.6));
    const shuffled = [...members].sort(() => rand() - 0.5).slice(0, fill);
    const past = cs.startsAt.getTime() < Date.now();
    for (const m of shuffled) bookings.push({ tenantId, sessionId: cs.id, userId: m.id, status: past ? (rand() < 0.88 ? "attended" : "no_show") : "booked" });
  }
  // Una clase llena, para mostrar el control de cupos
  const fullOne = sessions.find((x) => x.startsAt.getTime() > Date.now() + 86_400_000 && x.capacity <= 14);
  if (fullOne) {
    for (const b of bookings.filter((b) => b.sessionId === fullOne.id)) b.status = "booked";
    const already = new Set(bookings.filter((b) => b.sessionId === fullOne.id).map((b) => b.userId));
    for (const m of members) {
      if (already.size >= fullOne.capacity) break;
      if (!already.has(m.id)) {
        bookings.push({ tenantId, sessionId: fullOne.id, userId: m.id, status: "booked" });
        already.add(m.id);
      }
    }
  }
  for (let i = 0; i < bookings.length; i += 500) await db.insert(s.classBookings).values(bookings.slice(i, i + 500)).onConflictDoNothing();
  log(`✓ ${bookings.length} reservas de clases y ${checkIns.length} ingresos registrados`);

  // Socio demo principal (plantilla de la demo)
  const [demo] = await db
    .insert(s.users)
    .values({ tenantId, email: "socio@apexfitness.example", passwordHash: pw, name: "Martina Gómez", role: "member", isDemo: true, sharePhotosWithStaff: true, createdAt: new Date(Date.now() - 120 * 86_400_000) })
    .returning();
  await generateMemberHistory(db, { tenantId, userId: demo.id, trainerId: trainers[0].id, timezone: tz, accent: APEX_SETTINGS.theme.accent });
  log("✓ Socio demo con historial completo (socio@apexfitness.example)");

  // Rutina asignada por un entrenador a otros socios (para el panel)
  const [ppl] = await db.select().from(s.routines).where(and(eq(s.routines.tenantId, tenantId), isNull(s.routines.ownerUserId), eq(s.routines.name, "Full Body 3 días")));
  if (ppl) {
    const { copyRoutine } = await import("./member-history");
    for (const m of members.slice(0, 6)) await copyRoutine(db, { tenantId, routineId: ppl.id, ownerUserId: m.id, active: true, assignedById: trainers[1].id });
  }

  await db.insert(s.auditLog).values({ tenantId, actorId: admin.id, action: "seed", entity: "tenant", entityId: tenantId, meta: { note: "Datos de demostración cargados" } });
  log("");
  log("Listo. Accesos de demostración (contraseña: " + DEMO_PASSWORD + "):");
  log("  · Administración: admin@apexfitness.example");
  log("  · Socio:          socio@apexfitness.example");
  log("  · Entrenador:     tomas.herrera@apexfitness.example");
  log("  También podés entrar sin contraseña desde /demo.");
}
