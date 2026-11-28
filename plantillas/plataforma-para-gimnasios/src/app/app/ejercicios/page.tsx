import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireFeature } from "@/server/access";
import { getVisibleExercises } from "@/server/queries/exercises";
import { PageHeader } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import { ExerciseLibrary } from "@/components/app/exercise-library";

export const metadata: Metadata = { title: "Ejercicios" };

export default async function ExercisesPage() {
  const { user, tenant } = await requireFeature("routines");
  const list = await getVisibleExercises(tenant, user.id);
  return (
    <div>
      <PageHeader
        eyebrow="Biblioteca"
        title="Ejercicios"
        description="Qué músculos trabaja cada ejercicio, cómo se hace y con qué equipamiento."
        actions={
          <Link href="/app/ejercicios/nuevo" className={buttonClass("secondary", "md")}>
            <Plus className="size-4" /> Ejercicio propio
          </Link>
        }
      />
      <ExerciseLibrary items={list.map((e) => ({ id: e.id, name: e.name, primaryMuscle: e.primaryMuscle, secondaryMuscles: e.secondaryMuscles, equipment: e.equipment, difficulty: e.difficulty, pattern: e.pattern, mine: e.ownerUserId === user.id }))} />
    </div>
  );
}
