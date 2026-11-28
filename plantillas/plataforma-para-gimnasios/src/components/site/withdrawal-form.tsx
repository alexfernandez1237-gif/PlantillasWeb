"use client";

import { useActionState } from "react";
import { withdrawalAction, type WithdrawalState } from "@/server/actions/withdrawal";
import { FormMessage, SubmitButton } from "@/components/ui/form";
import { Label } from "@/components/ui/primitives";

export function WithdrawalForm({ defaults }: { defaults?: { name?: string; email?: string } }) {
  const [state, action] = useActionState<WithdrawalState, FormData>(withdrawalAction, null);
  if (state?.ok && state.code)
    return (
      <div role="status" className="card border-ok/40 p-6">
        <p className="eyebrow text-ok">Solicitud recibida</p>
        <p className="num mt-3 text-3xl font-semibold">{state.code}</p>
        <p className="mt-3 text-sm text-muted">{state.message}</p>
      </div>
    );
  return (
    <form action={action} className="card space-y-4 p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="name">Nombre y apellido</Label>
          <input id="name" name="name" required defaultValue={defaults?.name} className="field" autoComplete="name" />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <input id="email" name="email" type="email" required defaultValue={defaults?.email} className="field" autoComplete="email" />
        </div>
      </div>
      <div>
        <Label htmlFor="documentId" hint="Opcional">
          DNI
        </Label>
        <input id="documentId" name="documentId" className="field" inputMode="numeric" />
      </div>
      <div>
        <Label htmlFor="details" hint="Opcional">
          Detalle (plan y fecha de contratación)
        </Label>
        <textarea id="details" name="details" rows={3} className="field" />
      </div>
      <FormMessage state={state} />
      <SubmitButton>Enviar solicitud de arrepentimiento</SubmitButton>
    </form>
  );
}
