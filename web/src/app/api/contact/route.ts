import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { z } from "zod";
import { contactTopics } from "@/data/contact";
import { site } from "@/data/site";
import { emailConfigured, escapeHtml, sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { clientIp, isSameOrigin, rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  name: z.string().trim().min(2, "Ingresá tu nombre").max(100),
  email: z.email("Ingresá un email válido").max(254),
  topic: z.enum(contactTopics),
  product: z.string().trim().max(80).optional().or(z.literal("")),
  message: z.string().trim().min(10, "Escribí al menos unas palabras").max(4000),
  website: z.string().max(0).optional().or(z.literal("")), // honeypot: tiene que quedar vacío
});

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Origen no permitido" }, { status: 403 });
  const limit = rateLimit(`contact:${clientIp(request)}`, 5, 10 * 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Demasiados mensajes. Probá más tarde." }, { status: 429, headers: { "Retry-After": String(limit.retryAfter) } });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Pedido inválido" }, { status: 400 });
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return NextResponse.json({ error: "Revisá los campos marcados.", fieldErrors }, { status: 400 });
  }
  const data = parsed.data;
  // Honeypot filled → pretend success, drop silently.
  if (data.website) return NextResponse.json({ ok: true, delivery: "accepted" });

  const inbox = env.contactInbox();
  if (emailConfigured() && inbox) {
    try {
      await sendEmail({
        to: inbox,
        replyTo: data.email,
        subject: `[${site.name}] ${data.topic}${data.product ? ` — ${data.product}` : ""} — ${data.name}`,
        text: `De: ${data.name} <${data.email}>\nTema: ${data.topic}\nPlantilla: ${data.product || "—"}\n\n${data.message}`,
        html: `<p><strong>De:</strong> ${escapeHtml(data.name)} &lt;${escapeHtml(data.email)}&gt;<br/><strong>Tema:</strong> ${escapeHtml(data.topic)}<br/><strong>Plantilla:</strong> ${escapeHtml(data.product || "—")}</p><p style="white-space:pre-wrap">${escapeHtml(data.message)}</p>`,
      });
      return NextResponse.json({ ok: true, delivery: "email" });
    } catch (err) {
      console.error("[contact] email failed", err);
      return NextResponse.json({ error: `No pudimos enviar tu mensaje. Escribinos a ${site.email}.` }, { status: 502 });
    }
  }

  if (!env.isProduction()) {
    // Development fallback: store locally so the form can be tested end to end.
    const dir = path.join(process.cwd(), ".data");
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, "contact-messages.jsonl"), JSON.stringify({ at: new Date().toISOString(), ...data, website: undefined }) + "\n");
    return NextResponse.json({ ok: true, delivery: "dev-log" });
  }

  return NextResponse.json({ error: `El formulario todavía no está conectado. Escribinos a ${site.email}.`, code: "CONTACT_NOT_CONFIGURED" }, { status: 503 });
}
