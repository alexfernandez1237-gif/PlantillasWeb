/**
 * Pictogramas de ejercicios: figura de perfil (mirando a la derecha) construida con
 * cinemática inversa a partir de pocos puntos (cadera, inclinación del torso, pie y mano).
 * Cada patrón de movimiento tiene dos posiciones (A y B) que se animan entre sí.
 * Lienzo de 120 × 120; el piso está en y = 108.
 */
export type Pt = [number, number];
export type Pose = {
  hip: Pt;
  /** Ángulo del torso en grados: 0 = vertical, 90 = acostado boca arriba con la cabeza a la derecha, -90 = cabeza a la izquierda. */
  torso: number;
  foot: Pt;
  hand: Pt;
  /** Pierna y brazo del fondo (más tenues). Si se omiten, copian a los del frente. */
  foot2?: Pt;
  hand2?: Pt;
  /** Hacia dónde se dobla la rodilla / el codo (1 = adelante, -1 = atrás). */
  knee?: 1 | -1;
  elbow?: 1 | -1;
  /** Ángulo de la cabeza respecto del torso (para mirar al frente acostado, etc.). */
  head?: number;
  /** Manos apoyadas en los hombros (barra en la espalda): ignora `hand`. */
  onShoulder?: boolean;
};

export type Load = "barbell" | "dumbbell" | "kettlebell" | "cable" | "none" | "band" | "plate" | "sled";
export type Prop = "bench" | "incline" | "floor-mat" | "pullup-bar" | "dip-bars" | "cable-high" | "cable-low" | "machine-seat" | "legpress" | "box" | "ext-machine";

export type Pattern = { a: Pose; b: Pose; load: Load; props?: Prop[]; loadAt?: "hand" | "shoulder" | "hip" | "foot" };

export const LIMBS = { torso: 30, upper: 16, fore: 15, thigh: 22, shin: 22, neck: 5, headR: 6.5 };

const STAND_HIP: Pt = [60, 62];
const stand = (over: Partial<Pose> = {}): Pose => ({ hip: STAND_HIP, torso: 0, foot: [60, 106], hand: [60, 92], ...over });

export const PATTERNS: Record<string, Pattern> = {
  // ── Empujes acostado ──
  bench: { a: { hip: [42, 80], torso: 90, foot: [24, 106], hand: [74, 49], knee: -1 }, b: { hip: [42, 80], torso: 90, foot: [24, 106], hand: [72, 70], knee: -1, elbow: 1 }, load: "barbell", props: ["bench"] },
  incline: { a: { hip: [40, 80], torso: 48, foot: [22, 106], hand: [66, 30], knee: -1 }, b: { hip: [40, 80], torso: 48, foot: [22, 106], hand: [66, 52], knee: -1, elbow: 1 }, load: "dumbbell", props: ["incline"] },
  fly: { a: { hip: [42, 80], torso: 90, foot: [24, 106], hand: [73, 49], knee: -1 }, b: { hip: [42, 80], torso: 90, foot: [24, 106], hand: [96, 86], knee: -1, elbow: 1 }, load: "dumbbell", props: ["bench"] },
  pushup: { a: { hip: [58, 82], torso: 78, foot: [28, 104], hand: [92, 106], knee: -1, elbow: -1 }, b: { hip: [58, 90], torso: 82, foot: [28, 104], hand: [92, 106], knee: -1, elbow: -1 }, load: "none" },
  dip: { a: { hip: [60, 64], torso: 8, foot: [46, 98], hand: [64, 66], knee: 1, elbow: -1 }, b: { hip: [58, 78], torso: 18, foot: [42, 106], hand: [64, 66], knee: 1, elbow: -1 }, load: "none", props: ["dip-bars"] },
  crossover: { a: stand({ hip: [56, 62], torso: 10, foot: [50, 106], foot2: [70, 106], hand: [84, 44] }), b: stand({ hip: [56, 62], torso: 10, foot: [50, 106], foot2: [70, 106], hand: [82, 78] }), load: "cable", props: ["cable-high"] },
  // ── Tracciones ──
  pullup: { a: { hip: [60, 74], torso: 0, foot: [56, 102], hand: [62, 12], knee: -1 }, b: { hip: [60, 52], torso: 0, foot: [54, 80], hand: [62, 12], knee: -1, elbow: 1 }, load: "none", props: ["pullup-bar"] },
  pulldown: { a: { hip: [54, 74], torso: -8, foot: [80, 106], hand: [60, 14], knee: 1 }, b: { hip: [54, 74], torso: -12, foot: [80, 106], hand: [66, 40], knee: 1 }, load: "cable", props: ["machine-seat", "cable-high"] },
  row: { a: { hip: [48, 62], torso: 62, foot: [54, 106], hand: [72, 90], knee: 1 }, b: { hip: [48, 62], torso: 62, foot: [54, 106], hand: [62, 72], knee: 1 }, load: "barbell" },
  row_seated: { a: { hip: [44, 92], torso: 8, foot: [84, 100], hand: [84, 76], knee: 1 }, b: { hip: [44, 92], torso: -6, foot: [84, 100], hand: [58, 80], knee: 1 }, load: "cable", props: ["cable-low"] },
  facepull: { a: stand({ hip: [52, 62], torso: -6, foot: [52, 106], foot2: [40, 106], hand: [84, 40] }), b: stand({ hip: [52, 62], torso: -6, foot: [52, 106], foot2: [40, 106], hand: [60, 34], elbow: 1 }), load: "cable", props: ["cable-high"] },
  rearfly: { a: { hip: [48, 62], torso: 70, foot: [54, 106], hand: [70, 86], knee: 1 }, b: { hip: [48, 62], torso: 70, foot: [54, 106], hand: [64, 52], knee: 1 }, load: "dumbbell" },
  // ── Bisagra y piernas ──
  deadlift: { a: { hip: [44, 80], torso: 60, foot: [60, 106], hand: [68, 97], knee: 1 }, b: stand({ hand: [62, 70] }), load: "barbell" },
  rdl: { a: stand({ hand: [62, 70] }), b: { hip: [48, 62], torso: 72, foot: [60, 106], hand: [68, 94], knee: 1 }, load: "barbell" },
  squat: { a: stand({ onShoulder: true }), b: { hip: [44, 84], torso: 40, foot: [60, 106], hand: [0, 0], onShoulder: true, knee: 1 }, load: "barbell", loadAt: "shoulder" },
  legpress: { a: { hip: [46, 92], torso: -58, foot: [66, 64], hand: [48, 96], knee: -1 }, b: { hip: [46, 92], torso: -58, foot: [80, 52], hand: [48, 96], knee: -1 }, load: "sled", loadAt: "foot", props: ["legpress"] },
  lunge: { a: stand({ foot: [74, 106], foot2: [46, 106], hand: [60, 86] }), b: { hip: [60, 80], torso: 0, foot: [76, 106], foot2: [40, 106], hand: [60, 104], knee: 1 }, load: "dumbbell" },
  legext: { a: { hip: [48, 82], torso: -4, foot: [70, 104], hand: [52, 86], knee: 1 }, b: { hip: [48, 82], torso: -4, foot: [92, 80], hand: [52, 86], knee: 1 }, load: "none", props: ["ext-machine"] },
  legcurl: { a: { hip: [50, 79], torso: 88, foot: [8, 80], hand: [94, 90], knee: 1, head: -30 }, b: { hip: [50, 79], torso: 88, foot: [30, 56], hand: [94, 90], knee: 1, head: -30 }, load: "none", props: ["bench"] },
  hipthrust: { a: { hip: [54, 96], torso: -70, foot: [80, 106], hand: [52, 94], knee: 1 }, b: { hip: [56, 78], torso: -86, foot: [80, 106], hand: [56, 76], knee: 1 }, load: "barbell", loadAt: "hip", props: ["box"] },
  calf: { a: stand({ hand: [60, 92] }), b: stand({ hip: [60, 56], foot: [62, 100], hand: [60, 86] }), load: "dumbbell" },
  // ── Hombros y brazos ──
  ohp: { a: stand({ hand: [71, 33], elbow: -1 }), b: stand({ hand: [62, 10] }), load: "barbell" },
  lateral: { a: stand({ hand: [60, 92] }), b: stand({ hand: [62, 46] }), load: "dumbbell" },
  shrug: { a: stand({ hand: [62, 92] }), b: stand({ hip: [60, 60], hand: [62, 86] }), load: "barbell" },
  curl: { a: stand({ hand: [62, 92] }), b: stand({ hand: [70, 52], elbow: -1 }), load: "dumbbell" },
  pushdown: { a: stand({ hand: [72, 52], elbow: -1 }), b: stand({ hand: [66, 90] }), load: "cable", props: ["cable-high"] },
  lying_ext: { a: { hip: [42, 80], torso: 90, foot: [24, 106], hand: [74, 49], knee: -1 }, b: { hip: [42, 80], torso: 90, foot: [24, 106], hand: [92, 68], knee: -1, elbow: 1 }, load: "barbell", props: ["bench"] },
  overhead_ext: { a: stand({ hand: [60, 10] }), b: stand({ hand: [50, 34], elbow: -1 }), load: "dumbbell" },
  // ── Core y cuerpo completo ──
  plank: { a: { hip: [56, 92], torso: 80, foot: [24, 104], hand: [102, 104], knee: -1, elbow: -1 }, b: { hip: [56, 90], torso: 80, foot: [24, 104], hand: [102, 104], knee: -1, elbow: -1 }, load: "none", props: ["floor-mat"] },
  crunch: { a: { hip: [54, 100], torso: -88, foot: [80, 106], hand: [36, 92], knee: 1 }, b: { hip: [54, 100], torso: -48, foot: [80, 106], hand: [50, 70], knee: 1 }, load: "none", props: ["floor-mat"] },
  hanging_raise: { a: { hip: [60, 72], torso: 0, foot: [60, 116], hand: [62, 12], knee: -1 }, b: { hip: [60, 72], torso: -6, foot: [88, 66], hand: [62, 12], knee: 1 }, load: "none", props: ["pullup-bar"] },
  twist: { a: { hip: [56, 100], torso: -40, foot: [82, 92], hand: [52, 82], knee: 1 }, b: { hip: [56, 100], torso: -40, foot: [82, 92], hand: [70, 86], knee: 1 }, load: "plate", props: ["floor-mat"] },
  swing: { a: { hip: [48, 66], torso: 58, foot: [60, 106], hand: [54, 100], knee: 1 }, b: stand({ hand: [92, 54] }), load: "kettlebell" },
  farmer: { a: stand({ foot: [70, 106], foot2: [52, 106], hand: [60, 92] }), b: stand({ hip: [64, 62], foot: [58, 106], foot2: [76, 106], hand: [64, 92] }), load: "dumbbell" },
  burpee: { a: { hip: [56, 82], torso: 76, foot: [26, 104], hand: [88, 106], knee: -1, elbow: -1 }, b: stand({ hand: [64, 10] }), load: "none" },
};

export function patternFor(key: string): Pattern {
  return PATTERNS[key] ?? PATTERNS.squat;
}
