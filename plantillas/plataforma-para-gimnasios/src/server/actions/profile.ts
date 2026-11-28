"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema as s } from "@/db";
import { requireMember } from "@/server/access";
import { destroySession } from "@/server/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { storage } from "@/lib/storage";
import { audit } from "@/server/audit";
import { GOALS } from "@/data/muscles";
import type { ActionState } from "@/components/ui/form";

const optNum = (min: number, max: number) => z.preprocess((v) => (v === "" || v == null ? null : Number(String(v).replace(",", "."))), z.number().min(min).max(max).nullable());

export async function updateProfileAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const { user, tenant } = await requireMember();
  const parsed = z
    .object({
      name: z.string().trim().min(2, "Ingresá tu nombre.").max(80),
      phone: z.string().trim().max(40),
      sex: z.union([z.enum(["male", "female"]), z.literal("")]),
      birthDate: z.union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.literal("")]),
      heightCm: optNum(100, 240),
      goal: z.union([z.enum(Object.keys(GOALS) as [string, ...string[]]), z.literal("")]),
    })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Revisá los datos." };
  const d = parsed.data;
  const db = await getDb();
  await db
    .update(s.users)
    .set({ name: d.name, phone: d.phone || null, sex: d.sex || null, birthDate: d.birthDate || null, heightCm: d.heightCm, goal: (d.goal || null) as typeof user.goal })
    .where(and(eq(s.users.id, user.id), eq(s.users.tenantId, tenant.id)));
  revalidatePath("/app", "layout");
  return { ok: true, message: "Datos actualizados." };
}

export async function changePasswordAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const { user, tenant } = await requireMember();
  if (user.isDemo) return { ok: false, error: "En la demo no se puede cambiar la contraseña." };
  const parsed = z.object({ current: z.string().min(1, "Ingresá tu contraseña actual."), next: z.string().min(8, "La nueva contraseña debe tener al menos 8 caracteres.").max(200) }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Revisá los datos." };
  if (!(await verifyPassword(parsed.data.current, user.passwordHash))) return { ok: false, error: "La contraseña actual no es correcta." };
  const db = await getDb();
  await db.update(s.users).set({ passwordHash: await hashPassword(parsed.data.next) }).where(and(eq(s.users.id, user.id), eq(s.users.tenantId, tenant.id)));
  await audit({ tenantId: tenant.id, actorId: user.id, action: "auth.password_changed", entity: "user", entityId: user.id });
  return { ok: true, message: "Contraseña actualizada." };
}

export async function updatePrivacyAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const { user, tenant } = await requireMember();
  const share = fd.get("sharePhotosWithStaff") === "on";
  const prefs = { email: fd.get("email") === "on", push: fd.get("push") === "on", trainingReminders: fd.get("trainingReminders") === "on" };
  const db = await getDb();
  await db.update(s.users).set({ sharePhotosWithStaff: share, preferences: prefs }).where(and(eq(s.users.id, user.id), eq(s.users.tenantId, tenant.id)));
  if (share !== user.sharePhotosWithStaff) await audit({ tenantId: tenant.id, actorId: user.id, action: share ? "photos.sharing_enabled" : "photos.sharing_disabled", entity: "user", entityId: user.id });
  revalidatePath("/app/perfil");
  return { ok: true, message: "Preferencias guardadas." };
}

/**
 * Baja de la cuenta (derecho de supresión, Ley 25.326): borra los datos de salud, entrenamiento y fotos.
 * Los pagos se conservan anonimizados por obligaciones contables del gimnasio.
 */
export async function deleteAccountAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const { user, tenant } = await requireMember();
  if (fd.get("confirm") !== "ELIMINAR") return { ok: false, error: "Escribí ELIMINAR para confirmar." };
  if (!user.isDemo && !(await verifyPassword(String(fd.get("password") ?? ""), user.passwordHash))) return { ok: false, error: "La contraseña no es correcta." };
  const db = await getDb();
  const photos = await db.select().from(s.progressPhotos).where(and(eq(s.progressPhotos.tenantId, tenant.id), eq(s.progressPhotos.userId, user.id)));
  for (const p of photos) await storage().remove(p.storageKey).catch(() => undefined);
  const own = (t: { tenantId: unknown; userId: unknown }) => and(eq(t.tenantId as never, tenant.id), eq(t.userId as never, user.id));
  await db.transaction(async (tx) => {
    for (const t of [s.progressPhotos, s.weightEntries, s.measurements, s.bodyAssessments, s.goals, s.workoutSessions, s.classBookings, s.notifications, s.pushSubscriptions, s.checkIns]) await tx.delete(t).where(own(t));
    await tx.delete(s.routines).where(and(eq(s.routines.tenantId, tenant.id), eq(s.routines.ownerUserId, user.id)));
    await tx.delete(s.exercises).where(and(eq(s.exercises.tenantId, tenant.id), eq(s.exercises.ownerUserId, user.id)));
    await tx.delete(s.sessions).where(eq(s.sessions.userId, user.id));
    await tx
      .update(s.users)
      .set({ name: "Cuenta eliminada", email: `eliminada-${randomBytes(6).toString("hex")}@invalid.local`, phone: null, birthDate: null, sex: null, heightCm: null, goal: null, goalWeightKg: null, passwordHash: await hashPassword(randomBytes(24).toString("hex")), status: "suspended", preferences: {}, sharePhotosWithStaff: false })
      .where(eq(s.users.id, user.id));
  });
  await audit({ tenantId: tenant.id, actorId: null, action: "user.deleted_by_owner", entity: "user", entityId: user.id });
  await destroySession();
  redirect("/?cuenta=eliminada");
}

export async function savePushSubscriptionAction(sub: { endpoint: string; keys: { p256dh: string; auth: string } }) {
  const { user, tenant } = await requireMember();
  const parsed = z.object({ endpoint: z.string().url().max(800), keys: z.object({ p256dh: z.string().max(200), auth: z.string().max(100) }) }).safeParse(sub);
  if (!parsed.success) return { ok: false };
  const db = await getDb();
  await db
    .insert(s.pushSubscriptions)
    .values({ tenantId: tenant.id, userId: user.id, endpoint: parsed.data.endpoint, keys: parsed.data.keys })
    .onConflictDoUpdate({ target: s.pushSubscriptions.endpoint, set: { userId: user.id, tenantId: tenant.id, keys: parsed.data.keys } });
  await db.update(s.users).set({ preferences: { ...user.preferences, push: true } }).where(eq(s.users.id, user.id));
  return { ok: true };
}

export async function markNotificationsReadAction() {
  const { user, tenant } = await requireMember();
  const db = await getDb();
  await db.update(s.notifications).set({ readAt: new Date() }).where(and(eq(s.notifications.tenantId, tenant.id), eq(s.notifications.userId, user.id)));
  revalidatePath("/app", "layout");
}
