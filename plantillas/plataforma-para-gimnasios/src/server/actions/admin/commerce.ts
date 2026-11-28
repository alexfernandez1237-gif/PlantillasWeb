"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema as s } from "@/db";
import { adminCtx, demoGuard } from "@/server/staff";
import { safe, UserError } from "@/server/errors";
import { audit } from "@/server/audit";
import { zonedToUtc } from "@/lib/dates";
import type { ActionState } from "@/components/ui/form";

const st = async (fn: () => Promise<string>): Promise<ActionState> => {
  const r = await safe(fn);
  return r.ok ? { ok: true, message: r.data } : { ok: false, error: r.error };
};
const money = z.preprocess((v) => Number(String(v ?? "").replace(/\./g, "").replace(",", ".")), z.number().min(0).max(100_000_000));
const pct = z.coerce.number().int().min(0).max(90);
const on = (fd: FormData, k: string) => fd.get(k) === "on";

export async function savePlanAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  return st(async () => {
    const { user, tenant } = await adminCtx();
    demoGuard(tenant, "los planes");
    const d = z
      .object({
        id: z.union([z.string().uuid(), z.literal("")]),
        name: z.string().trim().min(2).max(40),
        tagline: z.string().trim().max(120),
        price: money,
        qDisc: pct,
        aDisc: pct,
        sort: z.coerce.number().int().min(0).max(99),
        benefits: z.string().max(2000),
        classes: z.enum(["none", "selected", "all"]),
        trainer: z.coerce.number().int().min(0).max(20),
        guests: z.coerce.number().int().min(0).max(20),
        renewalNote: z.string().trim().max(200),
      })
      .parse(Object.fromEntries(fd));
    const values = {
      name: d.name,
      tagline: d.tagline,
      monthlyPriceCents: Math.round(d.price * 100),
      durations: { monthly: { enabled: on(fd, "mEnabled"), discountPct: 0 }, quarterly: { enabled: on(fd, "qEnabled"), discountPct: d.qDisc }, annual: { enabled: on(fd, "aEnabled"), discountPct: d.aDisc } },
      benefits: d.benefits.split("\n").map((b) => b.trim()).filter(Boolean).slice(0, 12),
      entitlements: { routines: on(fd, "routines"), progress: on(fd, "progress"), classes: d.classes, assessments: on(fd, "assessments"), trainerSessionsPerMonth: d.trainer, guestPasses: d.guests },
      featured: on(fd, "featured"),
      active: on(fd, "active"),
      sort: d.sort,
      renewalNote: d.renewalNote,
    };
    if (!values.durations.monthly.enabled && !values.durations.quarterly.enabled && !values.durations.annual.enabled) throw new UserError("Habilitá al menos una duración.");
    const db = await getDb();
    if (d.id) {
      const r = await db.update(s.plans).set(values).where(and(eq(s.plans.id, d.id), eq(s.plans.tenantId, tenant.id))).returning({ id: s.plans.id });
      if (!r.length) throw new UserError("Plan no encontrado.");
    } else await db.insert(s.plans).values({ tenantId: tenant.id, ...values });
    await audit({ tenantId: tenant.id, actorId: user.id, action: d.id ? "plan.updated" : "plan.created", entity: "plan", entityId: d.id || null, meta: { name: d.name, priceCents: values.monthlyPriceCents } });
    revalidatePath("/admin/planes");
    revalidatePath("/membresias");
    return d.id ? "Plan actualizado." : "Plan creado.";
  });
}

export async function savePromotionAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  return st(async () => {
    const { user, tenant } = await adminCtx();
    demoGuard(tenant, "las promociones");
    const d = z
      .object({
        id: z.union([z.string().uuid(), z.literal("")]),
        code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,20}$/, "El código lleva de 3 a 20 letras o números, sin espacios."),
        title: z.string().trim().min(3).max(80),
        description: z.string().trim().max(200),
        kind: z.enum(["percent", "fixed"]),
        value: money,
        startsAt: z.string().optional(),
        endsAt: z.string().optional(),
        maxRedemptions: z.string().optional(),
      })
      .parse(Object.fromEntries(fd));
    if (d.kind === "percent" && (d.value <= 0 || d.value > 90)) throw new UserError("El porcentaje tiene que estar entre 1 y 90.");
    const tz = tenant.settings.timezone;
    const date = (v?: string) => (v ? zonedToUtc(v, "00:00", tz) : null);
    const values = {
      code: d.code,
      title: d.title,
      description: d.description,
      kind: d.kind,
      value: d.kind === "percent" ? Math.round(d.value) : Math.round(d.value * 100),
      startsAt: date(d.startsAt),
      endsAt: d.endsAt ? zonedToUtc(d.endsAt, "23:59", tz) : null,
      maxRedemptions: d.maxRedemptions ? Math.max(1, Number(d.maxRedemptions)) : null,
      showOnSite: on(fd, "showOnSite"),
      active: on(fd, "active"),
    };
    const db = await getDb();
    try {
      if (d.id) await db.update(s.promotions).set(values).where(and(eq(s.promotions.id, d.id), eq(s.promotions.tenantId, tenant.id)));
      else await db.insert(s.promotions).values({ tenantId: tenant.id, ...values });
    } catch (err) {
      if (String((err as { code?: string }).code) === "23505") throw new UserError("Ya existe una promoción con ese código.");
      throw err;
    }
    await audit({ tenantId: tenant.id, actorId: user.id, action: d.id ? "promotion.updated" : "promotion.created", entity: "promotion", entityId: d.id || null, meta: { code: d.code } });
    revalidatePath("/admin/planes");
    return d.id ? "Promoción actualizada." : "Promoción creada.";
  });
}

export async function markWithdrawalProcessedAction(fd: FormData) {
  const { user, tenant } = await adminCtx();
  const id = z.string().uuid().parse(fd.get("id"));
  const db = await getDb();
  await db.update(s.withdrawalRequests).set({ status: "processed", processedAt: new Date() }).where(and(eq(s.withdrawalRequests.id, id), eq(s.withdrawalRequests.tenantId, tenant.id)));
  await audit({ tenantId: tenant.id, actorId: user.id, action: "withdrawal.processed", entity: "withdrawal_request", entityId: id });
  revalidatePath("/admin/pagos");
}
