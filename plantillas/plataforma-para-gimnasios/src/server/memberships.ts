import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import type { Tenant } from "@/server/tenant";
import { addDays, addMonths, todayIn } from "@/lib/dates";
import { applyPromo, DURATION_LABEL, DURATION_MONTHS, formatMoney, planPrice, type Duration } from "@/lib/pricing";
import { notify } from "@/server/notify";
import { audit } from "@/server/audit";

/** Membresía vigente hoy (o la próxima, si ya pagó una que empieza después). */
export async function currentMembership(tenant: Tenant, userId: string) {
  const db = await getDb();
  const today = todayIn(tenant.settings.timezone);
  const rows = await db
    .select({ m: s.memberships, plan: s.plans })
    .from(s.memberships)
    .innerJoin(s.plans, eq(s.plans.id, s.memberships.planId))
    .where(and(eq(s.memberships.tenantId, tenant.id), eq(s.memberships.userId, userId)))
    .orderBy(desc(s.memberships.endsAt));
  const active = rows.find((r) => r.m.status === "active" && r.m.startsAt <= today && r.m.endsAt >= today) ?? null;
  const upcoming = rows.find((r) => r.m.status === "active" && r.m.startsAt > today) ?? null;
  const pending = rows.find((r) => r.m.status === "pending") ?? null;
  return { active, upcoming, pending, history: rows, today };
}

/** Busca una promoción válida para el plan. Devuelve un motivo si no aplica. */
export async function findPromotion(tenant: Tenant, code: string, planId: string) {
  const db = await getDb();
  const now = new Date();
  const [p] = await db
    .select()
    .from(s.promotions)
    .where(and(eq(s.promotions.tenantId, tenant.id), eq(sql`upper(${s.promotions.code})`, code.trim().toUpperCase())));
  if (!p || !p.active) return { promo: null, error: "El código no existe o no está activo." };
  if ((p.startsAt && p.startsAt > now) || (p.endsAt && p.endsAt < now)) return { promo: null, error: "El código no está vigente." };
  if (p.maxRedemptions != null && p.redemptions >= p.maxRedemptions) return { promo: null, error: "El código ya alcanzó su límite de usos." };
  if (p.planIds && p.planIds.length && !p.planIds.includes(planId)) return { promo: null, error: "El código no aplica a este plan." };
  return { promo: p, error: null };
}

export function quote(plan: typeof s.plans.$inferSelect, duration: Duration, promo: { kind: "percent" | "fixed"; value: number } | null) {
  const base = planPrice(plan.monthlyPriceCents, plan.durations, duration);
  const withPromo = applyPromo(base.total, promo);
  return { ...base, promoDiscount: withPromo.discount, total: withPromo.total };
}

/** Crea la membresía pendiente y su pago pendiente (online o en recepción). */
export async function createPendingMembership(tenant: Tenant, opts: { userId: string; planId: string; duration: Duration; promoCode?: string | null; method: "mercadopago" | "cash" }) {
  const db = await getDb();
  const [plan] = await db.select().from(s.plans).where(and(eq(s.plans.id, opts.planId), eq(s.plans.tenantId, tenant.id), eq(s.plans.active, true)));
  if (!plan) throw new Error("El plan no existe o no está disponible.");
  if (!plan.durations[opts.duration]?.enabled) throw new Error("Esa duración no está disponible para el plan.");
  let promo: typeof s.promotions.$inferSelect | null = null;
  if (opts.promoCode) {
    const r = await findPromotion(tenant, opts.promoCode, plan.id);
    if (r.error) throw new Error(r.error);
    promo = r.promo;
  }
  const q = quote(plan, opts.duration, promo);
  const { active } = await currentMembership(tenant, opts.userId);
  const today = todayIn(tenant.settings.timezone);
  const startsAt = active ? addDays(active.m.endsAt, 1) : today;
  const endsAt = addDays(addMonths(startsAt, DURATION_MONTHS[opts.duration]), -1);

  // Cancela pendientes anteriores sin pagar (evita duplicados).
  const oldPending = await db
    .select({ id: s.memberships.id })
    .from(s.memberships)
    .where(and(eq(s.memberships.tenantId, tenant.id), eq(s.memberships.userId, opts.userId), eq(s.memberships.status, "pending")));
  for (const o of oldPending) {
    await db.update(s.memberships).set({ status: "cancelled" }).where(eq(s.memberships.id, o.id));
    await db.update(s.payments).set({ status: "rejected", notes: "Reemplazado por un nuevo pedido" }).where(and(eq(s.payments.membershipId, o.id), eq(s.payments.status, "pending")));
  }

  const [membership] = await db
    .insert(s.memberships)
    .values({ tenantId: tenant.id, userId: opts.userId, planId: plan.id, duration: opts.duration, status: "pending", startsAt, endsAt })
    .returning();
  const [payment] = await db
    .insert(s.payments)
    .values({
      tenantId: tenant.id,
      userId: opts.userId,
      membershipId: membership.id,
      planId: plan.id,
      duration: opts.duration,
      amountCents: q.total,
      currency: tenant.settings.currency,
      method: opts.method,
      status: "pending",
      promotionCode: promo?.code ?? null,
      notes: opts.method === "cash" ? "Pago en recepción" : null,
    })
    .returning();
  return { plan, membership, payment, quote: q, title: `${plan.name} · ${DURATION_LABEL[opts.duration]} — ${tenant.settings.brand.name}` };
}

/** Aprueba un pago y activa su membresía (idempotente). */
export async function approvePayment(tenant: Tenant, paymentId: string, opts: { actorId?: string | null; providerRef?: string | null; method?: "mercadopago" | "cash" | "transfer" | "card" | "other" } = {}) {
  const db = await getDb();
  const [payment] = await db.select().from(s.payments).where(and(eq(s.payments.id, paymentId), eq(s.payments.tenantId, tenant.id)));
  if (!payment) throw new Error("Pago inexistente.");
  if (payment.status === "approved") return { already: true, payment };
  await db
    .update(s.payments)
    .set({ status: "approved", approvedAt: new Date(), providerRef: opts.providerRef ?? payment.providerRef, method: opts.method ?? payment.method, recordedById: opts.actorId ?? payment.recordedById })
    .where(eq(s.payments.id, payment.id));
  if (payment.membershipId) {
    const [m] = await db.select().from(s.memberships).where(eq(s.memberships.id, payment.membershipId));
    if (m && m.status !== "active") {
      // Si se paga tarde, la membresía arranca el día del pago.
      const today = todayIn(tenant.settings.timezone);
      const startsAt = m.startsAt < today ? today : m.startsAt;
      const endsAt = startsAt === m.startsAt ? m.endsAt : addDays(addMonths(startsAt, DURATION_MONTHS[m.duration]), -1);
      await db.update(s.memberships).set({ status: "active", startsAt, endsAt }).where(eq(s.memberships.id, m.id));
    }
  }
  if (payment.promotionCode) {
    await db
      .update(s.promotions)
      .set({ redemptions: sql`${s.promotions.redemptions} + 1` })
      .where(and(eq(s.promotions.tenantId, tenant.id), eq(s.promotions.code, payment.promotionCode)));
  }
  await audit({ tenantId: tenant.id, actorId: opts.actorId ?? null, action: "payment.approved", entity: "payment", entityId: payment.id, meta: { amountCents: payment.amountCents, method: opts.method ?? payment.method } });
  await notify({
    tenant,
    userId: payment.userId,
    type: "payment_approved",
    title: "Pago acreditado",
    body: `Recibimos tu pago de ${formatMoney(payment.amountCents, payment.currency, tenant.settings.locale)}. Tu membresía está activa.`,
    link: "/app/membresia",
    dedupeKey: `payment:${payment.id}`,
  });
  return { already: false, payment };
}

export async function rejectPayment(tenant: Tenant, paymentId: string, status: "rejected" | "refunded", providerRef?: string | null) {
  const db = await getDb();
  const [payment] = await db.select().from(s.payments).where(and(eq(s.payments.id, paymentId), eq(s.payments.tenantId, tenant.id)));
  if (!payment || payment.status === status) return;
  await db.update(s.payments).set({ status, providerRef: providerRef ?? payment.providerRef }).where(eq(s.payments.id, payment.id));
  if (payment.membershipId && (status === "refunded" || payment.status === "pending")) {
    await db.update(s.memberships).set({ status: "cancelled" }).where(eq(s.memberships.id, payment.membershipId));
  }
}

/** Membresías que vencen en N días (para recordatorios). */
export async function expiringMemberships(tenant: Tenant, inDays: number) {
  const db = await getDb();
  const target = addDays(todayIn(tenant.settings.timezone), inDays);
  return db
    .select({ m: s.memberships, user: s.users, plan: s.plans })
    .from(s.memberships)
    .innerJoin(s.users, eq(s.users.id, s.memberships.userId))
    .innerJoin(s.plans, eq(s.plans.id, s.memberships.planId))
    .where(and(eq(s.memberships.tenantId, tenant.id), eq(s.memberships.status, "active"), eq(s.memberships.endsAt, target)));
}

