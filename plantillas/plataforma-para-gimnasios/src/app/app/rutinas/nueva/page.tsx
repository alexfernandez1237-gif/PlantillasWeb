import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Wand2 } from "lucide-react";
import { requireFeature } from "@/server/access";
import { getVisibleExercises } from "@/server/queries/exercises";
import { generateRoutineAction } from "@/server/actions/routines";
import { EQUIPMENT, GOALS, LEVELS, MUSCLE_GROUPS, MUSCLES, SPLITS, type MuscleId } from "@/data/muscles";
import { ActionForm } from "@/components/ui/action-form";
import { SubmitButton } from "@/components/ui/form";
import { Card, Label, PageHeader } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Asistente de rutinas" };

const SPLIT_HELP: Record<string, string> = {
  full_body: "Todo el cuerpo en cada sesión. Ideal para 2–4 días.",
  upper_lower: "Alterna tren superior e inferior. Ideal para 4 días.",
  ppl: "Empuje, tracción y piernas. Ideal para 3 o 6 días.",
  arnold: "Pecho+espalda, hombros+brazos, piernas. 3 o 6 días.",
  bro: "Un grupo muscular por día. 5 días.",
  torso_pierna: "Como Upper/Lower, con más volumen de torso. 4–5 días.",
  fuerza: "Un levantamiento principal por día. 3–4 días.",
  fuerza_acond: "Fuerza y circuitos metabólicos. 3–4 días.",
  custom: "Cuerpo completo con días variados.",
};

export default async function GeneratorPage() {
  const { user, tenant } = await requireFeature("routines");
  const exercises = await getVisibleExercises(tenant, user.id);
  const byGroup = Object.entries(MUSCLE_GROUPS).map(([g, l]) => ({ g, l, items: exercises.filter((e) => MUSCLES[e.primaryMuscle as MuscleId]?.group === g) }));
  const chip = "flex items-center gap-2 rounded-btn border border-line px-3 py-2 text-sm has-[:checked]:border-accent/60 has-[:checked]:bg-accent/8";
  return (
    <div className="max-w-4xl">
      <Link href="/app/rutinas" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Rutinas
      </Link>
      <PageHeader eyebrow="Asistente" title="Armá tu rutina" description="Contanos cómo querés entrenar y armamos una propuesta. Después la podés editar ejercicio por ejercicio." />
      <ActionForm action={generateRoutineAction} className="space-y-4">
        <Card className="grid gap-4 p-5 md:grid-cols-2 md:p-6">
          <div className="md:col-span-2">
            <Label htmlFor="name">Nombre de la rutina</Label>
            <input id="name" name="name" required defaultValue="Mi rutina" maxLength={80} className="field" />
          </div>
          <div>
            <Label htmlFor="goal">Objetivo</Label>
            <select id="goal" name="goal" defaultValue={user.goal ?? "hipertrofia"} className="field">
              {Object.entries(GOALS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="level">Nivel</Label>
            <select id="level" name="level" defaultValue="intermedio" className="field">
              {Object.entries(LEVELS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="days">Días por semana</Label>
            <select id="days" name="daysPerWeek" defaultValue="4" className="field">
              {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                <option key={d} value={d}>
                  {d} {d === 1 ? "día" : "días"}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="min">Duración de cada sesión</Label>
            <select id="min" name="sessionMinutes" defaultValue="60" className="field">
              {[30, 45, 60, 75, 90].map((m) => (
                <option key={m} value={m}>
                  {m} minutos
                </option>
              ))}
            </select>
          </div>
        </Card>
        <Card className="p-5 md:p-6">
          <fieldset>
            <legend className="mb-3 font-semibold">División</legend>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(SPLITS).map(([v, l], i) => (
                <label key={v} className="flex cursor-pointer gap-3 rounded-btn border border-line p-3 has-[:checked]:border-accent has-[:checked]:bg-accent/8">
                  <input type="radio" name="split" value={v} defaultChecked={i === 1} className="mt-1 size-4 accent-[var(--c-accent)]" />
                  <span>
                    <span className="block text-sm font-semibold">{l}</span>
                    <span className="mt-0.5 block text-xs text-muted">{SPLIT_HELP[v]}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </Card>
        <Card className="grid gap-6 p-5 md:grid-cols-2 md:p-6">
          <fieldset>
            <legend className="mb-3 font-semibold">Músculos a priorizar</legend>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(MUSCLES).map(([k, v]) => (
                <label key={k} className={chip}>
                  <input type="checkbox" name="focus" value={k} className="size-4 accent-[var(--c-accent)]" />
                  {v.label}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 font-semibold">Equipamiento disponible</legend>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(EQUIPMENT).map(([k, v]) => (
                <label key={k} className={chip}>
                  <input type="checkbox" name="equipment" value={k} defaultChecked className="size-4 accent-[var(--c-accent)]" />
                  {v}
                </label>
              ))}
            </div>
          </fieldset>
        </Card>
        <Card className="p-5 md:p-6">
          <p className="font-semibold">Ejercicios preferidos y a evitar</p>
          <p className="mt-1 text-sm text-muted">Opcional. Los preferidos se eligen primero; los que evitás no aparecen (por ejemplo, por una molestia).</p>
          <div className="mt-4 space-y-2">
            {byGroup.map(({ g, l, items }) =>
              items.length ? (
                <details key={g} className="rounded-btn border border-line">
                  <summary className="cursor-pointer px-4 py-3 text-sm font-medium">
                    {l} <span className="text-muted">· {items.length}</span>
                  </summary>
                  <ul className="divide-y divide-line border-t border-line">
                    {items.map((e) => (
                      <li key={e.id} className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
                        <span className="min-w-0 truncate">{e.name}</span>
                        <span className="flex shrink-0 gap-3 text-xs">
                          <label className="flex items-center gap-1.5">
                            <input type="checkbox" name="prefer" value={e.id} className="size-4 accent-[var(--c-accent)]" /> Prefiero
                          </label>
                          <label className="flex items-center gap-1.5 text-muted">
                            <input type="checkbox" name="avoid" value={e.id} className="size-4 accent-[#ff5d5d]" /> Evitar
                          </label>
                        </span>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null,
            )}
          </div>
        </Card>
        <SubmitButton size="lg" className="w-full sm:w-auto" pendingText="Armando tu rutina…">
          <Wand2 className="size-4" /> Generar rutina
        </SubmitButton>
      </ActionForm>
    </div>
  );
}
