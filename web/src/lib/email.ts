import "server-only";
import { env } from "./env";

export function emailConfigured(): boolean {
  return Boolean(env.resendApiKey() && env.emailFrom());
}

/** Sends an email through Resend's REST API. Throws if not configured or if Resend rejects it. */
export async function sendEmail(msg: { to: string | string[]; subject: string; html: string; text: string; replyTo?: string }) {
  const key = env.resendApiKey();
  const from = env.emailFrom();
  if (!key || !from) throw new Error("El envío de emails no está configurado (RESEND_API_KEY, EMAIL_FROM).");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: msg.to, subject: msg.subject, html: msg.html, text: msg.text, reply_to: msg.replyTo }),
  });
  if (!res.ok) throw new Error(`Resend error ${res.status}: ${await res.text()}`);
  return (await res.json()) as { id: string };
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
