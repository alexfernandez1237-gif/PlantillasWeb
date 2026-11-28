import type { Metadata } from "next";
import { and, asc, eq, isNull } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import { requireStaffPage } from "@/server/staff";
import { isAdmin } from "@/server/auth";
import { deleteExerciseAction, saveExerciseAction } from "@/server/actions/admin/training";
import { DIFFICULTY, EQUIPMENT, MUSCLES, PATTERN_LABELS, type MuscleId } from "@/data/muscles";
import { ActionForm } from "@/components/ui/action-form";
import { SubmitButton } from "@/components/ui/form";
import { Card, Label, PageHeader } from "@/components/ui/primitives";
import { ExercisePictogram } from "@/components/viz/exercise-pictogram";

export const metadata: Metadata = { title: "Ejercicios" };
type Ex = typeof s.exercises.$inferSelect;

function ExerciseForm({ e }: { e?: Ex }) {
  return (
    <ActionForm action={saveExerciseAction} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={e?.id ?? ""} />
      <div className="sm:col-span-2">
        <Label htmlFor={`n-${e?.id}`}>Nombre</Label>
        <input id={`n-${e?.id}`} name="name" defaultValue={e?.name} required className="field" />
      </div>
      <label className="text-[13px]">
        Músculo principal
        <select name="primary" defaultValue={e?.primaryMuscle} className="field mt-1.5">
          {Object.entries(MUSCLES).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
      </label>
      <label className="text-[13px]">
        Equipamiento
        <select name="equipment" defaultValue={e?.equipment} className="field mt-1.5">
          {Object.entries(EQUIPMENT).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <label className="text-[13px]">
        Dificultad
        <select name="difficulty" defaultValue={e?.difficulty ?? 2} className="field mt-1.5">
          {Object.entries(DIFFICULTY).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <label className="text-[13px]">
        Tipo
        <select name="mechanics" defaultValue={e?.mechanics ?? "compound"} className="field mt-1.5">
          <option value="compound">Compuesto</option>
          <option value="isolation">Aislamiento</option>
        </select>
      </label>
      <label className="text-[13px] sm:col-span-2">
        Ilustración (movimiento)
        <select name="pattern" defaultValue={e?.pattern ?? "squat"} className="field mt-1.5">
          {Object.entries(PATTERN_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <fieldset className="sm:col-span-2">
        <legend className="mb-1.5 text-[13px]">Secundarios</legend>
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(MUSCLES).map(([k, v]) => (
            <label key={k} className="flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-xs has-[:checked]:border-accent/60 has-[:checked]:bg-accent/10">
              <input type="checkbox" name="secondary" value={k} defaultChecked={e?.secondaryMuscles.includes(k)} className="size-3.5 accent-[var(--c-accent)]" />
              {v.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="sm:col-span-2">
        <Label htmlFor={`i-${e?.id}`} hint="Un paso por línea">
          Instrucciones
        </Label>
        <textarea id={`i-${e?.id}`} name="instructions" rows={3} defaultValue={e?.instructions.join("\n")} className="field" />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor={`t-${e?.id}`}>Consejo</Label>
        <input id={`t-${e?.id}`} name="tips" defaultValue={e?.tips ?? ""} className="field" />
      </div>
      <div className="sm:col-span-2">
        <SubmitButton size="sm">{e ? "Guardar" : "Crear ejercicio"}</SubmitButton>
      </div>
    </ActionForm>
  );
}

export default async function ExercisesAdmin({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const sp = await searchParams;
  const { user, tenant } = await requireStaffPage();
  const db = await getDb();
  const all = await db.select().from(s.exercises).where(and(eq(s.exercises.tenantId, tenant.id), isNull(s.exercises.ownerUserId))).orderBy(asc(s.exercises.name));
  const q = (sp.q ?? "").toLowerCase();
  const list = q ? all.filter((e) => e.name.toLowerCase().includes(q)) : all;
  return (
    <div className="space-y-4">
      <PageHeader eyebrow="Entrenamiento" title="Biblioteca de ejercicios" description={`${all.length} ejercicios. Los socios ven el mapa muscular, las instrucciones y la animación de cada uno.`} />
      <form className="max-w-sm">
        <input name="q" defaultValue={sp.q} placeholder="Buscar ejercicio" className="field" aria-label="Buscar ejercicio" />
      </form>
      <Card className="p-5">
        <details>
          <summary className="cursor-pointer font-semibold">+ Nuevo ejercicio</summary>
          <div className="mt-4">
            <ExerciseForm />
          </div>
        </details>
      </Card>
      <ul className="grid gap-3 lg:grid-cols-2">
        {list.map((e) => (
          <li key={e.id}>
            <Card className="p-4">
              <details>
                <summary className="flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
                  <span className="w-14 shrink-0 rounded bg-bg/50">
                    <ExercisePictogram pattern={e.pattern} primary={e.primaryMuscle} className="w-full" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{e.name}</span>
                    <span className="block text-xs text-muted">
                      {MUSCLES[e.primaryMuscle as MuscleId]?.label} · {EQUIPMENT[e.equipment as keyof typeof EQUIPMENT]}
                    </span>
                  </span>
                  <span className="text-xs text-muted">Editar ›</span>
                </summary>
                <div className="mt-4 border-t border-line pt-4">
                  <ExerciseForm e={e} />
                  {isAdmin(user.role) && (
                    <ActionForm action={deleteExerciseAction} className="mt-3">
                      <input type="hidden" name="id" value={e.id} />
                      <SubmitButton size="sm" variant="danger">
                        Eliminar
                      </SubmitButton>
                    </ActionForm>
                  )}
                </div>
              </details>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
