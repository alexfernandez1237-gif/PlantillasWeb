"use client";

import { useActionState } from "react";
import { bookClassAction, cancelBookingAction } from "@/server/actions/classes";
import { SubmitButton, type ActionState } from "@/components/ui/form";

export function BookingButton({ sessionId, mode, disabled, label }: { sessionId: string; mode: "book" | "cancel"; disabled?: boolean; label?: string }) {
  const [state, action] = useActionState<ActionState, FormData>(mode === "book" ? bookClassAction : cancelBookingAction, null);
  return (
    <form action={action} className="flex flex-col items-end gap-1">
      <input type="hidden" name="sessionId" value={sessionId} />
      <SubmitButton size="sm" variant={mode === "book" ? "primary" : "outline"} className={disabled ? "pointer-events-none opacity-40" : ""} pendingText={mode === "book" ? "Reservando…" : "Cancelando…"}>
        {label ?? (mode === "book" ? "Reservar" : "Cancelar")}
      </SubmitButton>
      {state && (
        <p role={state.ok ? "status" : "alert"} className={`max-w-56 text-right text-[11px] ${state.ok ? "text-ok" : "text-danger"}`}>
          {state.ok ? state.message : state.error}
        </p>
      )}
    </form>
  );
}
