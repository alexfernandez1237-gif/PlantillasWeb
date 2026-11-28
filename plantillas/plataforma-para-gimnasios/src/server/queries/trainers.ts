import "server-only";
import { and, eq, gte, inArray } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import type { Tenant } from "@/server/tenant";
import { buildSlots } from "@/lib/slots";

export async function getTrainerSlots(tenant: Tenant, trainerId: string, from: string, days: number) {
  const db = await getDb();
  const [profile] = await db.select().from(s.trainerProfiles).where(and(eq(s.trainerProfiles.userId, trainerId), eq(s.trainerProfiles.tenantId, tenant.id), eq(s.trainerProfiles.bookable, true)));
  if (!profile) return null;
  const [availability, busy, classes] = await Promise.all([
    db.select().from(s.trainerAvailability).where(and(eq(s.trainerAvailability.tenantId, tenant.id), eq(s.trainerAvailability.trainerId, trainerId))),
    db
      .select({ startsAt: s.trainerAppointments.startsAt, endsAt: s.trainerAppointments.endsAt })
      .from(s.trainerAppointments)
      .where(and(eq(s.trainerAppointments.tenantId, tenant.id), eq(s.trainerAppointments.trainerId, trainerId), inArray(s.trainerAppointments.status, ["requested", "confirmed"]), gte(s.trainerAppointments.endsAt, new Date()))),
    // Las clases que dicta también ocupan su agenda.
    db
      .select({ startsAt: s.classSessions.startsAt, endsAt: s.classSessions.endsAt })
      .from(s.classSessions)
      .where(and(eq(s.classSessions.tenantId, tenant.id), eq(s.classSessions.trainerId, trainerId), eq(s.classSessions.status, "scheduled"), gte(s.classSessions.endsAt, new Date()))),
  ]);
  const slots = buildSlots({ availability, busy: [...busy, ...classes], from, days, minutes: profile.sessionMinutes, timezone: tenant.settings.timezone });
  return { profile, slots };
}
