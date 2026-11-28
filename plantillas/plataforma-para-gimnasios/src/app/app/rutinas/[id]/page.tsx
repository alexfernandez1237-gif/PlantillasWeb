import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CircleCheck, Clock, Copy, Pencil, Play, Plus, Star } from "lucide-react";
import { requireFeature } from "@/server/access";
import { getRoutineFull } from "@/server/queries/routines";
import { getVisibleExercises } from "@/server/queries/exercises";
import { activateRoutineAction, addFromLibraryAction, duplicateRoutineAction, saveRoutineAction } from "@/server/actions/routines";
import { startWorkoutAction } from "@/server/actions/workout";
import { GOALS, LEVELS, MUSCLES, SPLITS, type MuscleId } from "@/data/muscles";
import { Badge, Card } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/form";
import { MuscleMap } from "@/components/viz/muscle-map";
import { ExercisePictogram } from "@/components/viz/exercise-pictogram";
import { RoutineBuilder } from "@/components/app/routine-builder";

export const metadata: Metadata = { title: "Rutina" };

export default async function RoutinePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ editar?: string; generada?: string; agregada?: string; guardada?: string }> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const { user, tenant, entitlements } = await requireFeature("routines");
  const full = await getRoutineFull(tenant, id, { id: user.id, staff: false });
  if (!full) notFound();
  const { routine: r, days } = full;
  const own = r.ownerUserId === user.id;

  if (own && sp.editar && entitlements.routines) {
    const exercises = await getVisibleExercises(tenant, user.id);
    return (
      <div className="mx-auto max-w-5xl">
        <Link href={`/app/rutinas/${r.id}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
          <ArrowLeft className="size-4" /> Volver sin guardar
        </Link>
        <h1 className="display mb-6 text-3xl md:text-4xl">Editar rutina</h1>
        <RoutineBuilder
          saveAction={saveRoutineAction}
          routine={{ id: r.id, name: r.name, description: r.description, goal: r.goal, level: r.level, split: r.split, sessionMinutes: r.sessionMinutes }}
          initialDays={days.map((d) => ({ name: d.name, focus: d.focus, items: d.items.map(({ item }) => ({ exerciseId: item.exerciseId, sets: item.sets, repsMin: item.repsMin, repsMax: item.repsMax, restSeconds: item.restSeconds, targetWeightKg: item.targetWeightKg, notes: item.notes })) }))}
          exercises={exercises.map((e) => ({ id: e.id, name: e.name, primaryMuscle: e.primaryMuscle, pattern: e.pattern, equipment: e.equipment }))}
        />
      </div>
    );
  }

  const dayMuscles = (items: (typeof days)[number]["items"]) => {
    const v: Partial<Record<MuscleId, number>> = {};
    for (const { exercise } of items) {
      for (const m of exercise.secondaryMuscles) if (m in MUSCLES) v[m as MuscleId] = Math.max(v[m as MuscleId] ?? 0, 0.5);
      if (exercise.primaryMuscle in MUSCLES) v[exercise.primaryMuscle as MuscleId] = 1;
    }
    return v;
  };
  const label = (map: Record<string, string>, k: string) => map[k] ?? k;

  return (
    <div>
      <Link href="/app/rutinas" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Rutinas
      </Link>
      {(sp.generada || sp.agregada || sp.guardada) && (
        <p className="mb-5 flex items-center gap-2 rounded-card border border-ok/30 bg-ok/8 p-4 text-sm">
          <CircleCheck className="size-4 text-ok" />
          {sp.generada ? "Rutina generada. Revisala y ajustala a tu gusto con “Editar”." : sp.agregada ? "Rutina agregada a tu perfil." : "Cambios guardados."}
        </p>
      )}
      <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow text-accent">{own ? (r.isActive ? "Tu rutina activa" : "Tu rutina") : "Biblioteca del gimnasio"}</p>
          <h1 className="display mt-2 text-3xl md:text-5xl">{r.name}</h1>
          {r.description && <p className="mt-3 text-muted">{r.description}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone="accent">{label(SPLITS, r.split)}</Badge>
            <Badge>{label(GOALS, r.goal)}</Badge>
            <Badge>{label(LEVELS, r.level)}</Badge>
            <Badge>
              <Clock className="size-3" /> ~{r.sessionMinutes} min
            </Badge>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {own ? (
            <>
              {!r.isActive && (
                <form action={activateRoutineAction}>
                  <input type="hidden" name="id" value={r.id} />
                  <SubmitButton variant="secondary">
                    <Star className="size-4" /> Activar
                  </SubmitButton>
                </form>
              )}
              <form action={duplicateRoutineAction}>
                <input type="hidden" name="id" value={r.id} />
                <SubmitButton variant="ghost">
                  <Copy className="size-4" /> Duplicar
                </SubmitButton>
              </form>
              <Link href={`/app/rutinas/${r.id}?editar=1`} className={buttonClass("primary", "md")}>
                <Pencil className="size-4" /> Editar
              </Link>
            </>
          ) : (
            entitlements.routines && (
              <form action={addFromLibraryAction}>
                <input type="hidden" name="routineId" value={r.id} />
                <SubmitButton>
                  <Plus className="size-4" /> Agregar a mi perfil
                </SubmitButton>
              </form>
            )
          )}
        </div>
      </div>

      <div className="space-y-4">
        {days.map((d, i) => (
          <Card key={d.id} className="grid gap-5 p-5 md:grid-cols-[1fr_220px] md:p-6">
            <div className="min-w-0">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="num text-xs text-muted">Día {i + 1}</p>
                  <h2 className="text-xl font-semibold">{d.name}</h2>
                  {d.focus && <p className="text-sm text-muted">{d.focus}</p>}
                </div>
                {own && entitlements.routines && d.items.length > 0 && (
                  <form action={startWorkoutAction}>
                    <input type="hidden" name="dayId" value={d.id} />
                    <SubmitButton size="sm" pendingText="Preparando…">
                      <Play className="size-3.5" /> Entrenar este día
                    </SubmitButton>
                  </form>
                )}
              </div>
              <ol className="divide-y divide-line">
                {d.items.map(({ item, exercise }, n) => (
                  <li key={item.id} className="flex items-center gap-3 py-2.5">
                    <span className="num w-5 text-xs text-muted">{n + 1}</span>
                    <span className="w-12 shrink-0 rounded bg-bg/50">
                      <ExercisePictogram pattern={exercise.pattern} primary={exercise.primaryMuscle} className="w-full" />
                    </span>
                    <Link href={`/app/ejercicios/${exercise.id}`} className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium hover:text-accent">{exercise.name}</span>
                      <span className="block text-xs text-muted">{MUSCLES[exercise.primaryMuscle as MuscleId]?.label}</span>
                    </Link>
                    <span className="num shrink-0 text-right text-sm">
                      {item.sets} × {item.repsMin === item.repsMax ? item.repsMin : `${item.repsMin}–${item.repsMax}`}
                      <span className="block text-[11px] text-muted">
                        {item.restSeconds}s{item.targetWeightKg ? ` · ${item.targetWeightKg} kg` : ""}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
              {d.items.length === 0 && <p className="text-sm text-muted">Día sin ejercicios.</p>}
            </div>
            <div className="hidden md:block">
              <MuscleMap values={dayMuscles(d.items)} className="h-60" showLegend={false} label={`Músculos de ${d.name}`} />
            </div>
          </Card>
        ))}
      </div>

      {r.recommendations.length > 0 && (
        <Card className="mt-6 p-5 md:p-6">
          <h2 className="font-semibold">Recomendaciones generales</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {r.recommendations.map((t) => (
              <li key={t} className="flex gap-2">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                {t}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-muted">Las rutinas son orientativas y no garantizan resultados. Consultá con un profesional ante cualquier lesión o condición de salud.</p>
        </Card>
      )}
    </div>
  );
}
