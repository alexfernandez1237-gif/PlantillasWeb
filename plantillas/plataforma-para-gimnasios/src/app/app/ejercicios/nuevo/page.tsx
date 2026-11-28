import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireFeature } from "@/server/access";
import { createCustomExerciseAction } from "@/server/actions/routines";
import { DIFFICULTY, EQUIPMENT, MUSCLES, PATTERN_LABELS } from "@/data/muscles";
import { ActionForm } from "@/components/ui/action-form";
import { SubmitButton } from "@/components/ui/form";
import { Card, Label, PageHeader } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Nuevo ejercicio" };

export default async function NewExercisePage() {
  await requireFeature("routines");
  return (
    <div className="max-w-3xl">
      <Link href="/app/ejercicios" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Ejercicios
      </Link>
      <PageHeader eyebrow="Biblioteca" title="Ejercicio propio" description="Sumá un ejercicio que no está en la biblioteca. Solo lo ves vos y lo podés usar en tus rutinas y entrenamientos." />
      <Card className="p-5 md:p-6">
        <ActionForm action={createCustomExerciseAction} className="space-y-5">
          <div>
            <Label htmlFor="name">Nombre</Label>
            <input id="name" name="name" required maxLength={80} className="field" placeholder="Ej. Remo en máquina unilateral" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="primary">Músculo principal</Label>
              <select id="primary" name="primary" className="field" required defaultValue="">
                <option value="" disabled>
                  Elegí uno
                </option>
                {Object.entries(MUSCLES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="equipment">Equipamiento</Label>
              <select id="equipment" name="equipment" className="field">
                {Object.entries(EQUIPMENT).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="difficulty">Dificultad</Label>
              <select id="difficulty" name="difficulty" className="field" defaultValue="2">
                {Object.entries(DIFFICULTY).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="mechanics">Tipo</Label>
              <select id="mechanics" name="mechanics" className="field">
                <option value="compound">Compuesto (varias articulaciones)</option>
                <option value="isolation">Aislamiento (una articulación)</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="pattern" hint="Define la ilustración">
                Movimiento parecido
              </Label>
              <select id="pattern" name="pattern" className="field">
                {Object.entries(PATTERN_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <fieldset>
            <legend className="mb-2 text-[13px] font-medium text-fg/85">Músculos secundarios</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {Object.entries(MUSCLES).map(([k, v]) => (
                <label key={k} className="flex items-center gap-2 rounded-btn border border-line px-3 py-2 text-sm has-[:checked]:border-accent/60 has-[:checked]:bg-accent/8">
                  <input type="checkbox" name="secondary" value={k} className="size-4 accent-[var(--c-accent)]" />
                  {v.label}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <Label htmlFor="instructions" hint="Un paso por línea">
              Instrucciones
            </Label>
            <textarea id="instructions" name="instructions" rows={4} maxLength={1500} className="field" />
          </div>
          <SubmitButton size="lg">Crear ejercicio</SubmitButton>
        </ActionForm>
      </Card>
    </div>
  );
}
