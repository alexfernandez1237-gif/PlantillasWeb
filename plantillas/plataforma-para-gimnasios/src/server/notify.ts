import "server-only";
import webpush from "web-push";
import { and, eq } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import type { Tenant } from "./tenant";

/**
 * Notificaciones: siempre quedan en el centro de notificaciones de la app.
 * Email (Resend) y Web Push (VAPID) se envían SOLO si hay credenciales configuradas;
 * si no, el canal queda registrado como "skipped:no-provider" (nunca se simula un envío).
 */

export type ChannelResult = "sent" | "skipped:no-provider" | "skipped:disabled" | "failed";

export function emailConfigured() {
  return !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}
export function pushConfigured() {
  return !!(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

export async function sendEmail(msg: { to: string; subject: string; html: string; text: string; replyTo?: string }): Promise<ChannelResult> {
  if (!emailConfigured()) return "skipped:no-provider";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [msg.to], subject: msg.subject, html: msg.html, text: msg.text, reply_to: msg.replyTo }),
      signal: AbortSignal.timeout(10_000),
    });
    return res.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}

let vapidReady = false;
function ensureVapid() {
  if (vapidReady || !pushConfigured()) return;
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:admin@example.com", process.env.VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);
  vapidReady = true;
}

async function sendPush(tenantId: string, userId: string, payload: { title: string; body: string; link?: string | null }): Promise<ChannelResult> {
  if (!pushConfigured()) return "skipped:no-provider";
  ensureVapid();
  const db = await getDb();
  const subs = await db.select().from(s.pushSubscriptions).where(and(eq(s.pushSubscriptions.tenantId, tenantId), eq(s.pushSubscriptions.userId, userId)));
  if (!subs.length) return "skipped:disabled";
  let sent = 0;
  for (const sub of subs) {
    try {
      await webpush.sendNotification({ endpoint: sub.endpoint, keys: sub.keys }, JSON.stringify(payload), { TTL: 60 * 60 * 12 });
      sent++;
    } catch (err) {
      const code = (err as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await db.delete(s.pushSubscriptions).where(eq(s.pushSubscriptions.id, sub.id));
    }
  }
  return sent ? "sent" : "failed";
}

export function escapeHtml(t: string) {
  return t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export function emailLayout(tenant: Tenant, opts: { title: string; body: string; cta?: { label: string; url: string } }) {
  const t = tenant.settings.theme;
  const name = escapeHtml(tenant.settings.brand.name);
  const html = `<!doctype html><html><body style="margin:0;background:#f4f4f4;font-family:Arial,Helvetica,sans-serif;color:#111">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:14px;overflow:hidden">
<tr><td style="background:${t.bg};padding:22px 28px;color:${t.text};font-weight:800;letter-spacing:.04em">${name}</td></tr>
<tr><td style="padding:28px"><h1 style="margin:0 0 12px;font-size:22px">${escapeHtml(opts.title)}</h1>
<p style="margin:0 0 20px;font-size:15px;line-height:1.55;color:#333">${escapeHtml(opts.body).replace(/\n/g, "<br>")}</p>
${opts.cta ? `<a href="${escapeHtml(opts.cta.url)}" style="display:inline-block;background:${t.accent};color:${t.accentText};padding:12px 20px;border-radius:10px;font-weight:700;text-decoration:none">${escapeHtml(opts.cta.label)}</a>` : ""}
</td></tr><tr><td style="padding:18px 28px;font-size:12px;color:#888;border-top:1px solid #eee">${escapeHtml(tenant.settings.contact.address)} · ${escapeHtml(tenant.settings.contact.city)}</td></tr>
</table></td></tr></table></body></html>`;
  const text = `${opts.title}\n\n${opts.body}${opts.cta ? `\n\n${opts.cta.label}: ${opts.cta.url}` : ""}\n\n— ${tenant.settings.brand.name}`;
  return { html, text };
}

export function appUrl(path = "") {
  return `${(process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "")}${path}`;
}

/** Crea una notificación y la envía por los canales que el socio tenga activos. */
export async function notify(opts: {
  tenant: Tenant;
  userId: string;
  type: string;
  title: string;
  body: string;
  link?: string | null;
  dedupeKey?: string | null;
  email?: boolean;
}) {
  const db = await getDb();
  const [user] = await db.select().from(s.users).where(and(eq(s.users.id, opts.userId), eq(s.users.tenantId, opts.tenant.id)));
  if (!user) return null;
  const channels: Record<string, ChannelResult> = {};
  const prefs = user.preferences ?? {};
  const featureOn = opts.tenant.features.notifications;

  if (opts.email !== false) {
    if (!featureOn || prefs.email === false || user.isDemo) channels.email = "skipped:disabled";
    else {
      const { html, text } = emailLayout(opts.tenant, { title: opts.title, body: opts.body, cta: opts.link ? { label: "Abrir", url: appUrl(opts.link) } : undefined });
      channels.email = await sendEmail({ to: user.email, subject: opts.title, html, text });
    }
  }
  if (!featureOn || prefs.push === false || user.isDemo) channels.push = "skipped:disabled";
  else channels.push = await sendPush(opts.tenant.id, user.id, { title: opts.title, body: opts.body, link: opts.link });

  const [row] = await db
    .insert(s.notifications)
    .values({ tenantId: opts.tenant.id, userId: user.id, type: opts.type, title: opts.title, body: opts.body, link: opts.link ?? null, channels, dedupeKey: opts.dedupeKey ?? null })
    .onConflictDoNothing()
    .returning();
  return row ?? null;
}
