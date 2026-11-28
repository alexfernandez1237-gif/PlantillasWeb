"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema as s } from "@/db";
import { adminCtx, demoGuard, staffCtx } from "@/server/staff";
import { safe, UserError } from "@/server/errors";
import { hashPassword } from "@/lib/password";
import { audit } from "@/server/audit";
import { notify } from "@/server/notify";
import { approvePayment, createPendingMembership, rejectPayment } from "@/server/memberships";
import { verifyCredential } from "@/server/credential";
import { copyRoutine } from "@/seed/member-history";
import type { ActionState } from "@/components/ui/form";

const toState = async (fn: () => Promise<string>): Promise<ActionState> => {
  const r = await safe(fn);
  return r.ok ? { ok: true, message: r.data } : { ok: false, error: r.error };
};
const tempPassword = () => `${randomBytes(4).toString("hex")}-${randomBytes(4).toString("hex")}`;

async function memberOf(tenantId: string, userId: string) {
  const db = await getDb();
  const [u] = await db.select().from(s.users).where(and(eq(s.users.id, userId), eq(s.users.tenantId, tenantId)));
  if (!u) throw new UserError("Socio no encontrado.");
  return u;
}

export async function createMemberAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const r = await safe(async () => {
    const { user, tenant } = await adminCtx();
    const d = z
      .object({ name: z.string().trim().min(2, "Ingresá el nombre.").max(80), email: z.string().trim().toLowerCase().email("Email inválido."), phone: z.string().trim().max(40).optional() })
      .parse(Object.fromEntries(fd));
    const db = await getDb();
    const [exists] = await db.select({ id: s.users.id }).from(s.users).where(and(eq(s.users.tenantId, tenant.id), eq(s.users.email, d.email)));
    if (exists) throw new UserError("Ya existe una cuenta con ese email.");
    const pw = tempPassword();
    const [u] = await db.insert(s.users).values({ tenantId: tenant.id, email: d.email, name: d.name, phone: d.phone || null, passwordHash: await hashPassword(pw), role: "member", preferences: { email: true, push: false, trainingReminders: true }, isDemo: tenant.isDemo }).returning();
    await audit({ tenantId: tenant.id, actorId: user.id, action: "member.created", entity: "user", entityId: u.id });
    return { id: u.id, pw };
  });
  if (!r.ok) return { ok: false, error: r.error };
  return { ok: true, message: `Socio creado. Contraseña temporal: ${r.data.pw} (se muestra una sola vez). Ficha: /admin/socios/${r.data.id}` };
}

export async function setMemberStatusAction(fd: FormData) {
  const { user, tenant } = await adminCtx();
  const id = z.string().uuid().parse(fd.get("id"));
  const status = z.enum(["active", "suspended"]).parse(fd.get("status"));
  const m = await memberOf(tenant.id, id);
  if (m.role !== "member") throw new UserError("Solo se pueden suspender socios.");
  const db = await getDb();
  await db.update(s.users).set({ status }).where(eq(s.users.id, m.id));
  if (status === "suspended") await db.delete(s.sessions).where(eq(s.sessions.userId, m.id));
  await audit({ tenantId: tenant.id, actorId: user.id, action: status === "suspended" ? "member.suspended" : "member.activated", entity: "user", entityId: m.id });
  revalidatePath(`/admin/socios/${m.id}`);
}

export async function resetMemberPasswordAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  return toState(async () => {
    const { user, tenant } = await adminCtx();
    demoGuard(tenant, "contraseñas");
    const m = await memberOf(tenant.id, z.string().uuid().parse(fd.get("id")));
    const pw = tempPassword();
    const db = await getDb();
    await db.update(s.users).set({ passwordHash: await hashPassword(pw) }).where(eq(s.users.id, m.id));
    await db.delete(s.sessions).where(eq(s.sessions.userId, m.id));
    await audit({ tenantId: tenant.id, actorId: user.id, action: "member.password_reset", entity: "user", entityId: m.id });
    return `Contraseña temporal: ${pw} — dásela al socio y pedile que la cambie desde su perfil.`;
  });
}

/** Cobro registrado por recepción: crea la membresía y la activa con el pago aprobado. */
export async function registerPaymentAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  return toState(async () => {
    const { user, tenant } = await adminCtx();
    const d = z
      .object({
        userId: z.string().uuid(),
        planId: z.string().uuid({ message: "Elegí un plan." }),
        duration: z.enum(["monthly", "quarterly", "annual"]),
        method: z.enum(["cash", "transfer", "card", "other"]),
        promo: z.string().trim().max(40).optional(),
        notes: z.string().trim().max(200).optional(),
      })
      .parse(Object.fromEntries(fd));
    await memberOf(tenant.id, d.userId);
    const created = await createPendingMembership(tenant, { userId: d.userId, planId: d.planId, duration: d.duration, promoCode: d.promo || null, method: "cash" });
    const db = await getDb();
    if (d.notes) await db.update(s.payments).set({ notes: d.notes }).where(eq(s.payments.id, created.payment.id));
    await approvePayment(tenant, created.payment.id, { actorId: user.id, method: d.method });
    revalidatePath(`/admin/socios/${d.userId}`);
    return `Pago registrado y membresía ${created.plan.name} activada.`;
  });
}

export async function approvePendingPaymentAction(fd: FormData) {
  const { user, tenant } = await adminCtx();
  const id = z.string().uuid().parse(fd.get("id"));
  const method = z.enum(["cash", "transfer", "card", "other"]).parse(fd.get("method") ?? "cash");
  const db = await getDb();
  const [p] = await db.select().from(s.payments).where(and(eq(s.payments.id, id), eq(s.payments.tenantId, tenant.id), eq(s.payments.status, "pending")));
  if (!p) return;
  // Un pago online solo lo aprueba Mercado Pago (webhook): recepción no puede marcarlo como cobrado.
  if (p.method === "mercadopago") throw new UserError("Los pagos online se acreditan automáticamente cuando Mercado Pago los confirma.");
  await approvePayment(tenant, p.id, { actorId: user.id, method });
  revalidatePath("/admin/pagos");
  revalidatePath(`/admin/socios/${p.userId}`);
}

export async function rejectPendingPaymentAction(fd: FormData) {
  const { user, tenant } = await adminCtx();
  const id = z.string().uuid().parse(fd.get("id"));
  await rejectPayment(tenant, id, "rejected");
  await audit({ tenantId: tenant.id, actorId: user.id, action: "payment.rejected", entity: "payment", entityId: id });
  revalidatePath("/admin/pagos");
}

export async function assignRoutineAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  return toState(async () => {
    const { user, tenant } = await staffCtx();
    const d = z.object({ userId: z.string().uuid(), routineId: z.string().uuid({ message: "Elegí una rutina." }) }).parse(Object.fromEntries(fd));
    const member = await memberOf(tenant.id, d.userId);
    const db = await getDb();
    const [r] = await db.select().from(s.routines).where(and(eq(s.routines.id, d.routineId), eq(s.routines.tenantId, tenant.id), isNull(s.routines.ownerUserId)));
    if (!r) throw new UserError("Rutina no encontrada.");
    await copyRoutine(db, { tenantId: tenant.id, routineId: r.id, ownerUserId: member.id, active: true, assignedById: user.id });
    await notify({ tenant, userId: member.id, type: "routine_assigned", title: "Tu entrenador te asignó una rutina", body: `${r.name} ya está activa en tu perfil.`, link: "/app/rutinas", dedupeKey: `assign:${r.id}:${member.id}:${Date.now()}` });
    await audit({ tenantId: tenant.id, actorId: user.id, action: "routine.assigned", entity: "routine", entityId: r.id, meta: { memberId: member.id } });
    revalidatePath(`/admin/socios/${member.id}`);
    return `Rutina "${r.name}" asignada y activada.`;
  });
}

/** Check-in en recepción con la credencial QR (o manual con el id del socio). */
export async function checkInAction(_p: ActionState, fd: FormData): Promise<ActionState & { member?: { name: string; plan: string | null; endsAt: string | null; ok: boolean } }> {
  const r = await safe(async () => {
    const { user, tenant } = await staffCtx();
    const code = String(fd.get("code") ?? "").trim();
    const directId = String(fd.get("userId") ?? "");
    let memberId: string;
    if (code) {
      const v = verifyCredential(code, tenant.slug);
      if (!v.ok) throw new UserError(v.error);
      memberId = v.userId;
    } else if (/^[0-9a-f-]{36}$/.test(directId)) memberId = directId;
    else throw new UserError("Escaneá la credencial o elegí un socio.");
    const m = await memberOf(tenant.id, memberId);
    if (m.status !== "active") throw new UserError(`${m.name}: cuenta suspendida.`);
    const { currentMembership } = await import("@/server/memberships");
    const ms = await currentMembership(tenant, m.id);
    const db = await getDb();
    if (ms.active) await db.insert(s.checkIns).values({ tenantId: tenant.id, userId: m.id, recordedById: user.id });
    revalidatePath("/admin/checkin");
    return { name: m.name, plan: ms.active?.plan.name ?? null, endsAt: ms.active?.m.endsAt ?? null, ok: !!ms.active };
  });
  if (!r.ok) return { ok: false, error: r.error };
  const m = r.data;
  return m.ok ? { ok: true, message: `Ingreso registrado: ${m.name}.`, member: m } : { ok: false, error: `${m.name} no tiene una membresía vigente. No se registró el ingreso.`, member: m };
}
