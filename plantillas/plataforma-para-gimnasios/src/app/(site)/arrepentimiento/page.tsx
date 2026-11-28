import type { Metadata } from "next";
import { getSession } from "@/server/auth";
import { WithdrawalForm } from "@/components/site/withdrawal-form";

export const metadata: Metadata = { title: "Botón de arrepentimiento" };

export default async function WithdrawalPage() {
  const session = await getSession();
  return (
    <div className="mx-auto max-w-3xl px-5 py-20 md:px-8 md:py-28">
      <p className="eyebrow text-accent">Res. SCI 424/2020</p>
      <h1 className="display mt-4 text-4xl md:text-6xl">Botón de arrepentimiento</h1>
      <p className="mt-5 text-muted">
        Si contrataste una membresía online, podés revocar la aceptación dentro de los 10 días corridos desde la contratación, sin costo ni responsabilidad. Completá el formulario y te damos un código de trámite al instante. No necesitás iniciar sesión.
      </p>
      <div className="mt-10">
        <WithdrawalForm defaults={session ? { name: session.user.name, email: session.user.email } : undefined} />
      </div>
    </div>
  );
}
