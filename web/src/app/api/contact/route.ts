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
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.email("Please enter a valid email").max(254),
  topic: z.enum(contactTopics),
  product: z.string().trim().max(80).optional().or(z.literal("")),
  message: z.string().trim().min(10, "Please write at least a few words").max(4000),
  website: z.string().max(0).optional().or(z.literal("")), // honeypot: must stay empty
});

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const limit = rateLimit(`contact:${clientIp(request)}`, 5, 10 * 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429, headers: { "Retry-After": String(limit.retryAfter) } });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return NextResponse.json({ error: "Please check the highlighted fields.", fieldErrors }, { status: 400 });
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
        text: `From: ${data.name} <${data.email}>\nTopic: ${data.topic}\nProduct: ${data.product || "—"}\n\n${data.message}`,
        html: `<p><strong>From:</strong> ${escapeHtml(data.name)} &lt;${escapeHtml(data.email)}&gt;<br/><strong>Topic:</strong> ${escapeHtml(data.topic)}<br/><strong>Product:</strong> ${escapeHtml(data.product || "—")}</p><p style="white-space:pre-wrap">${escapeHtml(data.message)}</p>`,
      });
      return NextResponse.json({ ok: true, delivery: "email" });
    } catch (err) {
      console.error("[contact] email failed", err);
      return NextResponse.json({ error: `We couldn't send your message. Please email us at ${site.email}.` }, { status: 502 });
    }
  }

  if (!env.isProduction()) {
    // Development fallback: store locally so the form can be tested end to end.
    const dir = path.join(process.cwd(), ".data");
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, "contact-messages.jsonl"), JSON.stringify({ at: new Date().toISOString(), ...data, website: undefined }) + "\n");
    return NextResponse.json({ ok: true, delivery: "dev-log" });
  }

  return NextResponse.json({ error: `The contact form is not connected yet. Please email us at ${site.email}.`, code: "CONTACT_NOT_CONFIGURED" }, { status: 503 });
}
