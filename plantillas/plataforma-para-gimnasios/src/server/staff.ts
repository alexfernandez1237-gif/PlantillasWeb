import "server-only";
import { assertUser, isAdmin, requireUser, type Role } from "@/server/auth";
import { UserError } from "@/server/errors";
import type { Tenant } from "@/server/tenant";

const STAFF: Role[] = ["trainer", "admin", "owner"];
const ADMINS: Role[] = ["admin", "owner"];

/** Páginas del panel: staff (entrenador, administración o dueño). */
export const requireStaffPage = () => requireUser(STAFF);
export const requireAdminPage = () => requireUser(ADMINS);

/** Server Actions del panel: lanzan error en vez de redirigir. */
export async function staffCtx() {
  return assertUser(STAFF);
}
export async function adminCtx() {
  return assertUser(ADMINS);
}
export async function ownerCtx() {
  return assertUser(["owner"]);
}
export { isAdmin };

/**
 * En la demo pública el panel es compartido por todos los visitantes: los cambios de marca,
 * contenido y configuración se pueden previsualizar pero no guardar.
 */
export function demoGuard(tenant: Tenant, what = "esta configuración") {
  if (tenant.isDemo && (process.env.DEMO_MODE ?? "on") !== "off") throw new UserError(`En la demo pública no se puede guardar ${what} (la ven todos los visitantes). En tu instalación funciona normalmente.`);
}
