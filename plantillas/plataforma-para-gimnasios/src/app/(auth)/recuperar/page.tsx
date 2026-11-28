import type { Metadata } from "next";
import Link from "next/link";
import { RecoverForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Recuperar contraseña" };

export default function RecoverPage() {
  return (
    <div className="animate-rise">
      <p className="eyebrow text-accent">Recuperar acceso</p>
      <h1 className="display mt-3 text-4xl">¿Olvidaste tu contraseña?</h1>
      <p className="mt-2 text-[15px] text-muted">Te mandamos un enlace para elegir una nueva. Vence en una hora.</p>
      <div className="mt-8">
        <RecoverForm />
      </div>
      <p className="mt-6 text-center text-sm">
        <Link href="/ingresar" className="text-muted hover:text-fg">
          ← Volver a ingresar
        </Link>
      </p>
    </div>
  );
}
