/** Músculos que se muestran en el mapa corporal y se usan para filtrar ejercicios. */
export const MUSCLES = {
  chest: { label: "Pecho", group: "pecho" },
  front_delts: { label: "Deltoides anterior", group: "hombros" },
  side_delts: { label: "Deltoides lateral", group: "hombros" },
  rear_delts: { label: "Deltoides posterior", group: "hombros" },
  biceps: { label: "Bíceps", group: "biceps" },
  triceps: { label: "Tríceps", group: "triceps" },
  forearms: { label: "Antebrazos", group: "biceps" },
  abs: { label: "Recto abdominal", group: "abdomen" },
  obliques: { label: "Oblicuos", group: "abdomen" },
  traps: { label: "Trapecio", group: "espalda" },
  lats: { label: "Dorsales", group: "espalda" },
  upper_back: { label: "Romboides y espalda alta", group: "espalda" },
  lower_back: { label: "Lumbares", group: "espalda" },
  glutes: { label: "Glúteos", group: "gluteos" },
  quads: { label: "Cuádriceps", group: "cuadriceps" },
  hamstrings: { label: "Isquiotibiales", group: "isquiotibiales" },
  adductors: { label: "Aductores", group: "cuadriceps" },
  calves: { label: "Gemelos", group: "gemelos" },
} as const;

export type MuscleId = keyof typeof MUSCLES;

/** Categorías de filtro (las que ve el socio). */
export const MUSCLE_GROUPS = {
  pecho: "Pecho",
  espalda: "Espalda",
  hombros: "Hombros",
  biceps: "Bíceps",
  triceps: "Tríceps",
  cuadriceps: "Cuádriceps",
  isquiotibiales: "Isquiotibiales",
  gluteos: "Glúteos",
  gemelos: "Gemelos",
  abdomen: "Abdomen",
} as const;

export type MuscleGroup = keyof typeof MUSCLE_GROUPS;

export const EQUIPMENT = {
  barra: "Barra",
  mancuernas: "Mancuernas",
  maquina: "Máquina",
  polea: "Polea",
  peso_corporal: "Peso corporal",
  kettlebell: "Kettlebell",
  banda: "Banda elástica",
  smith: "Máquina Smith",
} as const;

export type Equipment = keyof typeof EQUIPMENT;

export const GOALS = {
  hipertrofia: "Hipertrofia",
  perdida_grasa: "Pérdida de grasa",
  fuerza: "Fuerza",
  resistencia: "Resistencia",
  acondicionamiento: "Acondicionamiento físico",
  recomposicion: "Recomposición corporal",
  principiante: "Principiante general",
} as const;

export type Goal = keyof typeof GOALS;

export const LEVELS = { principiante: "Principiante", intermedio: "Intermedio", avanzado: "Avanzado" } as const;
export type Level = keyof typeof LEVELS;

export const SPLITS = {
  full_body: "Full Body",
  upper_lower: "Upper / Lower",
  ppl: "Push Pull Legs",
  arnold: "Arnold Split",
  bro: "Bro Split",
  torso_pierna: "Torso / Pierna",
  fuerza: "Programa de fuerza",
  fuerza_acond: "Fuerza + acondicionamiento",
  custom: "Personalizada",
} as const;

export type Split = keyof typeof SPLITS;

/** Patrones de movimiento (pictogramas) para elegir al crear un ejercicio propio. */
export const PATTERN_LABELS: Record<string, string> = {
  bench: "Press acostado", incline: "Press inclinado", fly: "Aperturas", crossover: "Cruce de poleas", pushup: "Flexiones", dip: "Fondos",
  pullup: "Dominadas", pulldown: "Jalón", row: "Remo inclinado", row_seated: "Remo sentado", facepull: "Face pull", rearfly: "Vuelos posteriores",
  deadlift: "Peso muerto", rdl: "Peso muerto rumano", squat: "Sentadilla", legpress: "Prensa", lunge: "Estocada", legext: "Extensión de piernas",
  legcurl: "Curl de piernas", hipthrust: "Hip thrust", calf: "Gemelos", ohp: "Press de hombros", lateral: "Elevaciones laterales", shrug: "Encogimientos",
  curl: "Curl de brazos", pushdown: "Extensión en polea", lying_ext: "Press francés", overhead_ext: "Extensión sobre la cabeza",
  plank: "Plancha", crunch: "Abdominales", hanging_raise: "Elevación de piernas colgado", twist: "Giros rusos", swing: "Swing", farmer: "Caminata del granjero", burpee: "Burpee",
};

export const DIFFICULTY = { 1: "Principiante", 2: "Intermedio", 3: "Avanzado" } as const;
