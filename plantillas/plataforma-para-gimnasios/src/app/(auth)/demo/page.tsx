import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ChevronRight, Dumbbell, LayoutDashboard, UserRound } from "lucide-react";
import { demoLoginAction } from "@/server/actions/auth";
import { demoEnabled, getTenant } from "@/server/tenant";
import { SubmitButton } from "@/components/ui/form";

export const metadata: Metadata = { title: "Probar la demo" };

const ROLES = [
  {
    role: "member",
    icon: UserRound,
    title: "Socio",
    text: "Panel personal con 4 meses de historial: peso, medidas, rutina activa, entrenamientos, récords, fotos de ejemplo y reservas. Recibís tu propia copia, que se borra en 24 h.",
  },
  { role: "trainer", icon: Dumbbell, title: "Entrenador", text: "Socios asignados, rutinas, clases a cargo y turnos con su agenda." },
  { role: "admin", icon: LayoutDashboard, title: "Administrador", text: "Estadísticas comerciales, socios, membresías, pagos, clases, contenido del sitio y colores de la marca." },
] as const;

const ERRORS: Record<string, string> = {
  limite: "Creaste muchas cuentas demo seguidas. Probá de nuevo en un rato.",
  "sin-datos": "Faltan los datos de la demo. Corré `npm run setup`.",
};

export default async function DemoPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const tenant = await getTenant();
  if (!demoEnabled(tenant)) redirect("/ingresar");
  const { error } = await searchParams;
  return (
    <div className="animate-rise">
      <p className="eyebrow text-accent">Demo sin cuenta</p>
      <h1 className="display mt-3 text-4xl">Elegí cómo querés entrar</h1>
      <p className="mt-2 text-[15px] text-muted">
        {tenant.settings.brand.name} es un gimnasio ficticio. Todas las personas, pagos y datos son de demostración. No se cobra nada y no se envían emails.
      </p>
      {error && ERRORS[error] && (
        <p role="alert" className="mt-5 rounded-btn bg-danger/10 px-3 py-2.5 text-sm text-danger">
          {ERRORS[error]}
        </p>
      )}
      <div className="mt-8 space-y-3">
        {ROLES.map(({ role, icon: Icon, title, text }) => (
          <form key={role} action={demoLoginAction} className="card group flex items-start gap-4 p-4 transition-colors hover:border-accent/50">
            <input type="hidden" name="role" value={role} />
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent/12 text-accent">
              <Icon className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{title}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">{text}</p>
              <SubmitButton size="sm" variant={role === "member" ? "primary" : "secondary"} className="mt-3" pendingText={role === "member" ? "Preparando tu demo…" : "Entrando…"}>
                Entrar como {title.toLowerCase()} <ChevronRight className="size-4" />
              </SubmitButton>
            </div>
          </form>
        ))}
      </div>
    </div>
  );
}
