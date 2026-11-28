import type { FeatureKey, TenantFeatures } from "./tenant-types";

/**
 * Niveles comerciales de la plataforma. Cada nivel habilita un conjunto de funciones;
 * el administrador del gimnasio puede apagar funciones, pero no prender las que su nivel no incluye.
 */
export const TIERS = {
  esencial: {
    label: "Esencial",
    features: ["memberApp", "classes", "notifications", "checkIn"] as FeatureKey[],
  },
  profesional: {
    label: "Profesional",
    features: ["memberApp", "classes", "notifications", "checkIn", "routines", "workoutMode", "bodyComposition", "progressPhotos"] as FeatureKey[],
  },
  completo: {
    label: "Completo",
    features: ["memberApp", "classes", "notifications", "checkIn", "routines", "workoutMode", "bodyComposition", "progressPhotos", "trainerBookings", "onlinePayments"] as FeatureKey[],
  },
} as const;

export type Tier = keyof typeof TIERS;

export const FEATURE_LABELS: Record<FeatureKey, { label: string; description: string }> = {
  memberApp: { label: "App del socio", description: "Panel personal, peso y medidas, objetivos." },
  routines: { label: "Rutinas", description: "Creador de rutinas, biblioteca de ejercicios y rutinas predefinidas." },
  workoutMode: { label: "Modo entrenamiento", description: "Sesiones guiadas con registro de series y temporizador." },
  bodyComposition: { label: "Composición corporal", description: "IMC, porcentaje de grasa estimado y evolución." },
  progressPhotos: { label: "Fotos de progreso", description: "Fotos privadas con comparación lado a lado." },
  classes: { label: "Clases grupales", description: "Grilla semanal y reservas con control de cupos." },
  trainerBookings: { label: "Turnos con entrenadores", description: "Perfiles, disponibilidad y solicitud de turnos." },
  onlinePayments: { label: "Pagos online", description: "Contratación de planes con Mercado Pago." },
  notifications: { label: "Notificaciones", description: "Avisos en la app, por email y notificaciones web." },
  checkIn: { label: "Acceso con QR", description: "Credencial digital y registro de asistencia." },
};

export function allFeatures(value: boolean): TenantFeatures {
  return Object.fromEntries(Object.keys(FEATURE_LABELS).map((k) => [k, value])) as TenantFeatures;
}

/** Funciones efectivas: las que el nivel incluye y el gimnasio tiene activadas. */
export function effectiveFeatures(tier: Tier, toggles: Partial<TenantFeatures>): TenantFeatures {
  const allowed = new Set<FeatureKey>(TIERS[tier].features);
  return Object.fromEntries(
    (Object.keys(FEATURE_LABELS) as FeatureKey[]).map((k) => [k, allowed.has(k) && toggles[k] !== false]),
  ) as TenantFeatures;
}
