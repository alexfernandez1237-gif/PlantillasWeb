import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lightbulb, Trash2 } from "lucide-react";
import { requireFeature } from "@/server/access";
import { getExercise, getMyRoutineDays } from "@/server/queries/exercises";
import { getExerciseProgress } from "@/server/queries/member";
import { addExerciseToRoutineDayAction, deleteCustomExerciseAction } from "@/server/actions/routines";
import { DIFFICULTY, EQUIPMENT, MUSCLES, type MuscleId } from "@/data/muscles";
import { Badge, Card, SectionTitle, Stat } from "@/components/ui/primitives";
import { ActionForm } from "@/components/ui/action-form";
import { ConfirmSubmit, SubmitButton } from "@/components/ui/form";
import { MuscleMap } from "@/components/viz/muscle-map";
import { exerciseMuscleValues } from "@/lib/muscle-values";
import { ExercisePictogram } from "@/components/viz/exercise-pictogram";
import { LineChart } from "@/components/viz/charts";
import { kg } from "@/components/app/format";

export const metadata: Metadata = { title: "Ejercicio" };

export default async function ExerciseDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, tenant, entitlements } = await requireFeature("routines");
  const ex = await getExercise(tenant, user.id, id);
  if (!ex) notFound();
  const [history, days] = await Promise.all([getExerciseProgress(tenant, user.id, ex.id), entitlements.routines ? getMyRoutineDays(tenant, user.id) : Promise.resolve([])]);
  const best = history.length ? Math.max(...history.map((h) => h.e1rm)) : null;
  const top = history.length ? Math.max(...history.map((h) => h.top)) : null;
  const muscleLabel = (m: string) => MUSCLES[m as MuscleId]?.label ?? m;

  return (
    <div>
      <Link href="/app/ejercicios" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Ejercicios
      </Link>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-accent">
            {muscleLabel(ex.primaryMuscle)} · {ex.mechanics === "compound" ? "Compuesto" : "Aislamiento"}
          </p>
          <h1 className="display mt-2 text-3xl md:text-5xl">{ex.name}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge>{EQUIPMENT[ex.equipment as keyof typeof EQUIPMENT] ?? ex.equipment}</Badge>
            <Badge tone="accent">{DIFFICULTY[ex.difficulty as 1 | 2 | 3]}</Badge>
            {ex.ownerUserId && <Badge tone="info">Ejercicio propio</Badge>}
          </div>
        </div>
        {ex.ownerUserId === user.id && (
          <form action={deleteCustomExerciseAction}>
            <input type="hidden" name="id" value={ex.id} />
            <ConfirmSubmit confirm="¿Eliminar este ejercicio? Se borra de tus rutinas e historial.">
              <Trash2 className="size-4" /> Eliminar
            </ConfirmSubmit>
          </form>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr_1fr]">
        <Card className="p-5 lg:row-span-2">
          <SectionTitle title="Músculos que trabaja" />
          <MuscleMap values={exerciseMuscleValues(ex.primaryMuscle, ex.secondaryMuscles)} className="h-[380px]" label={`Músculos de ${ex.name}`} />
          <div className="mt-4 space-y-2 text-sm">
            <p>
              <span className="mr-2 inline-block size-2.5 rounded-sm bg-accent" /> <strong>Principal:</strong> {muscleLabel(ex.primaryMuscle)}
            </p>
            {ex.secondaryMuscles.length > 0 && (
              <p>
                <span className="mr-2 inline-block size-2.5 rounded-sm bg-[color-mix(in_oklab,var(--c-accent)_48%,var(--c-surface))]" /> <strong>Secundarios:</strong> {ex.secondaryMuscles.map(muscleLabel).join(", ")}
              </p>
            )}
          </div>
        </Card>
        <Card className="p-5">
          <SectionTitle title="Movimiento" />
          <div className="rounded-card bg-bg/60 p-2">
            <ExercisePictogram pattern={ex.pattern} primary={ex.primaryMuscle} animate className="w-full" title={`Animación de ${ex.name}`} />
          </div>
          <p className="mt-2 text-center text-[11px] text-muted">Ilustración esquemática del movimiento</p>
        </Card>
        <Card className="p-5">
          <SectionTitle title="Cómo hacerlo" />
          <ol className="space-y-3 text-sm">
            {ex.instructions.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="num grid size-6 shrink-0 place-items-center rounded-full bg-accent/15 text-xs font-semibold text-accent">{i + 1}</span>
                <span className="leading-relaxed text-fg/85">{step}</span>
              </li>
            ))}
          </ol>
          {ex.tips && (
            <p className="mt-4 flex gap-2 rounded-btn bg-surface-2/60 p-3 text-sm">
              <Lightbulb className="mt-0.5 size-4 shrink-0 text-warn" />
              <span className="text-fg/85">{ex.tips}</span>
            </p>
          )}
        </Card>
        <Card className="p-5 lg:col-span-2">
          <SectionTitle title="Tu historial" />
          {history.length ? (
            <>
              <div className="mb-4 grid grid-cols-3 gap-3">
                <Stat label="1RM estimado" value={kg(best)} />
                <Stat label="Mayor peso" value={kg(top)} />
                <Stat label="Sesiones" value={history.length} />
              </div>
              {history.length > 1 && (
                <LineChart
                  series={[
                    { id: "top", label: "Serie más pesada", points: history.map((h) => ({ x: h.date, y: h.top })), tone: "muted" },
                    { id: "e1rm", label: "1RM estimado", points: history.map((h) => ({ x: h.date, y: h.e1rm })) },
                  ]}
                  unit="kg"
                  height={220}
                  ariaLabel={`Evolución de cargas en ${ex.name}`}
                />
              )}
            </>
          ) : (
            <p className="py-6 text-center text-sm text-muted">Todavía no registraste este ejercicio.</p>
          )}
        </Card>
      </div>

      {entitlements.routines && (
        <Card className="mt-4 p-5">
          <SectionTitle title="Agregar a mi rutina" />
          {days.length ? (
            <ActionForm action={addExerciseToRoutineDayAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <input type="hidden" name="exerciseId" value={ex.id} />
              <label className="flex-1">
                <span className="mb-1.5 block text-[13px] font-medium text-fg/85">Día</span>
                <select name="dayId" className="field">
                  {days.map((d) => (
                    <option key={d.dayId} value={d.dayId}>
                      {d.routineName}
                      {d.active ? " (activa)" : ""} — {d.dayName}
                    </option>
                  ))}
                </select>
              </label>
              <SubmitButton>Agregar (3 × 8–12)</SubmitButton>
            </ActionForm>
          ) : (
            <p className="text-sm text-muted">
              Primero creá una rutina en{" "}
              <Link href="/app/rutinas" className="text-accent underline">
                Rutinas
              </Link>
              .
            </p>
          )}
        </Card>
      )}
    </div>
  );
}
