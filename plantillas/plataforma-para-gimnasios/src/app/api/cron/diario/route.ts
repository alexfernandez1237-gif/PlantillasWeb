import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { and, eq, inArray, lt } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import { effectiveFeatures } from "@/lib/features";
import { todayIn } from "@/lib/dates";
import { storage } from "@/lib/storage";
import { generateClassSessions } from "@/seed/class-sessions";
import { expiringMemberships } from "@/server/memberships";
import { notify } from "@/server/notify";
import type { Tenant } from "@/server/tenant";

/**
 * Tarea diaria (Vercel Cron, cron de Linux, GitHub Actions…):
 *   curl -H "Authorization: Bearer $CRON_SECRET" https://TU-DOMINIO/api/cron/diario
 *  1. Genera las clases de las próximas 3 semanas en todos los gimnasios.
 *  2. Marca como vencidas las membresías terminadas.
 *  3. Avisa a los socios cuya membresía vence en 7 días y en 1 día.
 *  4. Borra las copias de la demo que vencieron (con sus fotos de ejemplo).
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  if (!secret || auth.length !== expected.length || !timingSafeEqual(Buffer.from(auth), Buffer.from(expected))) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const db = await getDb();
  const tenants = await db.select().from(s.tenants).where(eq(s.tenants.status, "active"));
  const report: Record<string, unknown> = {};
  for (const row of tenants) {
    const tenant: Tenant = { ...row, features: effectiveFeatures(row.tier, row.features) };
    const today = todayIn(tenant.settings.timezone);
    await generateClassSessions(db, { tenantId: tenant.id, timezone: tenant.settings.timezone, from: today, days: 21 });
    const expired = await db.update(s.memberships).set({ status: "expired" }).where(and(eq(s.memberships.tenantId, tenant.id), eq(s.memberships.status, "active"), lt(s.memberships.endsAt, today))).returning({ id: s.memberships.id });
    let reminders = 0;
    for (const days of [7, 1]) {
      for (const x of await expiringMemberships(tenant, days)) {
        const n = await notify({ tenant, userId: x.user.id, type: "membership_expiring", title: days === 1 ? "Tu membresía vence mañana" : "Tu membresía vence en 7 días", body: `Tu plan ${x.plan.name} vence el ${x.m.endsAt}. Renovalo desde la app para no perder tus reservas.`, link: "/app/membresia", dedupeKey: `expiring:${x.m.id}:${days}` });
        if (n) reminders++;
      }
    }
    report[tenant.slug] = { expired: expired.length, reminders };
  }
  // Limpieza de visitantes de la demo vencidos
  const old = await db.select({ id: s.users.id }).from(s.users).where(and(eq(s.users.isDemo, true), lt(s.users.demoExpiresAt, new Date())));
  if (old.length) {
    const ids = old.map((o) => o.id);
    const photos = await db.select({ key: s.progressPhotos.storageKey }).from(s.progressPhotos).where(inArray(s.progressPhotos.userId, ids));
    for (const p of photos) await storage().remove(p.key).catch(() => undefined);
    // Los pagos de la demo se borran junto con el usuario (no son pagos reales).
    await db.delete(s.users).where(inArray(s.users.id, ids));
  }
  return NextResponse.json({ ok: true, tenants: report, demoUsersRemoved: old.length });
}
