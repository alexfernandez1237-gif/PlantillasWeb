import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/forms";
import { getSession, isStaff } from "@/server/auth";
import { demoEnabled, getTenant } from "@/server/tenant";
import { safeNext } from "@/server/request";

export const metadata: Metadata = { title: "Ingresar" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const session = await getSession();
  if (session) redirect(safeNext(next, isStaff(session.user.role) ? "/admin" : "/app"));
  const tenant = await getTenant();
  return (
    <div className="animate-rise">
      <p className="eyebrow text-accent">Socios y staff</p>
      <h1 className="display mt-3 text-4xl">Ingresá a tu cuenta</h1>
      <p className="mt-2 text-[15px] text-muted">Tus rutinas, tu progreso y tus reservas, en un solo lugar.</p>
      <div className="mt-8">
        <LoginForm next={next ? safeNext(next, "") || undefined : undefined} />
      </div>
      <p className="mt-6 text-center text-sm text-muted">
        ¿No tenés cuenta?{" "}
        <Link href={next ? `/registro?next=${encodeURIComponent(next)}` : "/registro"} className="font-semibold text-fg hover:text-accent">
          Registrate
        </Link>
      </p>
      {demoEnabled(tenant) && (
        <Link href="/demo" className="mt-8 block rounded-card border border-dashed border-accent/40 p-4 text-sm transition-colors hover:border-accent">
          <span className="font-semibold text-accent">¿Solo querés mirar?</span> <span className="text-muted">Entrá a la demo como socio, entrenador o administrador, sin crear una cuenta.</span>
        </Link>
      )}
    </div>
  );
}
