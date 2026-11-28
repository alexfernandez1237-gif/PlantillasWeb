import "server-only";
import { and, asc, desc, eq, gte, inArray, lt, lte, sql } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import type { Tenant } from "@/server/tenant";
import { addDays, addMonths, todayIn, zonedToUtc } from "@/lib/dates";
import { tzSql } from "@/server/queries/member";

export async function getDashboard(tenant: Tenant) {
  const db = await getDb();
  const tz = tenant.settings.timezone;
  const today = todayIn(tz);
  const monthStart = `${today.slice(0, 7)}-01`;
  const since12 = zonedToUtc(addMonths(monthStart, -11), "00:00", tz);
  const tzs = tzSql(tz);
  const month = (col: unknown) => sql<string>`to_char((${col} at time zone ${tzs}), 'YYYY-MM')`;

  const [activeRows, revenue, signups, checkins, pendingPayments, expiring, planDist, endedRecently, upcomingSessions] = await Promise.all([
    db
      .select({ userId: s.memberships.userId })
      .from(s.memberships)
      .innerJoin(s.users, eq(s.users.id, s.memberships.userId))
      .where(and(eq(s.memberships.tenantId, tenant.id), eq(s.memberships.status, "active"), lte(s.memberships.startsAt, today), gte(s.memberships.endsAt, today), eq(s.users.status, "active"))),
    db
      .select({ month: month(s.payments.approvedAt), total: sql<number>`sum(${s.payments.amountCents})::bigint`, n: sql<number>`count(*)::int` })
      .from(s.payments)
      .where(and(eq(s.payments.tenantId, tenant.id), eq(s.payments.status, "approved"), gte(s.payments.approvedAt, since12)))
      .groupBy(month(s.payments.approvedAt)),
    db
      .select({ month: month(s.users.createdAt), n: sql<number>`count(*)::int` })
      .from(s.users)
      .where(and(eq(s.users.tenantId, tenant.id), eq(s.users.role, "member"), gte(s.users.createdAt, since12)))
      .groupBy(month(s.users.createdAt)),
    db
      .select({ date: sql<string>`to_char((${s.checkIns.at} at time zone ${tzs})::date, 'YYYY-MM-DD')`, n: sql<number>`count(*)::int` })
      .from(s.checkIns)
      .where(and(eq(s.checkIns.tenantId, tenant.id), gte(s.checkIns.at, zonedToUtc(addDays(today, -29), "00:00", tz))))
      .groupBy(sql`1`),
    db
      .select({ p: s.payments, user: s.users.name, plan: s.plans.name })
      .from(s.payments)
      .innerJoin(s.users, eq(s.users.id, s.payments.userId))
      .leftJoin(s.plans, eq(s.plans.id, s.payments.planId))
      .where(and(eq(s.payments.tenantId, tenant.id), eq(s.payments.status, "pending")))
      .orderBy(desc(s.payments.createdAt))
      .limit(8),
    db
      .select({ m: s.memberships, user: s.users, plan: s.plans.name })
      .from(s.memberships)
      .innerJoin(s.users, eq(s.users.id, s.memberships.userId))
      .innerJoin(s.plans, eq(s.plans.id, s.memberships.planId))
      .where(and(eq(s.memberships.tenantId, tenant.id), eq(s.memberships.status, "active"), gte(s.memberships.endsAt, today), lte(s.memberships.endsAt, addDays(today, 7))))
      .orderBy(asc(s.memberships.endsAt))
      .limit(10),
    db
      .select({ plan: s.plans.name, sort: s.plans.sort, price: s.plans.monthlyPriceCents, n: sql<number>`count(*)::int` })
      .from(s.memberships)
      .innerJoin(s.plans, eq(s.plans.id, s.memberships.planId))
      .where(and(eq(s.memberships.tenantId, tenant.id), eq(s.memberships.status, "active"), lte(s.memberships.startsAt, today), gte(s.memberships.endsAt, today)))
      .groupBy(s.plans.name, s.plans.sort, s.plans.monthlyPriceCents),
    db
      .select({ userId: s.memberships.userId, endsAt: s.memberships.endsAt })
      .from(s.memberships)
      .where(and(eq(s.memberships.tenantId, tenant.id), inArray(s.memberships.status, ["active", "expired"]), gte(s.memberships.endsAt, addDays(today, -60)), lt(s.memberships.endsAt, today))),
    db
      .select({ type: s.classTypes.name, capacity: s.classSessions.capacity, booked: sql<number>`(select count(*)::int from ${s.classBookings} b where b.session_id = ${sql.raw('"class_sessions"."id"')} and b.status in ('booked','attended'))` })
      .from(s.classSessions)
      .innerJoin(s.classTypes, eq(s.classTypes.id, s.classSessions.classTypeId))
      .where(and(eq(s.classSessions.tenantId, tenant.id), eq(s.classSessions.status, "scheduled"), gte(s.classSessions.startsAt, new Date()), lt(s.classSessions.startsAt, new Date(Date.now() + 7 * 86_400_000)))),
  ]);

  // Renovación: de las membresías que terminaron en los últimos 60 días, cuántas tienen una posterior.
  let renewed = 0;
  if (endedRecently.length) {
    const later = await db
      .select({ userId: s.memberships.userId, startsAt: s.memberships.startsAt })
      .from(s.memberships)
      .where(and(eq(s.memberships.tenantId, tenant.id), inArray(s.memberships.status, ["active", "expired"]), inArray(s.memberships.userId, endedRecently.map((e) => e.userId))));
    renewed = endedRecently.filter((e) => later.some((l) => l.userId === e.userId && l.startsAt > e.endsAt)).length;
  }
  const occByType = new Map<string, { cap: number; booked: number }>();
  for (const x of upcomingSessions) {
    const o = occByType.get(x.type) ?? { cap: 0, booked: 0 };
    o.cap += x.capacity;
    o.booked += Number(x.booked);
    occByType.set(x.type, o);
  }
  const months = Array.from({ length: 12 }, (_, i) => addMonths(monthStart, i - 11).slice(0, 7));
  const revMap = new Map(revenue.map((r) => [r.month, Number(r.total)]));
  const sigMap = new Map(signups.map((r) => [r.month, r.n]));
  const totalCap = upcomingSessions.reduce((a, x) => a + x.capacity, 0);
  const totalBooked = upcomingSessions.reduce((a, x) => a + Number(x.booked), 0);
  return {
    today,
    activeMembers: new Set(activeRows.map((r) => r.userId)).size,
    revenueByMonth: months.map((m) => ({ month: m, cents: revMap.get(m) ?? 0 })),
    signupsByMonth: months.map((m) => ({ month: m, n: sigMap.get(m) ?? 0 })),
    checkinsByDay: Array.from({ length: 30 }, (_, i) => addDays(today, i - 29)).map((d) => ({ date: d, n: checkins.find((c) => c.date === d)?.n ?? 0 })),
    pendingPayments,
    expiring,
    planDist: planDist.sort((a, b) => a.price - b.price),
    renewalRate: endedRecently.length ? renewed / endedRecently.length : null,
    endedCount: endedRecently.length,
    occupancy: totalCap ? totalBooked / totalCap : null,
    occByType: [...occByType.entries()].map(([type, o]) => ({ type, pct: o.cap ? o.booked / o.cap : 0, booked: o.booked, cap: o.cap })).sort((a, b) => b.pct - a.pct),
  };
}
