/**
 * Indicadores corporales ESTIMADOS. No son diagnósticos médicos.
 *  - IMC: se calcula solo con peso y altura. No distingue grasa de músculo.
 *  - % de grasa: estimación con la fórmula de la Marina de EE. UU. (US Navy), que usa circunferencias.
 *  - La medición clínica (DEXA, bioimpedancia médica, pliegues con profesional) requiere métodos específicos.
 */

export function bmi(weightKg: number, heightCm: number): number {
  const m = heightCm / 100;
  return weightKg / (m * m);
}

export type BmiClass = { key: "bajo" | "normal" | "sobrepeso" | "obesidad"; label: string };

/** Clasificación de la OMS para adultos (orientativa). */
export function bmiClass(value: number): BmiClass {
  if (value < 18.5) return { key: "bajo", label: "Bajo peso" };
  if (value < 25) return { key: "normal", label: "Rango saludable" };
  if (value < 30) return { key: "sobrepeso", label: "Sobrepeso" };
  return { key: "obesidad", label: "Obesidad" };
}

/**
 * % de grasa estimado (US Navy, fórmula en centímetros).
 * Hombres: cintura y cuello. Mujeres: cintura, cuello y cadera.
 * Devuelve null si faltan medidas o si los valores no son coherentes.
 */
export function navyBodyFat(input: { sex: "male" | "female"; heightCm: number; waistCm?: number | null; neckCm?: number | null; hipCm?: number | null }): number | null {
  const { sex, heightCm, waistCm, neckCm, hipCm } = input;
  if (!heightCm || !waistCm || !neckCm) return null;
  let value: number;
  if (sex === "male") {
    if (waistCm - neckCm <= 0) return null;
    value = 495 / (1.0324 - 0.19077 * Math.log10(waistCm - neckCm) + 0.15456 * Math.log10(heightCm)) - 450;
  } else {
    if (!hipCm || waistCm + hipCm - neckCm <= 0) return null;
    value = 495 / (1.29579 - 0.35004 * Math.log10(waistCm + hipCm - neckCm) + 0.221 * Math.log10(heightCm)) - 450;
  }
  if (!Number.isFinite(value) || value < 2 || value > 70) return null;
  return value;
}

/** Rangos orientativos de % de grasa (American Council on Exercise). */
export function bodyFatClass(pct: number, sex: "male" | "female"): { key: string; label: string } {
  const r = sex === "male" ? [6, 14, 18, 25] : [14, 21, 25, 32];
  if (pct < r[0]) return { key: "esencial", label: "Grasa esencial" };
  if (pct < r[1]) return { key: "atleta", label: "Atlético" };
  if (pct < r[2]) return { key: "fitness", label: "Fitness" };
  if (pct < r[3]) return { key: "promedio", label: "Promedio" };
  return { key: "alto", label: "Por encima del promedio" };
}

/** Metabolismo basal estimado (Mifflin-St Jeor). */
export function bmrMifflin(input: { sex: "male" | "female"; weightKg: number; heightCm: number; age: number }): number {
  const base = 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age;
  return input.sex === "male" ? base + 5 : base - 161;
}

export const ACTIVITY_FACTORS = {
  sedentario: { label: "Sedentario", factor: 1.2 },
  ligero: { label: "1–3 entrenamientos por semana", factor: 1.375 },
  moderado: { label: "3–5 entrenamientos por semana", factor: 1.55 },
  alto: { label: "6–7 entrenamientos por semana", factor: 1.725 },
} as const;

/** 1RM estimado (Epley). Solo orientativo; menos preciso por encima de 10 repeticiones. */
export function oneRepMax(weightKg: number, reps: number): number {
  if (reps <= 0 || weightKg <= 0) return 0;
  if (reps === 1) return weightKg;
  return weightKg * (1 + reps / 30);
}

/** Discos por lado para llegar a un peso en una barra. */
export function platesPerSide(targetKg: number, barKg = 20, plates = [25, 20, 15, 10, 5, 2.5, 1.25]): { plates: number[]; remainder: number } {
  let rest = Math.max(0, (targetKg - barKg) / 2);
  const out: number[] = [];
  for (const p of plates) {
    while (rest + 1e-9 >= p) {
      out.push(p);
      rest -= p;
    }
  }
  return { plates: out, remainder: Math.round(rest * 100) / 100 };
}
