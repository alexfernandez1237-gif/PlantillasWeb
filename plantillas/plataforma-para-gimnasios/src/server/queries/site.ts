import "server-only";
import { and, asc, eq, gte, isNull, lte, or } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import type { Tenant } from "@/server/tenant";

export async function getPlans(tenant: Tenant, opts: { includeInactive?: boolean } = {}) {
  const db = await getDb();
  const rows = await db.select().from(s.plans).where(opts.includeInactive ? eq(s.plans.tenantId, tenant.id) : and(eq(s.plans.tenantId, tenant.id), eq(s.plans.active, true))).orderBy(asc(s.plans.sort), asc(s.plans.monthlyPriceCents));
  return rows;
}

/** Promociones vigentes visibles en el sitio. */
export async function getSitePromotions(tenant: Tenant) {
  const db = await getDb();
  const now = new Date();
  return db
    .select()
    .from(s.promotions)
    .where(
      and(
        eq(s.promotions.tenantId, tenant.id),
        eq(s.promotions.active, true),
        eq(s.promotions.showOnSite, true),
        or(isNull(s.promotions.startsAt), lte(s.promotions.startsAt, now)),
        or(isNull(s.promotions.endsAt), gte(s.promotions.endsAt, now)),
      ),
    );
}

export async function getClassCatalog(tenant: Tenant) {
  const db = await getDb();
  const [types, schedules, trainers] = await Promise.all([
    db.select().from(s.classTypes).where(and(eq(s.classTypes.tenantId, tenant.id), eq(s.classTypes.active, true))).orderBy(asc(s.classTypes.name)),
    db
      .select({ schedule: s.classSchedules, trainerName: s.users.name })
      .from(s.classSchedules)
      .leftJoin(s.users, eq(s.users.id, s.classSchedules.trainerId))
      .where(and(eq(s.classSchedules.tenantId, tenant.id), eq(s.classSchedules.active, true)))
      .orderBy(asc(s.classSchedules.weekday), asc(s.classSchedules.startTime)),
    getTrainers(tenant),
  ]);
  return { types, schedules, trainers };
}

export async function getTrainers(tenant: Tenant) {
  const db = await getDb();
  return db
    .select({ id: s.users.id, name: s.users.name, profile: s.trainerProfiles })
    .from(s.trainerProfiles)
    .innerJoin(s.users, eq(s.users.id, s.trainerProfiles.userId))
    .where(and(eq(s.trainerProfiles.tenantId, tenant.id), eq(s.users.status, "active")))
    .orderBy(asc(s.trainerProfiles.sort));
}
