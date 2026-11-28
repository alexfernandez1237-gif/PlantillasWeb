import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Dumbbell, Play, Zap } from "lucide-react";
import { requireFeature } from "@/server/access";
import { getInProgressSession, getSessionsList, nextRoutineDay } from "@/server/queries/member";
import { getRoutineFull } from "@/server/queries/routines";
import { startWorkoutAction } from "@/server/actions/workout";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui/primitives";
import { SubmitButton } from "@/components/ui/form";
import { buttonClass } from "@/components/ui/button";
import { compact, dateLabel, duration } from "@/components/app/format";

export const metadata: Metadata = { title: "Entrenar" };

export default async function TrainPage() {
  const { user, tenant, entitlements } = await requireFeature("workoutMode");
  if (!entitlements.routines)
    return (
      <div>
        <PageHeader eyebrow="Entrenamiento" title="Entrenar" />
        <EmptyState title="El modo entrenamiento está en los planes Pro y Elite" action={<Link href="/membresias" className={buttonClass("primary", "md")}>Ver planes</Link>} />
      </div>
    );
  const running = await getInProgressSession(tenant, user.id);
  if (running) redirect(`/app/entrenar/${running.id}`);
  const [next, recent] = await Promise.all([nextRoutineDay(tenant, user.id), getSessionsList(tenant, user.id, 5)]);
  const full = next ? await getRoutineFull(tenant, next.routine.id, { id: user.id, staff: false }) : null;
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow="Entrenamiento" title="¿Qué entrenás hoy?" description="Elegí un día de tu rutina. La app te sugiere los pesos según tu última sesión y guarda cada serie al instante." />
      {full ? (
        <div className="space-y-3">
          <p className="text-sm text-muted">
            Rutina activa: <Link href={`/app/rutinas/${full.routine.id}`} className="font-semibold text-fg hover:text-accent">{full.routine.name}</Link>
          </p>
          {full.days.map((d) => {
            const isNext = next?.day.id === d.id;
            return (
              <Card key={d.id} className={isNext ? "border-accent/50 p-5 glow" : "p-5"}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-lg font-semibold">{d.name}</p>
                      {isNext && <Badge tone="accent">Te toca</Badge>}
                    </div>
                    <p className="mt-1 truncate text-sm text-muted">{d.items.map((i) => i.exercise.name).join(" · ") || "Sin ejercicios"}</p>
                  </div>
                  <form action={startWorkoutAction}>
                    <input type="hidden" name="dayId" value={d.id} />
                    <SubmitButton variant={isNext ? "primary" : "secondary"} pendingText="Preparando…" className={d.items.length ? "" : "pointer-events-none opacity-40"}>
                      <Play className="size-4" /> Empezar
                    </SubmitButton>
                  </form>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState icon={<Dumbbell className="size-5" />} title="No tenés una rutina activa" text="Activá una rutina para que la app te proponga el entrenamiento del día." action={<Link href="/app/rutinas" className={buttonClass("primary", "md")}>Ir a rutinas</Link>} />
      )}
      <Card className="mt-4 flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="flex items-center gap-2 font-semibold">
            <Zap className="size-4 text-accent" /> Entrenamiento libre
          </p>
          <p className="mt-1 text-sm text-muted">Sin rutina: agregás los ejercicios a medida que los hacés.</p>
        </div>
        <form action={startWorkoutAction}>
          <input type="hidden" name="dayId" value="libre" />
          <SubmitButton variant="outline">Empezar libre</SubmitButton>
        </form>
      </Card>
      {recent.length > 0 && (
        <div className="mt-10">
          <h2 className="mb-3 font-semibold">Últimos entrenamientos</h2>
          <ul className="divide-y divide-line rounded-card border border-line">
            {recent.map((r) => (
              <li key={r.id}>
                <Link href={`/app/progreso/${r.id}`} className="flex items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-surface">
                  <span>
                    <span className="font-medium">{r.title}</span>
                    <span className="block text-xs text-muted">{dateLabel(r.date, { weekday: "long", day: "numeric", month: "short" })}</span>
                  </span>
                  <span className="num text-right text-xs text-muted">
                    {duration(r.durationSec)}
                    <br />
                    {compact(r.volume ?? 0)} kg
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
