"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { loginAction, registerAction, requestResetAction, resetPasswordAction } from "@/server/actions/auth";
import { FormMessage, SubmitButton, type ActionState } from "@/components/ui/form";
import { FieldError, Label } from "@/components/ui/primitives";

function PasswordInput({ id, name, autoComplete, invalid, describedBy }: { id: string; name: string; autoComplete: string; invalid?: boolean; describedBy?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input id={id} name={name} type={show ? "text" : "password"} autoComplete={autoComplete} required className="field pr-11" aria-invalid={invalid || undefined} aria-describedby={describedBy} />
      <button type="button" onClick={() => setShow((v) => !v)} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted hover:text-fg" aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}>
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState<ActionState, FormData>(loginAction, null);
  const fe = state?.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <div>
        <Label htmlFor="email">Email</Label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field" aria-invalid={!!fe.email || undefined} aria-describedby={fe.email ? "email-error" : undefined} />
        <FieldError id="email-error" message={fe.email} />
      </div>
      <div>
        <Label
          htmlFor="password"
          hint={
            <Link href="/recuperar" className="text-accent hover:underline">
              ¿La olvidaste?
            </Link>
          }
        >
          Contraseña
        </Label>
        <PasswordInput id="password" name="password" autoComplete="current-password" invalid={!!fe.password} />
        <FieldError message={fe.password} />
      </div>
      <FormMessage state={state && !Object.keys(fe).length ? state : null} />
      <SubmitButton className="w-full" size="lg" pendingText="Ingresando…">
        Ingresar
      </SubmitButton>
    </form>
  );
}

export function RegisterForm({ next }: { next?: string }) {
  const [state, action] = useActionState<ActionState, FormData>(registerAction, null);
  const fe = state?.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <div>
        <Label htmlFor="name">Nombre y apellido</Label>
        <input id="name" name="name" autoComplete="name" required className="field" aria-invalid={!!fe.name || undefined} />
        <FieldError message={fe.name} />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field" aria-invalid={!!fe.email || undefined} />
        <FieldError message={fe.email} />
      </div>
      <div>
        <Label htmlFor="phone" hint="Opcional">
          Teléfono
        </Label>
        <input id="phone" name="phone" type="tel" autoComplete="tel" className="field" />
      </div>
      <div>
        <Label htmlFor="password" hint="Mínimo 8 caracteres">
          Contraseña
        </Label>
        <PasswordInput id="password" name="password" autoComplete="new-password" invalid={!!fe.password} />
        <FieldError message={fe.password} />
      </div>
      <label className="flex items-start gap-3 text-[13px] text-muted">
        <input type="checkbox" name="terms" className="mt-0.5 size-4 accent-[var(--c-accent)]" required />
        <span>
          Acepto los{" "}
          <Link href="/terminos" className="text-fg underline underline-offset-2" target="_blank">
            términos
          </Link>{" "}
          y la{" "}
          <Link href="/privacidad" className="text-fg underline underline-offset-2" target="_blank">
            política de privacidad
          </Link>
          .
        </span>
      </label>
      <FieldError message={fe.terms} />
      <FormMessage state={state && !Object.keys(fe).length ? state : null} />
      <SubmitButton className="w-full" size="lg" pendingText="Creando tu cuenta…">
        Crear cuenta
      </SubmitButton>
    </form>
  );
}

export function RecoverForm() {
  const [state, action] = useActionState<ActionState, FormData>(requestResetAction, null);
  return (
    <form action={action} className="space-y-4" noValidate>
      <div>
        <Label htmlFor="email">Email de tu cuenta</Label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field" />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="w-full" size="lg" pendingText="Enviando…">
        Enviar enlace
      </SubmitButton>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action] = useActionState<ActionState, FormData>(resetPasswordAction, null);
  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="token" value={token} />
      <div>
        <Label htmlFor="password" hint="Mínimo 8 caracteres">
          Nueva contraseña
        </Label>
        <PasswordInput id="password" name="password" autoComplete="new-password" />
        <FieldError message={state?.fieldErrors?.password} />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="w-full" size="lg">
        Guardar contraseña
      </SubmitButton>
    </form>
  );
}
