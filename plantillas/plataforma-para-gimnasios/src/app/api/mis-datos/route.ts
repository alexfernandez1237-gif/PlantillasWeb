import { NextResponse } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import { getSession } from "@/server/auth";

/** Exportación de los datos personales del usuario logueado (sin contraseñas ni archivos). */
export async function GET() {
  const session = await getSession();
  if (!session) return new NextResponse("No autorizado", { status: 401 });
  const { user, tenant } = session;
  const db = await getDb();
  const own = <T extends { tenantId: unknown; userId: unknown }>(t: T) => and(eq(t.tenantId as never, tenant.id), eq(t.userId as never, user.id));
  const [weights, measurements, assessments, goals, workouts, bookings, memberships, payments, photos, notifications] = await Promise.all([
    db.select().from(s.weightEntries).where(own(s.weightEntries)),
    db.select().from(s.measurements).where(own(s.measurements)),
    db.select().from(s.bodyAssessments).where(own(s.bodyAssessments)),
    db.select().from(s.goals).where(own(s.goals)),
    db.select().from(s.workoutSessions).where(own(s.workoutSessions)),
    db.select().from(s.classBookings).where(own(s.classBookings)),
    db.select().from(s.memberships).where(own(s.memberships)),
    db.select().from(s.payments).where(own(s.payments)),
    db.select({ id: s.progressPhotos.id, date: s.progressPhotos.date, pose: s.progressPhotos.pose }).from(s.progressPhotos).where(own(s.progressPhotos)),
    db.select().from(s.notifications).where(own(s.notifications)),
  ]);
  const sets = workouts.length ? await db.select().from(s.workoutSets).where(and(eq(s.workoutSets.tenantId, tenant.id), inArray(s.workoutSets.sessionId, workouts.map((w) => w.id)))) : [];
  const { passwordHash: _ph, ...profile } = user;
  const body = JSON.stringify({ exportedAt: new Date().toISOString(), gym: tenant.settings.brand.name, profile, weights, measurements, assessments, goals, workouts, workoutSets: sets, bookings, memberships, payments, photos, notifications }, null, 2);
  return new NextResponse(body, { headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="mis-datos-${tenant.slug}.json"`, "Cache-Control": "no-store" } });
}
