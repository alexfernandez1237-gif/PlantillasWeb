import "server-only";
import { cache } from "react";
import { requireUser } from "@/server/auth";
import { currentMembership } from "@/server/memberships";
import type { FeatureKey } from "@/lib/tenant-types";
import { redirect } from "next/navigation";

export type Entitlements = { routines: boolean; progress: boolean; classes: "none" | "selected" | "all"; assessments: boolean; trainerSessionsPerMonth: number; guestPasses: number };
const NONE: Entitlements = { routines: false, progress: true, classes: "none", assessments: false, trainerSessionsPerMonth: 0, guestPasses: 0 };

/** Socio con sesión + membresía vigente + permisos de su plan. */
export const requireMember = cache(async () => {
  const session = await requireUser(["member"]);
  const ms = await currentMembership(session.tenant, session.user.id);
  const ent: Entitlements = ms.active ? ms.active.plan.entitlements : NONE;
  return { ...session, membership: ms, entitlements: ent, hasActive: !!ms.active };
});

/** Corta la página si el gimnasio no tiene habilitada la función. */
export async function requireFeature(key: FeatureKey) {
  const m = await requireMember();
  if (!m.tenant.features[key]) redirect("/app?funcion=no-disponible");
  return m;
}
