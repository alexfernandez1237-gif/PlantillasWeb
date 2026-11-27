/**
 * Tipos del archivo de configuración (restaurant.config.ts).
 * No hace falta editar este archivo para personalizar la plantilla.
 */

/** Idiomas que soporta la plantilla. Para sumar uno, agregalo acá y en src/i18n/ui.ts. */
export const SUPPORTED_LOCALES = ["es", "en"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

/**
 * Texto traducible. Podés escribir un texto simple ("Hola"), que se usa en todos los idiomas,
 * o un objeto por idioma ({ es: "Hola", en: "Hello" }).
 */
export type Text = string | Partial<Record<Locale, string>>;

/** Nombre de una foto de la carpeta /photos, sin extensión. Ej.: "hero" para photos/hero.jpg */
export type PhotoName = string;

export interface Photo {
  src: PhotoName;
  alt: Text;
  /** Punto de enfoque del recorte (CSS object-position). Ej.: "50% 30%". */
  focus?: string;
}

export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

/** Un turno de servicio. "close" puede pasar la medianoche (ej. 20:00 → 01:00). */
export interface ServiceWindow {
  open: string;
  close: string;
  /** Nombre del turno, opcional: "Almuerzo", "Cena". */
  label?: Text;
}

export interface MenuItem {
  id: string;
  category: string;
  name: Text;
  description: Text;
  /** Precio final. Usá null para "consultar". */
  price: number | null;
  /** Texto que acompaña al precio, ej. "copa" o "para 2". */
  priceNote?: Text;
  photo?: PhotoName;
  /** Etiquetas de dieta (ids de menu.diets) y "signature" para destacar un plato de autor. */
  tags?: string[];
  /** id de otro ítem (por ejemplo, un vino) que se sugiere como maridaje. */
  pairing?: string;
}

export interface RestaurantConfig {
  /** Modo demo: marca el contenido como ficticio, no envía reservas y agrega noindex. Ponelo en false al publicar. */
  demo: boolean;

  site: {
    /** URL pública final, sin barra al final. Se usa para SEO, sitemap y el QR de la carta. */
    url: string;
    defaultLocale: Locale;
    /** Idiomas publicados. El primero de la lista no tiene que ser el default. */
    locales: Locale[];
  };

  brand: {
    name: string;
    /** Segunda línea del logo de texto (ej. "Restaurant"). */
    descriptor?: string;
    /** Logo en imagen (SVG o PNG en /public). Si lo dejás vacío se usa el logo de texto. */
    logoImage?: { src: string; width: number; height: number };
    /** Año de apertura, opcional. */
    since?: string;
    tagline: Text;
  };

  theme: {
    colors: {
      /** Fondo oscuro principal. */
      ink: string;
      /** Fondo claro / texto sobre oscuro. */
      paper: string;
      /** Superficies oscuras secundarias. */
      graphite: string;
      /** Acento (detalles, precios, líneas). */
      accent: string;
    };
    fonts: {
      /** font-family CSS de los títulos. Las fuentes se cargan en src/app/fonts.ts. */
      display: string;
      body: string;
    };
    /** Radio de bordes de botones, campos y tarjetas. "0px" para un look editorial. */
    radius: string;
  };

  contact: {
    address: { street: string; locality: string; city: string; region: string; postalCode: string; country: string };
    /** Texto para buscar el lugar en Google Maps (dirección o nombre + ciudad). */
    mapQuery: string;
    /** URL de "Insertar un mapa" de Google Maps (opcional). Si está vacía, se arma con mapQuery. */
    mapEmbedUrl?: string;
    phone: { display: string; /** Formato internacional sin espacios: +5491100000000 */ e164: string };
    /** Número de WhatsApp en formato internacional, solo dígitos: 5491100000000 */
    whatsapp: string;
    email: string;
    instagram?: { handle: string; url: string };
    socials?: { label: string; url: string }[];
  };

  hours: {
    /** Zona horaria IANA del restaurante (para "Abierto ahora" y los turnos de reserva). */
    timezone: string;
    weekly: Record<Weekday, ServiceWindow[]>;
    /** Días cerrados puntuales (feriados, vacaciones), formato AAAA-MM-DD. */
    closedDates: string[];
    /** Formato de hora por idioma: "24h" (20:30) o "12h" (8:30 PM). */
    clock?: Partial<Record<Locale, "24h" | "12h">>;
    note?: Text;
  };

  currency: {
    /** Código ISO 4217: ARS, USD, EUR, MXN... */
    code: string;
    /** Formato de números por idioma. */
    formatLocale: Partial<Record<Locale, string>>;
  };

  reservations: {
    /**
     * Cómo se envía la solicitud de reserva:
     * - "whatsapp": abre WhatsApp con la solicitud armada.
     * - "email": abre el cliente de correo con la solicitud.
     * - "webhook": envía los datos por POST (Formspree, Make, Zapier, Google Apps Script, tu backend).
     */
    method: "whatsapp" | "email" | "webhook";
    /** Solo para method "webhook". */
    webhookUrl?: string;
    /** Botón opcional a un sistema externo de reservas (TheFork, OpenTable, Resy, Google, etc.). */
    externalUrl?: string;
    externalLabel?: Text;
    minGuests: number;
    maxGuests: number;
    /** Intervalo entre horarios disponibles, en minutos. */
    slotMinutes: number;
    /** Último horario de reserva: cuántos minutos antes del cierre. */
    lastSeatingMinutes: number;
    /** Anticipación mínima para reservar en el día, en minutos. */
    leadMinutes: number;
    /** Hasta cuántos días hacia adelante se puede pedir reserva. */
    maxDaysAhead: number;
    note: Text;
    largeGroupNote: Text;
  };

  seo: {
    title: Text;
    description: Text;
    /** Tipos de cocina para datos estructurados (schema.org servesCuisine). */
    cuisine: string[];
    /** Rango de precios para schema.org: "$", "$$", "$$$", "$$$$". */
    priceRange: string;
  };

  nav: { id: string; label: Text }[];

  hero: {
    eyebrow: Text;
    title: Text;
    subtitle: Text;
    photo: Photo;
    /** Foto alternativa para celulares (vertical). */
    photoMobile?: Photo;
    ctaMenu: Text;
    ctaReserve: Text;
  };

  intro: {
    eyebrow: Text;
    title: Text;
    paragraphs: Text[];
    photo: Photo;
    facts: { value: Text; label: Text }[];
  };

  menu: {
    eyebrow: Text;
    title: Text;
    intro: Text;
    categories: { id: string; label: Text; description?: Text; cover: PhotoName }[];
    diets: { id: string; label: Text; short: string }[];
    items: MenuItem[];
    tasting?: { title: Text; description: Text; price: number; pairingPrice?: number; note?: Text };
    footnote: Text;
  };

  chef: {
    eyebrow: Text;
    title: Text;
    name: string;
    role: Text;
    story: Text[];
    quote: Text;
    photo: Photo;
    process: { title: Text; text: Text }[];
    processPhotos: Photo[];
  };

  gallery: {
    eyebrow: Text;
    title: Text;
    filters: { id: string; label: Text }[];
    items: (Photo & { category: string; caption: Text; span?: "tall" | "wide" | "normal" })[];
  };

  events?: {
    eyebrow: Text;
    title: Text;
    text: Text;
    photo: Photo;
    cta: Text;
    whatsappMessage: Text;
  };

  reservationSection: {
    eyebrow: Text;
    title: Text;
    text: Text;
    photo: Photo;
  };

  testimonials: {
    eyebrow: Text;
    title: Text;
    /** true mientras uses reseñas de ejemplo: se muestran con la etiqueta "ejemplo". */
    samples: boolean;
    items: { quote: Text; author: string; detail: Text }[];
  };

  location: {
    eyebrow: Text;
    title: Text;
    text: Text;
  };

  footer: {
    note: Text;
  };

  privacy: {
    /** Responsable de los datos (razón social) y contacto para ejercer derechos. */
    controller: string;
    lastUpdated: string;
  };
}
