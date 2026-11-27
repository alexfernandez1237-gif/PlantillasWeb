import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { z } from "zod";
import { site } from "@/data/site";
import { emailConfigured, escapeHtml, sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { clientIp, isSameOrigin, rateLimit } from "@/lib/rate-limit";

/**
 * Botón de arrepentimiento (Res. SCI 424/2020).
 * Sin registración previa ni otros trámites. Devuelve en el momento —y por email— el código de
 * identificación de la solicitud, que la norma exige informar dentro de las 24 h por el mismo medio.
 */
const schema = z.object({
  name: z.string().trim().min(2, "Ingresá tu nombre").max(100),
  email: z.email("Ingresá un email válido").max(254),
  orderId: z.string().trim().max(40).optional().or(z.literal("")),
  purchaseDate: z.string().trim().max(20).optional().or(z.literal("")),
  reason: z.string().trim().max(2000).optional().or(z.literal("")),
  website: z.string().max(0).optional().or(z.literal("")),
});

function newCode(): string {
  const d = new Date();
  const date = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  const rand = crypto.getRandomValues(new Uint32Array(1))[0]!.toString(36).toUpperCase().padStart(6, "0").slice(0, 6);
  return `ARR-${date}-${rand}`;
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Origen no permitido" }, { status: 403 });
  const limit = rateLimit(`arrepentimiento:${clientIp(request)}`, 5, 10 * 60_000);
  if (!limit.ok) return NextResponse.json({ error: "Demasiados intentos. Probá más tarde." }, { status: 429 });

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
  if (data.website) return NextResponse.json({ ok: true, code: newCode() });

  const code = newCode();
  const record = { code, at: new Date().toISOString(), name: data.name, email: data.email, orderId: data.orderId || null, purchaseDate: data.purchaseDate || null, reason: data.reason || null };
  const inbox = env.contactInbox();

  if (emailConfigured() && inbox) {
    try {
      await sendEmail({
        to: data.email,
        replyTo: site.email,
        subject: `Recibimos tu solicitud de arrepentimiento — código ${code}`,
        text: `Hola ${data.name}:\n\nRecibimos tu solicitud de arrepentimiento.\nCódigo de identificación: ${code}\nPedido: ${data.orderId || "—"}\n\nTe vamos a contactar para gestionar la devolución por el mismo medio de pago.\n\n${site.name}`,
        html: `<p>Hola ${escapeHtml(data.name)}:</p><p>Recibimos tu solicitud de arrepentimiento.</p><p><strong>Código de identificación: ${code}</strong><br/>Pedido: ${escapeHtml(data.orderId || "—")}</p><p>Te vamos a contactar para gestionar la devolución por el mismo medio de pago.</p><p>${escapeHtml(site.name)}</p>`,
      });
      await sendEmail({
        to: inbox,
        replyTo: data.email,
        subject: `[${site.name}] Arrepentimiento ${code} — pedido ${data.orderId || "sin número"}`,
        text: JSON.stringify(record, null, 2),
        html: `<pre>${escapeHtml(JSON.stringify(record, null, 2))}</pre>`,
      });
      return NextResponse.json({ ok: true, code, delivery: "email" });
    } catch (err) {
      console.error("[arrepentimiento] email falló", err);
      return NextResponse.json({ error: `No pudimos registrar la solicitud. Escribinos a ${site.email} indicando tu pedido.` }, { status: 502 });
    }
  }

  if (!env.isProduction()) {
    const dir = path.join(process.cwd(), ".data");
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, "arrepentimientos.jsonl"), JSON.stringify(record) + "\n");
    return NextResponse.json({ ok: true, code, delivery: "dev-log" });
  }

  return NextResponse.json({ error: `El formulario todavía no está conectado. Escribinos a ${site.email} con tu número de pedido y la palabra “arrepentimiento”.`, code: "NOT_CONFIGURED" }, { status: 503 });
}
