import { MUSCLES, type MuscleId } from "@/data/muscles";

/** Valores del mapa muscular para un ejercicio: principal = 1, secundarios = 0,5. */
export function exerciseMuscleValues(primary: string, secondary: string[]): Partial<Record<MuscleId, number>> {
  const v: Partial<Record<MuscleId, number>> = {};
  for (const m of secondary) if (m in MUSCLES) v[m as MuscleId] = 0.5;
  if (primary in MUSCLES) v[primary as MuscleId] = 1;
  return v;
}
