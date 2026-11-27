"use client";

import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { contactTopics, type ContactTopic } from "@/data/contact";
import { products } from "@/data/products";
import { site } from "@/data/site";
import { cn } from "@/lib/format";
import { buttonClass } from "../ui/button";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; delivery: string } | { kind: "error"; message: string };

export function ContactForm() {
  const params = useSearchParams();
  const initialTopic: ContactTopic = params.get("tema") === "aviso" ? "Avisarme cuando salga" : "Consulta antes de comprar";
  const initialProduct = params.get("plantilla") ?? "";
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setErrors({});
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; delivery?: string; error?: string; fieldErrors?: Record<string, string> };
      if (res.ok && body.ok) {
        setStatus({ kind: "sent", delivery: body.delivery ?? "email" });
        form.reset();
        return;
      }
      if (body.fieldErrors) setErrors(body.fieldErrors);
      setStatus({ kind: "error", message: body.error ?? "Algo salió mal. Probá de nuevo." });
    } catch {
      setStatus({ kind: "error", message: `Error de conexión. También podés escribirnos a ${site.email}.` });
    }
  }

  if (status.kind === "sent") {
    return (
      <div role="status" className="rounded-[20px] bg-paper-2 p-8 ring-1 ring-line">
        <p className="text-xl font-medium">¡Mensaje recibido!</p>
        <p className="mt-3 leading-relaxed text-muted">
          {status.delivery === "dev-log"
            ? "Modo desarrollo: el mensaje se guardó en .data/contact-messages.jsonl (no hay proveedor de email configurado)."
            : `Gracias por escribirnos. Te respondemos ${site.supportResponse}.`}
        </p>
        <button type="button" onClick={() => setStatus({ kind: "idle" })} className={buttonClass("secondary", "md", "mt-6")}>
          Enviar otro mensaje
        </button>
      </div>
    );
  }

  const field = "h-12 w-full rounded-xl border bg-paper px-4 text-[15px] outline-none transition-colors focus:border-ink";
  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2" noValidate>
      <label className="block">
        <span className="mb-2 block text-[14px]">Nombre</span>
        <input name="name" required autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "err-name" : undefined} className={cn(field, errors.name ? "border-vermilion" : "border-line-strong")} />
        {errors.name && <span id="err-name" className="mt-1.5 block text-[13px] text-vermilion-deep">{errors.name}</span>}
      </label>
      <label className="block">
        <span className="mb-2 block text-[14px]">Email</span>
        <input name="email" type="email" required autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "err-email" : undefined} className={cn(field, errors.email ? "border-vermilion" : "border-line-strong")} />
        {errors.email && <span id="err-email" className="mt-1.5 block text-[13px] text-vermilion-deep">{errors.email}</span>}
      </label>
      <label className="block">
        <span className="mb-2 block text-[14px]">Tema</span>
        <select name="topic" defaultValue={initialTopic} className={cn(field, "border-line-strong")}>
          {contactTopics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-2 block text-[14px]">Plantilla <span className="text-muted">(opcional)</span></span>
        <select name="product" defaultValue={initialProduct} className={cn(field, "border-line-strong")}>
          <option value="">—</option>
          {products.map((p) => (
            <option key={p.slug} value={p.name}>{p.name}</option>
          ))}
        </select>
      </label>
      <label className="block sm:col-span-2">
        <span className="mb-2 block text-[14px]">Mensaje</span>
        <textarea name="message" required rows={6} aria-invalid={!!errors.message} aria-describedby={errors.message ? "err-message" : undefined} className={cn(field, "h-auto py-3", errors.message ? "border-vermilion" : "border-line-strong")} />
        {errors.message && <span id="err-message" className="mt-1.5 block text-[13px] text-vermilion-deep">{errors.message}</span>}
      </label>
      {/* Honeypot: hidden from people, tempting for bots */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Sitio web <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="sm:col-span-2">
        <button type="submit" disabled={status.kind === "sending"} className={buttonClass("primary", "lg")}>
          {status.kind === "sending" ? "Enviando…" : "Enviar mensaje"}
        </button>
        {status.kind === "error" && <p role="alert" className="mt-4 rounded-xl bg-vermilion/10 px-4 py-3 text-[14px] text-vermilion-deep">{status.message}</p>}
        <p className="mt-4 text-[13px] text-muted">Usamos tus datos solo para responderte. Ver la <a href="/privacidad" className="underline underline-offset-4">política de privacidad</a>.</p>
      </div>
    </form>
  );
}
