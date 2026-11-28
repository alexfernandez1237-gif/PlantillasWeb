import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/forms";
import { getSession } from "@/server/auth";
import { safeNext } from "@/server/request";

export const metadata: Metadata = { title: "Crear cuenta" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getSession()) redirect(safeNext(next, "/app"));
  const nextSafe = next ? safeNext(next, "") || undefined : undefined;
  return (
    <div className="animate-rise">
      <p className="eyebrow text-accent">Nueva cuenta</p>
      <h1 className="display mt-3 text-4xl">Empezá hoy</h1>
      <p className="mt-2 text-[15px] text-muted">Creá tu cuenta para elegir tu membresía, armar tu rutina y seguir tu progreso.</p>
      <div className="mt-8">
        <RegisterForm next={nextSafe} />
      </div>
      <p className="mt-6 text-center text-sm text-muted">
        ¿Ya tenés cuenta?{" "}
        <Link href={nextSafe ? `/ingresar?next=${encodeURIComponent(nextSafe)}` : "/ingresar"} className="font-semibold text-fg hover:text-accent">
          Ingresá
        </Link>
      </p>
    </div>
  );
}
