/**
 * Configuración general de la tienda.
 * Todo lo que es de marca, contacto, moneda y datos legales se edita acá.
 */
export const site = {
  name: "Plinto",
  tagline: "Webs listas para lanzar, pensadas para tu rubro.",
  description:
    "Plantillas web profesionales por rubro, con funcionalidades reales, guía de uso y licencia comercial clara. Pagás una sola vez en pesos y la recibís al instante.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  locale: "es-AR",
  currency: "ARS" as const,
  /** Placeholder hasta registrar el dominio de la marca. */
  email: "hola@plinto.com.ar",
  whatsapp: "", // ej.: "5491100000000" — si está vacío no se muestra
  supportResponse: "en menos de 48 horas hábiles",
  location: "Buenos Aires, Argentina",
  paymentProvider: "Mercado Pago",
  /**
   * Datos del vendedor (Ley 24.240 / Defensa del Consumidor). Completar antes de lanzar.
   * Los campos vacíos se muestran como "a completar" en las páginas legales.
   */
  legal: {
    ownerName: "", // Nombre y apellido o razón social
    cuit: "",
    taxStatus: "Monotributo",
    address: "",
    /** URL del Data Fiscal (Formulario 960/D de ARCA). Se muestra en el footer cuando está cargada. */
    dataFiscalUrl: "",
    /** Enlace obligatorio a la Ventanilla Única Federal de Defensa del Consumidor (Res. SCI 274/2021). Verificá que siga vigente. */
    consumerComplaintsUrl: "https://www.argentina.gob.ar/produccion/defensadelconsumidor/formulario",
  },
  /**
   * Modo vista previa: muestra un aviso de que el catálogo es de demostración
   * y que todavía no se aceptan pagos. Pasalo a false al lanzar.
   */
  previewMode: true,
  /** Muestra el aviso de "borrador" en las páginas legales hasta que las revise un abogado. */
  legalDraft: true,
  legalLastUpdated: "2026-11-27",
  /** Completá cuando existan las cuentas. Los vacíos no se muestran. */
  social: {
    instagram: "",
    linkedin: "",
    behance: "",
  },
} as const;

export type Site = typeof site;
