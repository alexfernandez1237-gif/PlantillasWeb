import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import { getTenant, type Tenant } from "./tenant";

export const SESSION_COOKIE = "gym_session";
const SESSION_DAYS = 30;

export type Role = "member" | "trainer" | "admin" | "owner";
export type SessionUser = typeof s.users.$inferSelect;

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: string, tenantId: string) {
  const db = await getDb();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  const ua = (await headers()).get("user-agent")?.slice(0, 200) ?? null;
  await db.insert(s.sessions).values({ id: hashToken(token), userId, tenantId, expiresAt, userAgent: ua });
  await db.update(s.users).set({ lastLoginAt: new Date() }).where(eq(s.users.id, userId));
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && !process.env.APP_URL?.startsWith("http://"),
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

/** Sesión actual (o null). Verifica que la sesión pertenezca al gimnasio del dominio. */
export const getSession = cache(async (): Promise<{ user: SessionUser; tenant: Tenant } | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const tenant = await getTenant();
  const db = await getDb();
  const [row] = await db
    .select({ session: s.sessions, user: s.users })
    .from(s.sessions)
    .innerJoin(s.users, eq(s.users.id, s.sessions.userId))
    .where(and(eq(s.sessions.id, hashToken(token)), gt(s.sessions.expiresAt, new Date())))
    .limit(1);
  if (!row) return null;
  // Aislamiento entre gimnasios: una sesión de otro gimnasio no sirve acá.
  if (row.session.tenantId !== tenant.id || row.user.tenantId !== tenant.id) return null;
  if (row.user.status !== "active") return null;
  if (row.user.isDemo && row.user.demoExpiresAt && row.user.demoExpiresAt < new Date()) return null;
  // Renovación deslizante
  if (row.session.expiresAt.getTime() - Date.now() < 15 * 86_400_000) {
    await db.update(s.sessions).set({ expiresAt: new Date(Date.now() + SESSION_DAYS * 86_400_000) }).where(eq(s.sessions.id, row.session.id));
  }
  return { user: row.user, tenant };
});

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.delete(s.sessions).where(eq(s.sessions.id, hashToken(token)));
  }
  store.delete(SESSION_COOKIE);
}

const STAFF: Role[] = ["trainer", "admin", "owner"];
const ADMINS: Role[] = ["admin", "owner"];

export function isStaff(role: Role) {
  return STAFF.includes(role);
}
export function isAdmin(role: Role) {
  return ADMINS.includes(role);
}

/** Exige sesión (y opcionalmente un rol). Redirige al ingreso si no hay sesión. */
export async function requireUser(roles?: Role[]) {
  const session = await getSession();
  if (!session) redirect("/ingresar");
  if (roles && !roles.includes(session.user.role)) redirect(isStaff(session.user.role) ? "/admin" : "/app");
  return session;
}

export const requireStaff = () => requireUser(STAFF);
export const requireAdmin = () => requireUser(ADMINS);

/** Para Server Actions y rutas API: no redirige, lanza un error si no hay permiso. */
export async function assertUser(roles?: Role[]) {
  const session = await getSession();
  if (!session) throw new AuthError("Tu sesión venció. Volvé a ingresar.");
  if (roles && !roles.includes(session.user.role)) throw new AuthError("No tenés permiso para hacer esto.");
  return session;
}

export class AuthError extends Error {}
