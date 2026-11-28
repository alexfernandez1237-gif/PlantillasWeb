"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Check, Loader2, TriangleAlert } from "lucide-react";
import { buttonClass } from "./button";
import { cn } from "@/lib/cn";

export type ActionState = { ok: boolean; message?: string; error?: string; fieldErrors?: Record<string, string> } | null;

export function SubmitButton({ children, pendingText, variant = "primary", size = "md", className }: { children: ReactNode; pendingText?: string; variant?: "primary" | "secondary" | "outline" | "danger" | "ghost"; size?: "sm" | "md" | "lg"; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={buttonClass(variant, size, className)}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {pending ? (pendingText ?? children) : children}
    </button>
  );
}

/** Mensaje de resultado de una acción (éxito o error), accesible para lectores de pantalla. */
export function FormMessage({ state, className, persist = false }: { state: ActionState; className?: string; persist?: boolean }) {
  const [visible, setVisible] = useState(true);
  const prev = useRef(state);
  useEffect(() => {
    if (state !== prev.current) {
      setVisible(true);
      prev.current = state;
    }
    if (state?.ok && !persist) {
      const t = setTimeout(() => setVisible(false), 4000);
      return () => clearTimeout(t);
    }
  }, [state, persist]);
  if (!state || !visible || (!state.message && !state.error)) return null;
  return (
    <p
      role={state.ok ? "status" : "alert"}
      className={cn(
        "flex items-start gap-2 rounded-btn px-3 py-2.5 text-sm",
        state.ok ? "bg-ok/10 text-ok" : "bg-danger/10 text-danger",
        className,
      )}
    >
      {state.ok ? <Check className="mt-0.5 size-4 shrink-0" /> : <TriangleAlert className="mt-0.5 size-4 shrink-0" />}
      <span>{state.ok ? state.message : state.error}</span>
    </p>
  );
}

/** Botón que pide confirmación antes de enviar el formulario. */
export function ConfirmSubmit({ children, confirm, variant = "danger", size = "sm", className }: { children: ReactNode; confirm: string; variant?: "danger" | "secondary" | "outline" | "ghost"; size?: "sm" | "md"; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={buttonClass(variant, size, className)}
      onClick={(e) => {
        if (!window.confirm(confirm)) e.preventDefault();
      }}
    >
      {pending && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}
