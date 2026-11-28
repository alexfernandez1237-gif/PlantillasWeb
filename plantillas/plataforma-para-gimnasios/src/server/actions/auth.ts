"use server";

import { createHash, randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { and, eq, gt, isNull } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema as s } from "@/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession, destroySession, getSession, isStaff } from "@/server/auth";
import { demoEnabled, getTenant } from "@/server/tenant";
import { clearRateLimit, rateLimit } from "@/server/rate-limit";
import { clientIp, safeNext } from "@/server/request";
import { audit } from "@/server/audit";
import { appUrl, emailConfigured, emailLayout, sendEmail } from "@/server/notify";
import type { ActionState } from "@/components/ui/form";
import { generateMemberHistory } from "@/seed/member-history";

const email = z.string().trim().toLowerCase().email("Ingresá un email válido.").max(160);
const password = z.string().min(8, "La contraseña debe tener al menos 8 caracteres.").max(200);

function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const k = String(issue.path[0] ?? "form");
    if (!out[k]) out[k] = issue.message;
  }
  return out;
}

let dummy: Promise<string> | null = null;
const dummyHash = () => (dummy ??= hashPassword(randomBytes(16).toString("hex")));

// ── Ingreso ─────────────────────────────────────────────────────────────────
export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = z.object({ email, password: z.string().min(1, "Ingresá tu contraseña.") }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: "Revisá los datos.", fieldErrors: fieldErrors(parsed.error) };
  const tenant = await getTenant();
  const ip = await clientIp();
  const key = `login:${tenant.id}:${ip}:${parsed.data.email}`;
  const rl = rateLimit(key, 6, 10 * 60_000);
  if (!rl.ok) return { ok: false, error: `Demasiados intentos. Probá de nuevo en ${Math.ceil(rl.retryAfterSec / 60)} min.` };

  const db = await getDb();
  const [user] = await db.select().from(s.users).where(and(eq(s.users.tenantId, tenant.id), eq(s.users.email, parsed.data.email))).limit(1);
  // Siempre se verifica un hash (aunque el usuario no exista) para no revelar qué emails están registrados.
  const ok = await verifyPassword(parsed.data.password, user?.passwordHash ?? (await dummyHash()));
  if (!user || !ok) return { ok: false, error: "Email o contraseña incorrectos." };
  if (user.status !== "active") return { ok: false, error: "Tu cuenta está suspendida. Acercate a recepción." };
  clearRateLimit(key);
  await createSession(user.id, tenant.id);
  await audit({ tenantId: tenant.id, actorId: user.id, action: "auth.login", entity: "user", entityId: user.id, meta: { ip } });
  redirect(safeNext(formData.get("next"), isStaff(user.role) ? "/admin" : "/app"));
}

// ── Registro ────────────────────────────────────────────────────────────────
export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const schema = z.object({
    name: z.string().trim().min(2, "Ingresá tu nombre.").max(80),
    email,
    password,
    phone: z.string().trim().max(40).optional(),
    terms: z.literal("on", { message: "Tenés que aceptar los términos y la política de privacidad." }),
  });
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: "Revisá los datos.", fieldErrors: fieldErrors(parsed.error) };
  const tenant = await getTenant();
  const ip = await clientIp();
  if (!rateLimit(`register:${tenant.id}:${ip}`, 5, 60 * 60_000).ok) return { ok: false, error: "Demasiados registros desde esta conexión. Probá más tarde." };

  const db = await getDb();
  const [exists] = await db.select({ id: s.users.id }).from(s.users).where(and(eq(s.users.tenantId, tenant.id), eq(s.users.email, parsed.data.email)));
  if (exists) return { ok: false, error: "Ya existe una cuenta con ese email.", fieldErrors: { email: "Ya existe una cuenta con ese email. Ingresá o recuperá tu contraseña." } };
  const [user] = await db
    .insert(s.users)
    .values({ tenantId: tenant.id, email: parsed.data.email, name: parsed.data.name, phone: parsed.data.phone || null, passwordHash: await hashPassword(parsed.data.password), role: "member", preferences: { email: true, push: false, trainingReminders: true } })
    .returning();
  await createSession(user.id, tenant.id);
  await audit({ tenantId: tenant.id, actorId: user.id, action: "auth.register", entity: "user", entityId: user.id });
  redirect(safeNext(formData.get("next"), "/app?bienvenida=1"));
}

export async function logoutAction() {
  await destroySession();
  redirect("/ingresar");
}

// ── Recuperar contraseña ────────────────────────────────────────────────────
const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");

export async function requestResetAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = z.object({ email }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: "Ingresá un email válido.", fieldErrors: fieldErrors(parsed.error) };
  const tenant = await getTenant();
  const ip = await clientIp();
  if (!rateLimit(`reset:${tenant.id}:${ip}`, 5, 30 * 60_000).ok) return { ok: false, error: "Demasiados pedidos. Probá más tarde." };
  if (!emailConfigured()) {
    return { ok: false, error: "Este gimnasio todavía no configuró el envío de emails. Pedí en recepción que te restablezcan la contraseña." };
  }
  const db = await getDb();
  const [user] = await db.select().from(s.users).where(and(eq(s.users.tenantId, tenant.id), eq(s.users.email, parsed.data.email)));
  if (user && user.status === "active" && !user.isDemo) {
    const token = randomBytes(32).toString("base64url");
    await db.insert(s.passwordResets).values({ id: hashToken(token), userId: user.id, tenantId: tenant.id, expiresAt: new Date(Date.now() + 60 * 60_000) });
    const { html, text } = emailLayout(tenant, {
      title: "Restablecé tu contraseña",
      body: `Hola ${user.name}. Recibimos un pedido para cambiar tu contraseña. El enlace vence en 1 hora. Si no fuiste vos, ignorá este email.`,
      cta: { label: "Elegir nueva contraseña", url: appUrl(`/restablecer/${token}`) },
    });
    await sendEmail({ to: user.email, subject: `Restablecer contraseña — ${tenant.settings.brand.name}`, html, text });
  }
  // Misma respuesta exista o no la cuenta.
  return { ok: true, message: "Si el email está registrado, te enviamos un enlace para restablecer la contraseña." };
}

export async function resetPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = z.object({ token: z.string().min(20).max(100), password }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: "Revisá los datos.", fieldErrors: fieldErrors(parsed.error) };
  const tenant = await getTenant();
  const db = await getDb();
  const [row] = await db
    .select()
    .from(s.passwordResets)
    .where(and(eq(s.passwordResets.id, hashToken(parsed.data.token)), eq(s.passwordResets.tenantId, tenant.id), isNull(s.passwordResets.usedAt), gt(s.passwordResets.expiresAt, new Date())));
  if (!row) return { ok: false, error: "El enlace venció o ya se usó. Pedí uno nuevo." };
  await db.update(s.users).set({ passwordHash: await hashPassword(parsed.data.password) }).where(and(eq(s.users.id, row.userId), eq(s.users.tenantId, tenant.id)));
  await db.update(s.passwordResets).set({ usedAt: new Date() }).where(eq(s.passwordResets.id, row.id));
  // Cierra las demás sesiones abiertas.
  await db.delete(s.sessions).where(eq(s.sessions.userId, row.userId));
  await audit({ tenantId: tenant.id, actorId: row.userId, action: "auth.password_reset", entity: "user", entityId: row.userId });
  await createSession(row.userId, tenant.id);
  redirect("/app");
}

// ── Demo sin cuenta ─────────────────────────────────────────────────────────
export async function demoLoginAction(formData: FormData) {
  const role = String(formData.get("role") ?? "member");
  const tenant = await getTenant();
  if (!demoEnabled(tenant)) redirect("/ingresar");
  const db = await getDb();
  const ip = await clientIp();

  if (role === "admin" || role === "trainer") {
    const emailAddr = role === "admin" ? "admin@apexfitness.example" : "tomas.herrera@apexfitness.example";
    const [user] = await db.select().from(s.users).where(and(eq(s.users.tenantId, tenant.id), eq(s.users.email, emailAddr)));
    if (!user) redirect("/demo?error=sin-datos");
    await createSession(user.id, tenant.id);
    redirect("/admin");
  }

  // Socio: cada visitante recibe su propia copia con historial (vence en 24 h).
  const current = await getSession();
  if (current?.user.isDemo && current.user.role === "member") redirect("/app");
  if (!rateLimit(`demo:${ip}`, 8, 60 * 60_000).ok) redirect("/demo?error=limite");
  const [trainer] = await db.select().from(s.users).where(and(eq(s.users.tenantId, tenant.id), eq(s.users.email, "tomas.herrera@apexfitness.example")));
  const suffix = randomBytes(5).toString("hex");
  const [user] = await db
    .insert(s.users)
    .values({
      tenantId: tenant.id,
      email: `visitante-${suffix}@demo.apexfitness.example`,
      name: "Martina Gómez (demo)",
      passwordHash: await hashPassword(randomBytes(24).toString("base64url")),
      role: "member",
      isDemo: true,
      sharePhotosWithStaff: true,
      demoExpiresAt: new Date(Date.now() + 24 * 60 * 60_000),
      createdAt: new Date(Date.now() - 120 * 86_400_000),
    })
    .returning();
  await generateMemberHistory(db, { tenantId: tenant.id, userId: user.id, seed: parseInt(suffix.slice(0, 6), 16), trainerId: trainer?.id ?? null, timezone: tenant.settings.timezone, accent: tenant.settings.theme.accent });
  await createSession(user.id, tenant.id);
  redirect("/app?demo=1");
}
