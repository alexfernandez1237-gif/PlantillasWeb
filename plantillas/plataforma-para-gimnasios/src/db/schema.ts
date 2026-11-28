/**
 * Esquema de la base de datos (PostgreSQL).
 *
 * MULTI-TENANT: cada fila pertenece a un gimnasio (`tenant_id`). Todas las consultas de la
 * aplicación filtran por el gimnasio de la sesión (ver src/server/*), así un gimnasio nunca
 * puede leer ni modificar datos de otro.
 */
import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { TenantFeatures, TenantSettings } from "@/lib/tenant-types";

const id = () => uuid("id").primaryKey().defaultRandom();
const tenantId = () =>
  uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" });
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

// ── Gimnasios ───────────────────────────────────────────────────────────────

export const tenants = pgTable("tenants", {
  id: id(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  /** Dominio propio (ej. www.apexfitness.com.ar). Opcional. */
  domain: text("domain").unique(),
  /** Nivel contratado: define qué funciones están habilitadas. */
  tier: text("tier", { enum: ["esencial", "profesional", "completo"] }).notNull().default("completo"),
  features: jsonb("features").$type<TenantFeatures>().notNull(),
  settings: jsonb("settings").$type<TenantSettings>().notNull(),
  isDemo: boolean("is_demo").notNull().default(false),
  status: text("status", { enum: ["active", "suspended"] }).notNull().default("active"),
  createdAt: createdAt(),
});

// ── Usuarios y sesiones ─────────────────────────────────────────────────────

export const users = pgTable(
  "users",
  {
    id: id(),
    tenantId: tenantId(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    name: text("name").notNull(),
    role: text("role", { enum: ["member", "trainer", "admin", "owner"] }).notNull().default("member"),
    status: text("status", { enum: ["active", "suspended"] }).notNull().default("active"),
    phone: text("phone"),
    birthDate: date("birth_date", { mode: "string" }),
    sex: text("sex", { enum: ["male", "female"] }),
    heightCm: doublePrecision("height_cm"),
    goal: text("goal", { enum: ["hipertrofia", "perdida_grasa", "fuerza", "resistencia", "acondicionamiento", "recomposicion", "principiante"] }),
    goalWeightKg: doublePrecision("goal_weight_kg"),
    /** Consentimiento del socio para que el staff autorizado vea sus fotos de progreso. */
    sharePhotosWithStaff: boolean("share_photos_with_staff").notNull().default(false),
    /** Preferencias de notificaciones (email, push, recordatorios). */
    preferences: jsonb("preferences").$type<{ email?: boolean; push?: boolean; trainingReminders?: boolean }>().notNull().default({}),
    isDemo: boolean("is_demo").notNull().default(false),
    demoExpiresAt: timestamp("demo_expires_at", { withTimezone: true }),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("users_tenant_email").on(t.tenantId, t.email), index("users_tenant_role").on(t.tenantId, t.role)],
);

export const sessions = pgTable(
  "sessions",
  {
    /** SHA-256 del token de la cookie (el token en claro nunca se guarda). */
    id: text("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tenantId: tenantId(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    userAgent: text("user_agent"),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_user").on(t.userId)],
);

export const passwordResets = pgTable("password_resets", {
  id: text("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tenantId: tenantId(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: createdAt(),
});

// ── Planes, promociones, membresías y pagos ────────────────────────────────

export type Duration = "monthly" | "quarterly" | "annual";

export const plans = pgTable("plans", {
  id: id(),
  tenantId: tenantId(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull().default(""),
  benefits: jsonb("benefits").$type<string[]>().notNull().default([]),
  /** Precio mensual en centavos de la moneda del gimnasio. */
  monthlyPriceCents: integer("monthly_price_cents").notNull(),
  /** Duraciones habilitadas y su descuento (%). */
  durations: jsonb("durations").$type<Record<Duration, { enabled: boolean; discountPct: number }>>().notNull(),
  /** Qué incluye a nivel funcional (para comparar planes y habilitar funciones). */
  entitlements: jsonb("entitlements")
    .$type<{ routines: boolean; progress: boolean; classes: "none" | "selected" | "all"; assessments: boolean; trainerSessionsPerMonth: number; guestPasses: number }>()
    .notNull(),
  featured: boolean("featured").notNull().default(false),
  active: boolean("active").notNull().default(true),
  sort: smallint("sort").notNull().default(0),
  renewalNote: text("renewal_note").notNull().default(""),
  createdAt: createdAt(),
});

export const promotions = pgTable(
  "promotions",
  {
    id: id(),
    tenantId: tenantId(),
    code: text("code").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    kind: text("kind", { enum: ["percent", "fixed"] }).notNull(),
    /** Porcentaje (0-100) o monto fijo en centavos. */
    value: integer("value").notNull(),
    planIds: jsonb("plan_ids").$type<string[] | null>(),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    maxRedemptions: integer("max_redemptions"),
    redemptions: integer("redemptions").notNull().default(0),
    showOnSite: boolean("show_on_site").notNull().default(false),
    active: boolean("active").notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("promotions_tenant_code").on(t.tenantId, t.code)],
);

export const memberships = pgTable(
  "memberships",
  {
    id: id(),
    tenantId: tenantId(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    planId: uuid("plan_id")
      .notNull()
      .references(() => plans.id),
    duration: text("duration", { enum: ["monthly", "quarterly", "annual"] }).notNull(),
    status: text("status", { enum: ["pending", "active", "expired", "cancelled"] }).notNull(),
    startsAt: date("starts_at", { mode: "string" }).notNull(),
    endsAt: date("ends_at", { mode: "string" }).notNull(),
    autoRenew: boolean("auto_renew").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [index("memberships_user").on(t.tenantId, t.userId), index("memberships_status").on(t.tenantId, t.status, t.endsAt)],
);

export const payments = pgTable(
  "payments",
  {
    id: id(),
    tenantId: tenantId(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    membershipId: uuid("membership_id").references(() => memberships.id, { onDelete: "set null" }),
    planId: uuid("plan_id").references(() => plans.id),
    duration: text("duration", { enum: ["monthly", "quarterly", "annual"] }),
    amountCents: integer("amount_cents").notNull(),
    currency: text("currency").notNull(),
    method: text("method", { enum: ["mercadopago", "cash", "transfer", "card", "other"] }).notNull(),
    status: text("status", { enum: ["pending", "approved", "rejected", "refunded"] }).notNull(),
    providerRef: text("provider_ref"),
    promotionCode: text("promotion_code"),
    notes: text("notes"),
    recordedById: uuid("recorded_by_id").references(() => users.id, { onDelete: "set null" }),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("payments_tenant_created").on(t.tenantId, t.createdAt), uniqueIndex("payments_provider_ref").on(t.tenantId, t.providerRef)],
);

// ── Seguimiento físico ──────────────────────────────────────────────────────

export const weightEntries = pgTable(
  "weight_entries",
  {
    id: id(),
    tenantId: tenantId(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    date: date("date", { mode: "string" }).notNull(),
    weightKg: doublePrecision("weight_kg").notNull(),
    note: text("note"),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("weight_user_date").on(t.userId, t.date), index("weight_tenant_user").on(t.tenantId, t.userId)],
);

export const measurements = pgTable(
  "measurements",
  {
    id: id(),
    tenantId: tenantId(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    date: date("date", { mode: "string" }).notNull(),
    waistCm: doublePrecision("waist_cm"),
    chestCm: doublePrecision("chest_cm"),
    armCm: doublePrecision("arm_cm"),
    hipCm: doublePrecision("hip_cm"),
    thighCm: doublePrecision("thigh_cm"),
    abdomenCm: doublePrecision("abdomen_cm"),
    neckCm: doublePrecision("neck_cm"),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("measurements_user_date").on(t.userId, t.date)],
);

export const bodyAssessments = pgTable("body_assessments", {
  id: id(),
  tenantId: tenantId(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  date: date("date", { mode: "string" }).notNull(),
  age: smallint("age").notNull(),
  sex: text("sex", { enum: ["male", "female"] }).notNull(),
  heightCm: doublePrecision("height_cm").notNull(),
  weightKg: doublePrecision("weight_kg").notNull(),
  waistCm: doublePrecision("waist_cm"),
  neckCm: doublePrecision("neck_cm"),
  hipCm: doublePrecision("hip_cm"),
  bmi: doublePrecision("bmi").notNull(),
  bodyFatPct: doublePrecision("body_fat_pct"),
  method: text("method").notNull().default("us_navy"),
  createdAt: createdAt(),
});

export const goals = pgTable("goals", {
  id: id(),
  tenantId: tenantId(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  kind: text("kind", { enum: ["lose_weight", "gain_weight", "target_weight", "measurement"] }).notNull(),
  title: text("title").notNull(),
  metric: text("metric", { enum: ["weight", "waist", "chest", "arm", "hip", "thigh", "abdomen"] }).notNull(),
  startValue: doublePrecision("start_value").notNull(),
  targetValue: doublePrecision("target_value").notNull(),
  targetDate: date("target_date", { mode: "string" }),
  status: text("status", { enum: ["active", "achieved", "abandoned"] }).notNull().default("active"),
  achievedAt: timestamp("achieved_at", { withTimezone: true }),
  createdAt: createdAt(),
});

// ── Ejercicios y rutinas ────────────────────────────────────────────────────

export const exercises = pgTable(
  "exercises",
  {
    id: id(),
    tenantId: tenantId(),
    /** null = de la biblioteca del gimnasio; con valor = ejercicio personalizado de un socio. */
    ownerUserId: uuid("owner_user_id").references(() => users.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    primaryMuscle: text("primary_muscle").notNull(),
    secondaryMuscles: jsonb("secondary_muscles").$type<string[]>().notNull().default([]),
    equipment: text("equipment").notNull(),
    difficulty: smallint("difficulty").notNull().default(1),
    mechanics: text("mechanics", { enum: ["compound", "isolation"] }).notNull().default("compound"),
    /** Pictograma del movimiento (ver components/exercise-pictogram.tsx). */
    pattern: text("pattern").notNull(),
    instructions: jsonb("instructions").$type<string[]>().notNull().default([]),
    tips: text("tips"),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("exercises_tenant_slug_owner").on(t.tenantId, t.slug, t.ownerUserId), index("exercises_tenant_muscle").on(t.tenantId, t.primaryMuscle)],
);

export const routines = pgTable(
  "routines",
  {
    id: id(),
    tenantId: tenantId(),
    /** null = rutina del gimnasio (biblioteca); con valor = rutina de un socio. */
    ownerUserId: uuid("owner_user_id").references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    goal: text("goal").notNull(),
    level: text("level", { enum: ["principiante", "intermedio", "avanzado"] }).notNull(),
    split: text("split").notNull(),
    daysPerWeek: smallint("days_per_week").notNull(),
    sessionMinutes: smallint("session_minutes").notNull(),
    recommendations: jsonb("recommendations").$type<string[]>().notNull().default([]),
    published: boolean("published").notNull().default(false),
    isActive: boolean("is_active").notNull().default(false),
    sourceRoutineId: uuid("source_routine_id"),
    assignedById: uuid("assigned_by_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("routines_tenant_owner").on(t.tenantId, t.ownerUserId)],
);

export const routineDays = pgTable("routine_days", {
  id: id(),
  tenantId: tenantId(),
  routineId: uuid("routine_id")
    .notNull()
    .references(() => routines.id, { onDelete: "cascade" }),
  position: smallint("position").notNull(),
  name: text("name").notNull(),
  focus: text("focus").notNull().default(""),
});

export const routineExercises = pgTable("routine_exercises", {
  id: id(),
  tenantId: tenantId(),
  routineDayId: uuid("routine_day_id")
    .notNull()
    .references(() => routineDays.id, { onDelete: "cascade" }),
  exerciseId: uuid("exercise_id")
    .notNull()
    .references(() => exercises.id, { onDelete: "cascade" }),
  position: smallint("position").notNull(),
  sets: smallint("sets").notNull(),
  repsMin: smallint("reps_min").notNull(),
  repsMax: smallint("reps_max").notNull(),
  restSeconds: smallint("rest_seconds").notNull(),
  targetWeightKg: doublePrecision("target_weight_kg"),
  notes: text("notes"),
});

export const workoutSessions = pgTable(
  "workout_sessions",
  {
    id: id(),
    tenantId: tenantId(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    routineId: uuid("routine_id").references(() => routines.id, { onDelete: "set null" }),
    routineDayId: uuid("routine_day_id").references(() => routineDays.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    status: text("status", { enum: ["in_progress", "completed", "abandoned"] }).notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
    durationSec: integer("duration_sec"),
    totalVolumeKg: doublePrecision("total_volume_kg"),
    notes: text("notes"),
  },
  (t) => [index("sessions_user_started").on(t.tenantId, t.userId, t.startedAt)],
);

export const workoutSets = pgTable(
  "workout_sets",
  {
    id: id(),
    tenantId: tenantId(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => workoutSessions.id, { onDelete: "cascade" }),
    exerciseId: uuid("exercise_id")
      .notNull()
      .references(() => exercises.id, { onDelete: "cascade" }),
    exerciseOrder: smallint("exercise_order").notNull(),
    setNumber: smallint("set_number").notNull(),
    targetReps: smallint("target_reps"),
    reps: smallint("reps"),
    weightKg: doublePrecision("weight_kg"),
    restSeconds: smallint("rest_seconds"),
    completed: boolean("completed").notNull().default(false),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => [index("sets_session").on(t.sessionId), index("sets_exercise").on(t.tenantId, t.exerciseId)],
);

// ── Fotos de progreso (privadas) ────────────────────────────────────────────

export const progressPhotos = pgTable("progress_photos", {
  id: id(),
  tenantId: tenantId(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  date: date("date", { mode: "string" }).notNull(),
  pose: text("pose", { enum: ["front", "side", "back"] }).notNull(),
  storageKey: text("storage_key").notNull(),
  width: integer("width").notNull(),
  height: integer("height").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  createdAt: createdAt(),
});

// ── Clases grupales ─────────────────────────────────────────────────────────

export const classTypes = pgTable("class_types", {
  id: id(),
  tenantId: tenantId(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  intensity: smallint("intensity").notNull().default(2),
  durationMin: smallint("duration_min").notNull(),
  color: text("color").notNull().default("#C6FF3D"),
  image: text("image"),
  /** Qué planes incluyen esta clase (si el plan tiene classes = "selected"). */
  includedInSelected: boolean("included_in_selected").notNull().default(true),
  active: boolean("active").notNull().default(true),
  createdAt: createdAt(),
});

export const classSchedules = pgTable("class_schedules", {
  id: id(),
  tenantId: tenantId(),
  classTypeId: uuid("class_type_id")
    .notNull()
    .references(() => classTypes.id, { onDelete: "cascade" }),
  trainerId: uuid("trainer_id").references(() => users.id, { onDelete: "set null" }),
  /** 1 = lunes … 7 = domingo */
  weekday: smallint("weekday").notNull(),
  startTime: text("start_time").notNull(),
  capacity: smallint("capacity").notNull(),
  room: text("room").notNull().default(""),
  active: boolean("active").notNull().default(true),
});

export const classSessions = pgTable(
  "class_sessions",
  {
    id: id(),
    tenantId: tenantId(),
    classTypeId: uuid("class_type_id")
      .notNull()
      .references(() => classTypes.id, { onDelete: "cascade" }),
    scheduleId: uuid("schedule_id").references(() => classSchedules.id, { onDelete: "set null" }),
    trainerId: uuid("trainer_id").references(() => users.id, { onDelete: "set null" }),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    capacity: smallint("capacity").notNull(),
    room: text("room").notNull().default(""),
    status: text("status", { enum: ["scheduled", "cancelled"] }).notNull().default("scheduled"),
  },
  (t) => [uniqueIndex("class_sessions_schedule_start").on(t.scheduleId, t.startsAt), index("class_sessions_tenant_start").on(t.tenantId, t.startsAt)],
);

export const classBookings = pgTable(
  "class_bookings",
  {
    id: id(),
    tenantId: tenantId(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => classSessions.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: text("status", { enum: ["booked", "cancelled", "attended", "no_show"] }).notNull(),
    createdAt: createdAt(),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
  },
  // Una sola reserva por socio y clase (se reutiliza la fila al volver a reservar).
  (t) => [uniqueIndex("class_bookings_session_user").on(t.sessionId, t.userId)],
);

// ── Entrenadores y turnos ───────────────────────────────────────────────────

export const trainerProfiles = pgTable("trainer_profiles", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  tenantId: tenantId(),
  title: text("title").notNull().default(""),
  bio: text("bio").notNull().default(""),
  specialties: jsonb("specialties").$type<string[]>().notNull().default([]),
  certifications: jsonb("certifications").$type<string[]>().notNull().default([]),
  photo: text("photo"),
  sessionMinutes: smallint("session_minutes").notNull().default(60),
  bookable: boolean("bookable").notNull().default(true),
  sort: smallint("sort").notNull().default(0),
});

export const trainerAvailability = pgTable("trainer_availability", {
  id: id(),
  tenantId: tenantId(),
  trainerId: uuid("trainer_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  weekday: smallint("weekday").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
});

export const trainerAppointments = pgTable(
  "trainer_appointments",
  {
    id: id(),
    tenantId: tenantId(),
    trainerId: uuid("trainer_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    status: text("status", { enum: ["requested", "confirmed", "cancelled", "completed"] }).notNull(),
    notes: text("notes"),
    createdAt: createdAt(),
  },
  // Un entrenador no puede tener dos turnos activos en el mismo horario.
  (t) => [uniqueIndex("appointments_trainer_slot").on(t.trainerId, t.startsAt).where(sql`status in ('requested','confirmed')`)],
);

// ── Asistencia (check-in con QR) ────────────────────────────────────────────

export const checkIns = pgTable(
  "check_ins",
  {
    id: id(),
    tenantId: tenantId(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
    recordedById: uuid("recorded_by_id").references(() => users.id, { onDelete: "set null" }),
  },
  (t) => [index("checkins_tenant_at").on(t.tenantId, t.at)],
);

// ── Notificaciones ──────────────────────────────────────────────────────────

export const notifications = pgTable(
  "notifications",
  {
    id: id(),
    tenantId: tenantId(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    title: text("title").notNull(),
    body: text("body").notNull().default(""),
    link: text("link"),
    /** Estado de cada canal: "sent", "skipped:no-provider", "failed", "disabled". */
    channels: jsonb("channels").$type<Record<string, string>>().notNull().default({}),
    dedupeKey: text("dedupe_key"),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("notifications_user").on(t.tenantId, t.userId, t.createdAt), uniqueIndex("notifications_dedupe").on(t.userId, t.dedupeKey)],
);

export const pushSubscriptions = pgTable("push_subscriptions", {
  id: id(),
  tenantId: tenantId(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  endpoint: text("endpoint").notNull().unique(),
  keys: jsonb("keys").$type<{ p256dh: string; auth: string }>().notNull(),
  createdAt: createdAt(),
});

// ── Auditoría ───────────────────────────────────────────────────────────────

export const auditLog = pgTable(
  "audit_log",
  {
    id: id(),
    tenantId: tenantId(),
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    entity: text("entity").notNull(),
    entityId: text("entity_id"),
    meta: jsonb("meta").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: createdAt(),
  },
  (t) => [index("audit_tenant_created").on(t.tenantId, t.createdAt)],
);

// ── Media pública del gimnasio (logo, fotos del sitio) ─────────────────────

export const media = pgTable("media", {
  id: id(),
  tenantId: tenantId(),
  storageKey: text("storage_key").notNull(),
  contentType: text("content_type").notNull(),
  width: integer("width"),
  height: integer("height"),
  alt: text("alt").notNull().default(""),
  createdAt: createdAt(),
});

// ── Solicitudes de arrepentimiento (Res. SCI 424/2020) ─────────────────────
export const withdrawalRequests = pgTable(
  "withdrawal_requests",
  {
    id: id(),
    tenantId: tenantId(),
    code: text("code").notNull(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    documentId: text("document_id"),
    details: text("details").notNull().default(""),
    status: text("status", { enum: ["received", "processed"] }).notNull().default("received"),
    processedAt: timestamp("processed_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("withdrawal_code").on(t.tenantId, t.code)],
);
