/**
 * Tipos de la configuración de cada gimnasio (se guarda en la base, tabla tenants).
 * El administrador la edita desde el panel: no hace falta tocar código para cambiar la marca.
 */

export type FeatureKey =
  | "memberApp"
  | "routines"
  | "workoutMode"
  | "bodyComposition"
  | "progressPhotos"
  | "classes"
  | "trainerBookings"
  | "onlinePayments"
  | "notifications"
  | "checkIn";

export type TenantFeatures = Record<FeatureKey, boolean>;

export type FontPairing = "deportiva" | "condensada" | "geometrica";

export interface DayHours {
  open: string;
  close: string;
}

export interface TenantSettings {
  brand: {
    name: string;
    /** Texto del logo cuando no hay imagen (ej. "APEX"). */
    logoText: string;
    /** Segunda palabra del logo (ej. "FITNESS"). */
    logoSuffix: string;
    /** URL del logo subido (opcional). */
    logoUrl: string | null;
    tagline: string;
  };
  theme: {
    /** Fondo oscuro principal */
    bg: string;
    /** Superficies (tarjetas) */
    surface: string;
    /** Texto principal */
    text: string;
    /** Color de acento (botones, gráficos) */
    accent: string;
    /** Texto sobre el acento */
    accentText: string;
    font: FontPairing;
    radius: "sharp" | "soft" | "round";
  };
  locale: string;
  currency: string;
  timezone: string;
  contact: {
    address: string;
    city: string;
    mapQuery: string;
    phone: string;
    whatsapp: string;
    email: string;
    instagram: string;
    facebook: string;
    tiktok: string;
    youtube: string;
  };
  /** 1 = lunes … 7 = domingo. null = cerrado. */
  hours: Record<"1" | "2" | "3" | "4" | "5" | "6" | "7", DayHours | null>;
  hoursNote: string;
  content: {
    hero: { eyebrow: string; title: string; subtitle: string; ctaPrimary: string; ctaSecondary: string; image: string; video?: string };
    about: { eyebrow: string; title: string; text: string; image: string; stats: { value: string; label: string }[] };
    benefits: { icon: string; title: string; text: string }[];
    facilities: { title: string; text: string; image: string }[];
    equipment: { title: string; text: string; items: { name: string; detail: string }[]; image: string };
    testimonials: { quote: string; author: string; detail: string }[];
    testimonialsAreSamples: boolean;
    faqs: { q: string; a: string }[];
    membershipFaqs: { q: string; a: string }[];
    finalCta: { title: string; text: string; image: string };
    footerNote: string;
  };
  legal: { businessName: string; taxId: string };
}
