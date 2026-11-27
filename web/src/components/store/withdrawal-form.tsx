"use client";

import { useState, type FormEvent } from "react";
import { site } from "@/data/site";
import { cn } from "@/lib/format";
import { buttonClass } from "../ui/button";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "done"; code: string; delivery: string } | { kind: "error"; message: string };

export function WithdrawalForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    setErrors({});
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/arrepentimiento", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; code?: string; delivery?: string; error?: string; fieldErrors?: Record<string, string> };
      if (res.ok && body.ok && body.code) {
        setStatus({ kind: "done", code: body.code, delivery: body.delivery ?? "email" });
        return;
      }
      if (body.fieldErrors) setErrors(body.fieldErrors);
      setStatus({ kind: "error", message: body.error ?? "Algo salió mal. Probá de nuevo." });
    } catch {
      setStatus({ kind: "error", message: `Error de conexión. También podés escribirnos a ${site.email}.` });
    }
  }

  if (status.kind === "done") {
    return (
      <div role="status" className="rounded-[20px] bg-paper-2 p-8 ring-1 ring-line">
        <p className="eyebrow text-muted">Solicitud registrada</p>
        <p className="mt-4 text-xl font-medium">Tu código de identificación es</p>
        <p className="mt-3 inline-block rounded-xl bg-ink px-5 py-3 font-mono text-2xl tracking-wider text-paper">{status.code}</p>
        <p className="mt-5 leading-relaxed text-muted">
          {status.delivery === "dev-log"
            ? "Modo desarrollo: la solicitud se guardó en .data/arrepentimientos.jsonl (no hay proveedor de email configurado)."
            : "También te lo enviamos por email. Guardalo: lo vas a necesitar para cualquier consulta. Te vamos a contactar para gestionar la devolución."}
        </p>
      </div>
    );
  }

  const field = "h-12 w-full rounded-xl border bg-paper px-4 text-[15px] outline-none transition-colors focus:border-ink";
  const err = (k: string) => errors[k] && <span className="mt-1.5 block text-[13px] text-vermilion-deep">{errors[k]}</span>;
  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2" noValidate>
      <label className="block">
        <span className="mb-2 block text-[14px]">Nombre y apellido</span>
        <input name="name" required autoComplete="name" aria-invalid={!!errors.name} className={cn(field, errors.name ? "border-vermilion" : "border-line-strong")} />
        {err("name")}
      </label>
      <label className="block">
        <span className="mb-2 block text-[14px]">Email de la compra</span>
        <input name="email" type="email" required autoComplete="email" aria-invalid={!!errors.email} className={cn(field, errors.email ? "border-vermilion" : "border-line-strong")} />
        {err("email")}
      </label>
      <label className="block">
        <span className="mb-2 block text-[14px]">Número de pedido <span className="text-muted">(si lo tenés)</span></span>
        <input name="orderId" placeholder="PL-20261127-XXXXXX" className={cn(field, "border-line-strong")} />
      </label>
      <label className="block">
        <span className="mb-2 block text-[14px]">Fecha de compra <span className="text-muted">(aproximada)</span></span>
        <input name="purchaseDate" type="date" className={cn(field, "border-line-strong")} />
      </label>
      <label className="block sm:col-span-2">
        <span className="mb-2 block text-[14px]">Motivo <span className="text-muted">(opcional)</span></span>
        <textarea name="reason" rows={4} className={cn(field, "h-auto border-line-strong py-3")} />
      </label>
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>Sitio web <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="sm:col-span-2">
        <button type="submit" disabled={status.kind === "sending"} className={buttonClass("primary", "lg")}>
          {status.kind === "sending" ? "Enviando…" : "Solicitar arrepentimiento"}
        </button>
        {status.kind === "error" && <p role="alert" className="mt-4 rounded-xl bg-vermilion/10 px-4 py-3 text-[14px] text-vermilion-deep">{status.message}</p>}
      </div>
    </form>
  );
}
