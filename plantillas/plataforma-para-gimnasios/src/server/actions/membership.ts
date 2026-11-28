"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema as s } from "@/db";
import { requireMember } from "@/server/access";
import { audit } from "@/server/audit";

/** El socio cancela un pedido de membresía que todavía no pagó. */
export async function cancelPendingMembershipAction(fd: FormData) {
  const { user, tenant } = await requireMember();
  const id = z.string().uuid().parse(fd.get("id"));
  const db = await getDb();
  const [m] = await db.select().from(s.memberships).where(and(eq(s.memberships.id, id), eq(s.memberships.tenantId, tenant.id), eq(s.memberships.userId, user.id), eq(s.memberships.status, "pending")));
  if (!m) return;
  await db.update(s.memberships).set({ status: "cancelled" }).where(eq(s.memberships.id, m.id));
  await db.update(s.payments).set({ status: "rejected", notes: "Cancelado por el socio" }).where(and(eq(s.payments.membershipId, m.id), eq(s.payments.status, "pending")));
  await audit({ tenantId: tenant.id, actorId: user.id, action: "membership.pending_cancelled", entity: "membership", entityId: m.id });
  revalidatePath("/app/membresia");
}
