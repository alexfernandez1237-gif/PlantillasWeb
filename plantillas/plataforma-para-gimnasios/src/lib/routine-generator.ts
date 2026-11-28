/**
 * Asistente de rutinas: arma una rutina a partir del objetivo, el nivel, los días, la duración,
 * la división (split), los músculos a priorizar, el equipamiento disponible y los ejercicios
 * preferidos o a evitar. Es una función pura (se prueba con tests unitarios).
 * Las rutinas generadas son recomendaciones generales, no prescripciones profesionales.
 */
import type { MuscleId } from "@/data/muscles";

export type GeneratorInput = {
  name: string;
  goal: string;
  level: string;
  daysPerWeek: number;
  sessionMinutes: number;
  split: string;
  focus: string[];
  equipment: string[];
  prefer: string[];
  avoid: string[];
};
export type LibraryExercise = { id: string; slug: string; name: string; primaryMuscle: string; secondaryMuscles: string[]; equipment: string; difficulty: number; mechanics: "compound" | "isolation" };
export type GeneratedItem = { exerciseId: string; sets: number; repsMin: number; repsMax: number; restSeconds: number; targetWeightKg: null; notes: null };

type DayTpl = { name: string; focus: string; muscles: MuscleId[] };
const UPPER: MuscleId[] = ["chest", "lats", "upper_back", "side_delts", "front_delts", "biceps", "triceps", "rear_delts"];
const LOWER: MuscleId[] = ["quads", "hamstrings", "glutes", "quads", "calves", "abs", "adductors"];
const FULL: MuscleId[] = ["quads", "chest", "lats", "hamstrings", "side_delts", "upper_back", "biceps", "triceps", "abs", "glutes"];

const SPLIT_DAYS: Record<string, DayTpl[]> = {
  full_body: [{ name: "Full Body", focus: "Todo el cuerpo", muscles: FULL }],
  custom: [{ name: "Día", focus: "Todo el cuerpo", muscles: FULL }],
  upper_lower: [
    { name: "Upper", focus: "Tren superior", muscles: UPPER },
    { name: "Lower", focus: "Tren inferior", muscles: LOWER },
  ],
  torso_pierna: [
    { name: "Torso", focus: "Pecho, espalda, hombros y brazos", muscles: UPPER },
    { name: "Pierna", focus: "Cuádriceps, isquios, glúteos y gemelos", muscles: LOWER },
  ],
  ppl: [
    { name: "Push", focus: "Pecho, hombros y tríceps", muscles: ["chest", "front_delts", "chest", "side_delts", "triceps", "triceps"] },
    { name: "Pull", focus: "Espalda, deltoides posterior y bíceps", muscles: ["lats", "upper_back", "lats", "rear_delts", "biceps", "biceps", "traps"] },
    { name: "Legs", focus: "Piernas y core", muscles: ["quads", "hamstrings", "glutes", "quads", "calves", "abs"] },
  ],
  arnold: [
    { name: "Pecho y espalda", focus: "Pecho y espalda", muscles: ["chest", "lats", "chest", "upper_back", "chest", "lats", "abs"] },
    { name: "Hombros y brazos", focus: "Hombros, bíceps y tríceps", muscles: ["front_delts", "side_delts", "biceps", "triceps", "rear_delts", "biceps", "triceps"] },
    { name: "Piernas", focus: "Piernas y core", muscles: ["quads", "hamstrings", "glutes", "quads", "calves", "abs"] },
  ],
  bro: [
    { name: "Pecho", focus: "Pecho", muscles: ["chest", "chest", "chest", "chest", "triceps"] },
    { name: "Espalda", focus: "Espalda", muscles: ["lats", "upper_back", "lats", "upper_back", "lower_back", "traps"] },
    { name: "Hombros", focus: "Hombros", muscles: ["front_delts", "side_delts", "rear_delts", "side_delts", "traps"] },
    { name: "Brazos", focus: "Bíceps y tríceps", muscles: ["biceps", "triceps", "biceps", "triceps", "forearms"] },
    { name: "Piernas", focus: "Piernas", muscles: ["quads", "hamstrings", "glutes", "quads", "calves", "abs"] },
  ],
  fuerza: [
    { name: "Sentadilla", focus: "Fuerza de piernas", muscles: ["quads", "hamstrings", "glutes", "abs"] },
    { name: "Press de banca", focus: "Fuerza de empuje", muscles: ["chest", "triceps", "front_delts", "upper_back"] },
    { name: "Peso muerto", focus: "Fuerza de cadena posterior", muscles: ["hamstrings", "lats", "upper_back", "abs"] },
    { name: "Press militar", focus: "Fuerza de hombros", muscles: ["front_delts", "lats", "triceps", "side_delts"] },
  ],
  fuerza_acond: [
    { name: "Fuerza superior", focus: "Fuerza de tren superior", muscles: ["chest", "lats", "front_delts", "upper_back"] },
    { name: "Acondicionamiento", focus: "Circuito metabólico", muscles: ["glutes", "abs", "quads", "chest", "obliques"] },
    { name: "Fuerza inferior", focus: "Fuerza de tren inferior", muscles: ["quads", "hamstrings", "glutes", "calves"] },
  ],
};

const PRESCRIPTION: Record<string, { compound: [number, number, number, number]; isolation: [number, number, number, number] }> = {
  hipertrofia: { compound: [4, 6, 10, 120], isolation: [3, 10, 15, 75] },
  fuerza: { compound: [5, 3, 5, 180], isolation: [3, 8, 10, 90] },
  resistencia: { compound: [3, 15, 20, 45], isolation: [3, 15, 20, 45] },
  perdida_grasa: { compound: [3, 8, 12, 75], isolation: [3, 12, 15, 45] },
  acondicionamiento: { compound: [3, 10, 15, 60], isolation: [3, 12, 15, 45] },
  recomposicion: { compound: [4, 6, 10, 105], isolation: [3, 10, 15, 60] },
  principiante: { compound: [3, 8, 12, 90], isolation: [2, 10, 15, 60] },
};

const MAX_DIFFICULTY: Record<string, number> = { principiante: 1, intermedio: 2, avanzado: 3 };
const LETTERS = ["A", "B", "C", "D"];

export function exercisesPerDay(minutes: number, goal: string) {
  const per = goal === "fuerza" ? 12 : goal === "resistencia" || goal === "perdida_grasa" ? 8 : 9.5;
  return Math.max(3, Math.min(9, Math.round((minutes - 8) / per)));
}

export function generateRoutine(library: LibraryExercise[], input: GeneratorInput) {
  const tpls = SPLIT_DAYS[input.split] ?? SPLIT_DAYS.full_body;
  const days = Math.max(1, Math.min(7, input.daysPerWeek));
  const pool = library.filter((e) => input.equipment.includes(e.equipment) && !input.avoid.includes(e.id));
  const maxDiff = MAX_DIFFICULTY[input.level] ?? 2;
  const rx = PRESCRIPTION[input.goal] ?? PRESCRIPTION.hipertrofia;
  const perDay = exercisesPerDay(input.sessionMinutes, input.goal);
  const used = new Map<string, number>(); // veces que se usó cada ejercicio (para variar entre días)

  const out: { name: string; focus: string; items: GeneratedItem[] }[] = [];
  for (let d = 0; d < days; d++) {
    const tpl = tpls[d % tpls.length];
    const round = Math.floor(d / tpls.length);
    const repeats = Math.ceil(days / tpls.length) > 1 && tpls.length < days;
    const name = input.split === "custom" || input.split === "full_body" ? (days > 1 ? `${tpl.name} ${LETTERS[d] ?? d + 1}` : tpl.name) : repeats ? `${tpl.name} ${LETTERS[round] ?? round + 1}` : tpl.name;
    // Músculos priorizados que trabaja este día: se suman al principio.
    const focusHere = input.focus.filter((m) => tpl.muscles.includes(m as MuscleId)) as MuscleId[];
    const muscles = [...focusHere, ...tpl.muscles];
    const chosen: LibraryExercise[] = [];
    for (let i = 0; chosen.length < perDay && i < muscles.length * 3; i++) {
      const muscle = muscles[i % muscles.length];
      const cands = pool
        .filter((e) => e.primaryMuscle === muscle && !chosen.includes(e) && e.difficulty <= Math.max(maxDiff, 1))
        .sort((a, b) => {
          const pref = Number(input.prefer.includes(b.id)) - Number(input.prefer.includes(a.id));
          if (pref) return pref;
          const comp = (chosen.length < 2 ? 1 : 0) * (Number(b.mechanics === "compound") - Number(a.mechanics === "compound"));
          if (comp) return comp;
          const use = (used.get(a.id) ?? 0) - (used.get(b.id) ?? 0);
          if (use) return use;
          return b.difficulty - a.difficulty || a.name.localeCompare(b.name);
        });
      const pick = cands[0];
      if (pick) chosen.push(pick);
    }
    // Compuestos primero
    chosen.sort((a, b) => Number(b.mechanics === "compound") - Number(a.mechanics === "compound"));
    for (const c of chosen) used.set(c.id, (used.get(c.id) ?? 0) + 1);
    out.push({
      name,
      focus: tpl.focus,
      items: chosen.map((e) => {
        const [sets, repsMin, repsMax, rest] = rx[e.mechanics];
        const adjSets = input.level === "principiante" ? Math.max(2, sets - 1) : input.level === "avanzado" ? sets + (e.mechanics === "compound" ? 1 : 0) : sets;
        return { exerciseId: e.id, sets: adjSets, repsMin, repsMax, restSeconds: rest, targetWeightKg: null, notes: null };
      }),
    });
  }
  const recommendations = [
    "Calentá 5–10 minutos y hacé 1–2 series livianas antes del primer ejercicio.",
    "Elegí cargas que te permitan terminar las repeticiones con buena técnica, dejando 1–2 en reserva.",
    "Cuando completes el máximo de repeticiones en todas las series, subí el peso un 2,5–5 %.",
    "Dormí bien y respetá al menos un día de descanso por semana.",
    "Es una rutina generada automáticamente con criterios generales: revisala con tu entrenador, sobre todo si tenés lesiones o condiciones médicas.",
  ];
  const description = `Rutina generada para ${input.daysPerWeek} ${input.daysPerWeek === 1 ? "día" : "días"} por semana, sesiones de ~${input.sessionMinutes} minutos.`;
  return { days: out, recommendations, description };
}
