/**
 * Rutinas predefinidas de la biblioteca del gimnasio (se copian a cada gimnasio nuevo).
 * Son ejemplos generales: cada socio debe adaptarlas a su nivel, con supervisión profesional.
 */
import type { Goal, Level, Split } from "./muscles";

type Item = [slug: string, sets: number, repsMin: number, repsMax: number, restSec: number];

export interface RoutineTemplate {
  slug: string;
  name: string;
  goal: Goal;
  level: Level;
  split: Split;
  daysPerWeek: number;
  sessionMinutes: number;
  description: string;
  recommendations: string[];
  days: { name: string; focus: string; items: Item[] }[];
}

const GENERAL = [
  "Calentá 5–10 minutos antes de empezar y hacé 1–2 series de aproximación en el primer ejercicio.",
  "Elegí un peso que te permita completar las repeticiones con buena técnica, dejando 1–2 repeticiones en reserva.",
  "Cuando completes el máximo de repeticiones en todas las series, subí el peso un 2,5–5 %.",
  "Es un ejemplo general: adaptalo con tu entrenador si tenés lesiones, dolores o condiciones médicas.",
];

export const ROUTINE_TEMPLATES: RoutineTemplate[] = [
  {
    slug: "full-body-3-principiantes",
    name: "Full Body 3 días",
    goal: "principiante",
    level: "principiante",
    split: "full_body",
    daysPerWeek: 3,
    sessionMinutes: 50,
    description: "Todo el cuerpo en cada sesión, con ejercicios básicos y fáciles de aprender. Ideal para tus primeros meses.",
    recommendations: ["Dejá un día de descanso entre sesiones (por ejemplo, lunes, miércoles y viernes).", ...GENERAL],
    days: [
      { name: "Día A", focus: "Cuerpo completo", items: [["sentadilla-goblet", 3, 10, 12, 90], ["press-banca-mancuernas", 3, 10, 12, 90], ["jalon-pecho", 3, 10, 12, 90], ["puente-gluteos", 3, 12, 15, 60], ["plancha", 3, 30, 45, 45]] },
      { name: "Día B", focus: "Cuerpo completo", items: [["prensa", 3, 10, 12, 90], ["press-hombros-mancuernas", 3, 10, 12, 90], ["remo-sentado-polea", 3, 10, 12, 90], ["camilla-isquios", 3, 12, 15, 60], ["crunch", 3, 12, 15, 45]] },
      { name: "Día C", focus: "Cuerpo completo", items: [["zancadas", 3, 10, 12, 90], ["flexiones", 3, 8, 12, 60], ["remo-mancuerna", 3, 10, 12, 60], ["elevaciones-laterales", 2, 12, 15, 45], ["plancha", 3, 30, 45, 45]] },
    ],
  },
  {
    slug: "full-body-4-principiantes",
    name: "Full Body 4 días",
    goal: "principiante",
    level: "principiante",
    split: "full_body",
    daysPerWeek: 4,
    sessionMinutes: 45,
    description: "Cuatro sesiones cortas de cuerpo completo para sumar frecuencia mientras aprendés la técnica.",
    recommendations: ["Repartí los días con al menos un descanso cada dos sesiones.", ...GENERAL],
    days: [
      { name: "Día 1", focus: "Énfasis piernas", items: [["sentadilla-goblet", 3, 10, 12, 90], ["press-banca-mancuernas", 3, 10, 12, 90], ["jalon-pecho", 3, 10, 12, 90], ["crunch", 3, 12, 15, 45]] },
      { name: "Día 2", focus: "Énfasis empuje", items: [["prensa", 3, 10, 12, 90], ["press-hombros-maquina", 3, 10, 12, 90], ["remo-maquina", 3, 10, 12, 90], ["plancha", 3, 30, 40, 45]] },
      { name: "Día 3", focus: "Énfasis tirón", items: [["step-up", 3, 10, 12, 60], ["flexiones", 3, 8, 12, 60], ["remo-sentado-polea", 3, 10, 12, 90], ["curl-alternado", 2, 10, 12, 45]] },
      { name: "Día 4", focus: "Cadena posterior", items: [["peso-muerto-rumano", 3, 10, 12, 90], ["press-inclinado-mancuernas", 3, 10, 12, 90], ["face-pull", 3, 12, 15, 45], ["extension-triceps-polea", 2, 10, 12, 45]] },
    ],
  },
  {
    slug: "ppl-6-hipertrofia",
    name: "Push Pull Legs 6 días",
    goal: "hipertrofia",
    level: "avanzado",
    split: "ppl",
    daysPerWeek: 6,
    sessionMinutes: 70,
    description: "Empuje, tirón y piernas dos veces por semana. Mucho volumen para quienes ya entrenan hace tiempo.",
    recommendations: ["Orden sugerido: Push, Pull, Legs, Push, Pull, Legs y un día de descanso.", "Controlá la recuperación: si el rendimiento cae dos semanas seguidas, hacé una semana más liviana.", ...GENERAL],
    days: [
      { name: "Push A", focus: "Pecho, hombros y tríceps", items: [["press-banca-barra", 4, 6, 8, 150], ["press-hombros-mancuernas", 3, 8, 10, 120], ["press-inclinado-mancuernas", 3, 8, 12, 90], ["elevaciones-laterales", 4, 12, 15, 60], ["extension-triceps-polea", 3, 10, 12, 60]] },
      { name: "Pull A", focus: "Espalda y bíceps", items: [["dominadas", 4, 6, 10, 120], ["remo-barra", 4, 8, 10, 120], ["remo-sentado-polea", 3, 10, 12, 90], ["face-pull", 3, 12, 15, 60], ["curl-barra", 3, 8, 12, 60]] },
      { name: "Legs A", focus: "Cuádriceps y glúteos", items: [["sentadilla", 4, 6, 8, 180], ["peso-muerto-rumano", 3, 8, 10, 120], ["prensa", 3, 10, 12, 90], ["sillon-cuadriceps", 3, 12, 15, 60], ["gemelos-pie", 4, 10, 15, 60]] },
      { name: "Push B", focus: "Pecho, hombros y tríceps", items: [["press-militar", 4, 6, 8, 150], ["press-banca-mancuernas", 3, 8, 12, 90], ["cruce-poleas", 3, 12, 15, 60], ["elevaciones-laterales", 4, 12, 15, 60], ["press-frances", 3, 8, 12, 60]] },
      { name: "Pull B", focus: "Espalda y bíceps", items: [["jalon-pecho", 4, 8, 12, 90], ["remo-mancuerna", 3, 8, 12, 90], ["pullover-polea", 3, 12, 15, 60], ["pajaros", 3, 12, 15, 60], ["curl-martillo", 3, 10, 12, 60]] },
      { name: "Legs B", focus: "Isquios y glúteos", items: [["hip-thrust", 4, 8, 10, 120], ["sentadilla-bulgara", 3, 8, 10, 90], ["camilla-isquios", 3, 10, 12, 60], ["aduccion-cadera", 3, 12, 15, 60], ["gemelos-sentado", 4, 12, 15, 45]] },
    ],
  },
  {
    slug: "upper-lower-4-hipertrofia",
    name: "Upper / Lower 4 días",
    goal: "hipertrofia",
    level: "intermedio",
    split: "upper_lower",
    daysPerWeek: 4,
    sessionMinutes: 65,
    description: "Tren superior e inferior dos veces por semana. Un equilibrio muy eficiente entre volumen y recuperación.",
    recommendations: ["Orden sugerido: Upper, Lower, descanso, Upper, Lower, descanso, descanso.", ...GENERAL],
    days: [
      { name: "Upper A", focus: "Fuerza tren superior", items: [["press-banca-barra", 4, 6, 8, 150], ["remo-barra", 4, 6, 8, 150], ["press-hombros-mancuernas", 3, 8, 10, 90], ["jalon-pecho", 3, 10, 12, 90], ["curl-barra", 2, 10, 12, 60], ["extension-triceps-polea", 2, 10, 12, 60]] },
      { name: "Lower A", focus: "Fuerza tren inferior", items: [["sentadilla", 4, 6, 8, 180], ["peso-muerto-rumano", 3, 8, 10, 120], ["prensa", 3, 10, 12, 90], ["camilla-isquios", 3, 10, 12, 60], ["gemelos-pie", 3, 12, 15, 60]] },
      { name: "Upper B", focus: "Volumen tren superior", items: [["press-inclinado-mancuernas", 4, 8, 12, 90], ["remo-sentado-polea", 4, 10, 12, 90], ["elevaciones-laterales", 4, 12, 15, 60], ["dominadas", 3, 6, 10, 120], ["curl-martillo", 3, 10, 12, 60], ["press-frances", 3, 10, 12, 60]] },
      { name: "Lower B", focus: "Volumen tren inferior", items: [["hip-thrust", 4, 8, 12, 90], ["sentadilla-bulgara", 3, 10, 12, 90], ["sillon-cuadriceps", 3, 12, 15, 60], ["camilla-isquios", 3, 12, 15, 60], ["elevacion-piernas", 3, 10, 15, 60]] },
    ],
  },
  {
    slug: "arnold-6-hipertrofia",
    name: "Arnold Split 6 días",
    goal: "hipertrofia",
    level: "avanzado",
    split: "arnold",
    daysPerWeek: 6,
    sessionMinutes: 75,
    description: "Pecho y espalda, hombros y brazos, y piernas, dos veces por semana. Para quienes buscan mucho volumen y ya tienen buena base.",
    recommendations: ["Es exigente: priorizá dormir bien y comer suficiente.", ...GENERAL],
    days: [
      { name: "Pecho y espalda A", focus: "Pecho y espalda", items: [["press-banca-barra", 4, 6, 10, 120], ["dominadas", 4, 6, 10, 120], ["press-inclinado-mancuernas", 3, 8, 12, 90], ["remo-barra", 3, 8, 10, 90], ["aperturas-mancuernas", 3, 12, 15, 60], ["pullover-polea", 3, 12, 15, 60]] },
      { name: "Hombros y brazos A", focus: "Hombros, bíceps y tríceps", items: [["press-arnold", 4, 8, 10, 90], ["elevaciones-laterales", 4, 12, 15, 60], ["pajaros", 3, 12, 15, 60], ["curl-barra", 3, 8, 12, 60], ["press-frances", 3, 8, 12, 60], ["curl-martillo", 3, 10, 12, 45]] },
      { name: "Piernas A", focus: "Piernas completas", items: [["sentadilla", 4, 6, 8, 180], ["peso-muerto-rumano", 3, 8, 10, 120], ["prensa", 3, 10, 12, 90], ["camilla-isquios", 3, 10, 12, 60], ["gemelos-pie", 4, 12, 15, 45]] },
      { name: "Pecho y espalda B", focus: "Pecho y espalda", items: [["press-banca-mancuernas", 4, 8, 12, 90], ["jalon-pecho", 4, 8, 12, 90], ["cruce-poleas", 3, 12, 15, 60], ["remo-sentado-polea", 3, 10, 12, 90], ["fondos-paralelas", 3, 8, 12, 90]] },
      { name: "Hombros y brazos B", focus: "Hombros, bíceps y tríceps", items: [["press-militar", 4, 6, 8, 120], ["elevaciones-laterales", 4, 12, 15, 60], ["face-pull", 3, 12, 15, 60], ["curl-alternado", 3, 10, 12, 60], ["extension-triceps-cabeza", 3, 10, 12, 60], ["encogimientos", 3, 10, 12, 60]] },
      { name: "Piernas B", focus: "Glúteos e isquios", items: [["hip-thrust", 4, 8, 10, 120], ["sentadilla-bulgara", 3, 8, 10, 90], ["sillon-cuadriceps", 3, 12, 15, 60], ["camilla-isquios", 3, 12, 15, 60], ["gemelos-sentado", 4, 12, 15, 45]] },
    ],
  },
  {
    slug: "torso-pierna-5-hipertrofia",
    name: "Torso / Pierna 5 días",
    goal: "hipertrofia",
    level: "intermedio",
    split: "torso_pierna",
    daysPerWeek: 5,
    sessionMinutes: 65,
    description: "Alterna torso y pierna en cinco días, con un día extra de torso para pecho, espalda y brazos.",
    recommendations: ["Orden sugerido: Torso, Pierna, Torso, descanso, Pierna, Torso, descanso.", ...GENERAL],
    days: [
      { name: "Torso 1", focus: "Pecho y espalda", items: [["press-banca-barra", 4, 6, 8, 120], ["remo-barra", 4, 8, 10, 120], ["press-hombros-mancuernas", 3, 8, 12, 90], ["jalon-pecho", 3, 10, 12, 90], ["elevaciones-laterales", 3, 12, 15, 60]] },
      { name: "Pierna 1", focus: "Cuádriceps", items: [["sentadilla", 4, 6, 8, 180], ["prensa", 3, 10, 12, 90], ["sillon-cuadriceps", 3, 12, 15, 60], ["camilla-isquios", 3, 10, 12, 60], ["gemelos-pie", 4, 12, 15, 45]] },
      { name: "Torso 2", focus: "Hombros y brazos", items: [["press-militar", 4, 6, 8, 120], ["dominadas", 3, 6, 10, 120], ["press-inclinado-mancuernas", 3, 8, 12, 90], ["curl-barra", 3, 10, 12, 60], ["extension-triceps-polea", 3, 10, 12, 60]] },
      { name: "Pierna 2", focus: "Glúteos e isquios", items: [["peso-muerto-rumano", 4, 8, 10, 120], ["hip-thrust", 4, 8, 12, 90], ["sentadilla-bulgara", 3, 10, 12, 90], ["abduccion-cadera", 3, 15, 20, 45], ["elevacion-piernas", 3, 10, 15, 60]] },
      { name: "Torso 3", focus: "Volumen torso", items: [["press-banca-mancuernas", 3, 10, 12, 90], ["remo-sentado-polea", 3, 10, 12, 90], ["cruce-poleas", 3, 12, 15, 60], ["face-pull", 3, 12, 15, 60], ["curl-martillo", 3, 10, 12, 45], ["press-frances", 3, 10, 12, 45]] },
    ],
  },
  {
    slug: "bro-split-5",
    name: "Bro Split 5 días",
    goal: "hipertrofia",
    level: "intermedio",
    split: "bro",
    daysPerWeek: 5,
    sessionMinutes: 60,
    description: "Un grupo muscular por día: la rutina clásica de gimnasio, con mucho volumen por músculo.",
    recommendations: ["Cada músculo se entrena una vez por semana: cuidá la intensidad de cada sesión.", ...GENERAL],
    days: [
      { name: "Pecho", focus: "Pecho", items: [["press-banca-barra", 4, 6, 10, 120], ["press-inclinado-mancuernas", 4, 8, 12, 90], ["aperturas-mancuernas", 3, 12, 15, 60], ["cruce-poleas", 3, 12, 15, 60], ["fondos-paralelas", 3, 8, 12, 90]] },
      { name: "Espalda", focus: "Espalda", items: [["dominadas", 4, 6, 10, 120], ["remo-barra", 4, 8, 10, 120], ["jalon-pecho", 3, 10, 12, 90], ["remo-mancuerna", 3, 10, 12, 60], ["hiperextensiones", 3, 12, 15, 60]] },
      { name: "Hombros", focus: "Hombros", items: [["press-militar", 4, 6, 8, 120], ["press-arnold", 3, 8, 12, 90], ["elevaciones-laterales", 4, 12, 15, 60], ["pajaros", 4, 12, 15, 60], ["encogimientos", 3, 10, 12, 60]] },
      { name: "Piernas", focus: "Piernas", items: [["sentadilla", 4, 6, 8, 180], ["prensa", 4, 10, 12, 90], ["peso-muerto-rumano", 3, 8, 10, 120], ["sillon-cuadriceps", 3, 12, 15, 60], ["gemelos-pie", 4, 12, 15, 45]] },
      { name: "Brazos", focus: "Bíceps y tríceps", items: [["curl-barra", 4, 8, 12, 60], ["press-frances", 4, 8, 12, 60], ["curl-martillo", 3, 10, 12, 45], ["extension-triceps-polea", 3, 10, 12, 45], ["curl-polea", 3, 12, 15, 45]] },
    ],
  },
  {
    slug: "full-body-3-perdida-grasa",
    name: "Full Body 3 días (pérdida de grasa)",
    goal: "perdida_grasa",
    level: "principiante",
    split: "full_body",
    daysPerWeek: 3,
    sessionMinutes: 55,
    description: "Fuerza de cuerpo completo con descansos cortos y un bloque final de acondicionamiento.",
    recommendations: [
      "La pérdida de grasa depende sobre todo de la alimentación y del gasto total: esta rutina ayuda a mantener la masa muscular.",
      "Sumá caminatas o actividad ligera los días libres.",
      ...GENERAL,
    ],
    days: [
      { name: "Día A", focus: "Fuerza + circuito", items: [["sentadilla-goblet", 3, 10, 12, 60], ["press-banca-mancuernas", 3, 10, 12, 60], ["remo-sentado-polea", 3, 10, 12, 60], ["kettlebell-swing", 3, 15, 20, 45], ["mountain-climbers", 3, 30, 40, 30]] },
      { name: "Día B", focus: "Fuerza + circuito", items: [["prensa", 3, 12, 15, 60], ["press-hombros-mancuernas", 3, 10, 12, 60], ["jalon-pecho", 3, 10, 12, 60], ["burpees", 3, 10, 12, 45], ["plancha", 3, 30, 45, 30]] },
      { name: "Día C", focus: "Fuerza + circuito", items: [["zancadas", 3, 10, 12, 60], ["flexiones", 3, 10, 15, 45], ["remo-mancuerna", 3, 10, 12, 60], ["paseo-granjero", 3, 30, 40, 60], ["remo-ergometro", 1, 8, 10, 0]] },
    ],
  },
  {
    slug: "fuerza-acondicionamiento-4",
    name: "Fuerza + acondicionamiento 4 días",
    goal: "perdida_grasa",
    level: "intermedio",
    split: "fuerza_acond",
    daysPerWeek: 4,
    sessionMinutes: 60,
    description: "Dos días de fuerza y dos de acondicionamiento metabólico para mejorar la composición corporal.",
    recommendations: ["Separá los días de fuerza de los de acondicionamiento para rendir mejor en cada uno.", ...GENERAL],
    days: [
      { name: "Fuerza A", focus: "Tren inferior + empuje", items: [["sentadilla", 4, 5, 6, 150], ["press-banca-barra", 4, 5, 6, 150], ["peso-muerto-rumano", 3, 8, 10, 90], ["plancha", 3, 40, 60, 45]] },
      { name: "Acondicionamiento A", focus: "Metabólico", items: [["kettlebell-swing", 4, 15, 20, 45], ["burpees", 4, 10, 12, 45], ["remo-ergometro", 4, 2, 3, 60], ["mountain-climbers", 4, 30, 40, 30]] },
      { name: "Fuerza B", focus: "Bisagra + tirón", items: [["peso-muerto", 4, 4, 6, 180], ["press-militar", 4, 5, 6, 150], ["dominadas", 4, 5, 8, 120], ["paseo-granjero", 3, 30, 40, 60]] },
      { name: "Acondicionamiento B", focus: "Metabólico", items: [["saltos-cajon", 4, 8, 10, 60], ["zancadas", 3, 12, 14, 45], ["flexiones", 3, 12, 15, 45], ["russian-twist", 3, 20, 30, 30]] },
    ],
  },
  {
    slug: "fuerza-3",
    name: "Programa de fuerza 3 días",
    goal: "fuerza",
    level: "intermedio",
    split: "fuerza",
    daysPerWeek: 3,
    sessionMinutes: 70,
    description: "Pocas repeticiones con cargas altas en los básicos: sentadilla, press de banca, peso muerto y press militar.",
    recommendations: ["Descansá 2–3 minutos entre series pesadas.", "Usá un compañero o soportes de seguridad en sentadilla y banca.", ...GENERAL],
    days: [
      { name: "Día A", focus: "Sentadilla + banca", items: [["sentadilla", 5, 3, 5, 180], ["press-banca-barra", 5, 3, 5, 180], ["remo-barra", 3, 6, 8, 120], ["plancha", 3, 45, 60, 60]] },
      { name: "Día B", focus: "Peso muerto + militar", items: [["peso-muerto", 5, 3, 5, 210], ["press-militar", 5, 3, 5, 180], ["dominadas", 3, 5, 8, 120], ["elevacion-piernas", 3, 8, 12, 60]] },
      { name: "Día C", focus: "Sentadilla + banca (volumen)", items: [["sentadilla", 4, 5, 6, 180], ["press-banca-barra", 4, 5, 6, 150], ["peso-muerto-rumano", 3, 6, 8, 120], ["face-pull", 3, 12, 15, 60]] },
    ],
  },
  {
    slug: "fuerza-4",
    name: "Programa de fuerza 4 días",
    goal: "fuerza",
    level: "avanzado",
    split: "fuerza",
    daysPerWeek: 4,
    sessionMinutes: 75,
    description: "Un día pesado por levantamiento principal, con accesorios para sostener el progreso.",
    recommendations: ["Registrá tus cargas: la plataforma calcula tu 1RM estimado y tus récords.", ...GENERAL],
    days: [
      { name: "Sentadilla", focus: "Sentadilla pesada", items: [["sentadilla", 5, 3, 5, 210], ["prensa", 3, 8, 10, 120], ["camilla-isquios", 3, 10, 12, 60], ["plancha", 3, 45, 60, 60]] },
      { name: "Banca", focus: "Press de banca pesado", items: [["press-banca-barra", 5, 3, 5, 180], ["press-inclinado-mancuernas", 3, 8, 10, 90], ["remo-mancuerna", 3, 8, 10, 90], ["extension-triceps-polea", 3, 10, 12, 60]] },
      { name: "Peso muerto", focus: "Peso muerto pesado", items: [["peso-muerto", 5, 2, 4, 240], ["peso-muerto-rumano", 3, 6, 8, 120], ["dominadas", 4, 5, 8, 120], ["hiperextensiones", 3, 10, 12, 60]] },
      { name: "Press militar", focus: "Press militar pesado", items: [["press-militar", 5, 3, 5, 180], ["fondos-paralelas", 3, 6, 10, 120], ["remo-barra", 3, 6, 8, 120], ["elevaciones-laterales", 3, 12, 15, 45]] },
    ],
  },
];
