import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { requireFeature } from "@/server/access";
import { getWorkout, previousPerformance } from "@/server/queries/workout";
import { getVisibleExercises } from "@/server/queries/exercises";
import { WorkoutSession } from "@/components/app/workout-session";

export const metadata: Metadata = { title: "Entrenando" };

export default async function WorkoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, tenant } = await requireFeature("workoutMode");
  const w = await getWorkout(tenant, user.id, id);
  if (!w) notFound();
  if (w.session.status !== "in_progress") redirect(`/app/entrenar/${w.session.id}/resumen`);
  const exIds = [...new Set(w.rows.map((r) => r.exercise.id))];
  const [prev, library] = await Promise.all([previousPerformance(tenant, user.id, exIds, w.session.id), getVisibleExercises(tenant, user.id)]);
  const exercises = Object.fromEntries(
    w.rows.map(({ exercise: e }) => [e.id, { id: e.id, name: e.name, primaryMuscle: e.primaryMuscle, pattern: e.pattern, equipment: e.equipment, previous: prev[e.id] ?? [] }]),
  );
  return (
    <WorkoutSession
      session={{ id: w.session.id, title: w.session.title, startedAt: w.session.startedAt.toISOString() }}
      initialSets={w.rows.map(({ set }) => ({ id: set.id, exerciseId: set.exerciseId, exerciseOrder: set.exerciseOrder, setNumber: set.setNumber, targetReps: set.targetReps, reps: set.reps, weightKg: set.weightKg, restSeconds: set.restSeconds, completed: set.completed }))}
      exercises={exercises}
      library={library.map((e) => ({ id: e.id, name: e.name, primaryMuscle: e.primaryMuscle, pattern: e.pattern, equipment: e.equipment }))}
    />
  );
}
