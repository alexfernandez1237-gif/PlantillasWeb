"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { FormMessage, type ActionState } from "./form";

/** Formulario que llama a una Server Action y muestra el resultado (éxito o error). */
export function ActionForm({ action, children, className, resetOnSuccess = false, messageClassName, persist = false }: { action: (prev: ActionState, fd: FormData) => Promise<ActionState>; children: ReactNode; className?: string; resetOnSuccess?: boolean; messageClassName?: string; persist?: boolean }) {
  const [state, formAction] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);
  return (
    <form ref={ref} action={formAction} className={className} noValidate>
      {children}
      <FormMessage state={state} className={messageClassName ?? "mt-3"} persist={persist} />
    </form>
  );
}
