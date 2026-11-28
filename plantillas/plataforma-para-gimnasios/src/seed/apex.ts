/**
 * Gimnasio de demostración: APEX FITNESS (ficticio).
 * Todo esto se carga en la base y después se edita desde el panel de administración.
 */
import type { TenantSettings } from "../lib/tenant-types";

export const APEX_SETTINGS: TenantSettings = {
  brand: {
    name: "APEX FITNESS",
    logoText: "APEX",
    logoSuffix: "FITNESS",
    logoUrl: null,
    tagline: "Entrenamiento con método, tecnología y comunidad.",
  },
  theme: {
    bg: "#111111",
    surface: "#1C1C1C",
    text: "#F5F5F5",
    accent: "#C6FF3D",
    accentText: "#111111",
    font: "deportiva",
    radius: "soft",
  },
  locale: "es-AR",
  currency: "ARS",
  timezone: "America/Argentina/Buenos_Aires",
  contact: {
    address: "Av. Demo 2450",
    city: "Belgrano, Buenos Aires",
    mapQuery: "Belgrano, Buenos Aires, Argentina",
    phone: "+54 11 0000-0000",
    whatsapp: "5491100000000",
    email: "hola@apexfitness.example",
    instagram: "https://www.instagram.com/",
    facebook: "",
    tiktok: "",
    youtube: "",
  },
  hours: {
    "1": { open: "06:00", close: "23:00" },
    "2": { open: "06:00", close: "23:00" },
    "3": { open: "06:00", close: "23:00" },
    "4": { open: "06:00", close: "23:00" },
    "5": { open: "06:00", close: "22:00" },
    "6": { open: "08:00", close: "20:00" },
    "7": { open: "09:00", close: "14:00" },
  },
  hoursNote: "Feriados: de 9 a 14 h.",
  content: {
    hero: {
      eyebrow: "Gimnasio · Belgrano, Buenos Aires",
      title: "BUILD YOUR STRONGER SELF.",
      subtitle: "Entrenamiento con método, una app que registra cada serie y un equipo que te acompaña. Vení a ver de lo que sos capaz.",
      ctaPrimary: "Sumate ahora",
      ctaSecondary: "Ver membresías",
      image: "/images/hero.webp",
    },
    about: {
      eyebrow: "Sobre APEX",
      title: "Un gimnasio pensado para que progreses de verdad.",
      text: "1.200 m² de equipamiento de primer nivel, entrenadores certificados y una plataforma que convierte cada entrenamiento en datos: rutinas, cargas, medidas y récords, en tu celular.",
      image: "/images/about.webp",
      stats: [
        { value: "1.200 m²", label: "de superficie" },
        { value: "60+", label: "clases por semana" },
        { value: "8", label: "entrenadores" },
        { value: "17 h", label: "abierto por día" },
      ],
    },
    benefits: [
      { icon: "dumbbell", title: "Rutinas a tu medida", text: "Creá tu rutina o elegí una de la biblioteca. La app te guía serie por serie." },
      { icon: "chart", title: "Progreso medible", text: "Peso, medidas, récords y volumen de entrenamiento en gráficos claros." },
      { icon: "users", title: "Clases con cupo garantizado", text: "Reservá tu lugar desde la app y cancelá sin llamar." },
      { icon: "trainer", title: "Entrenadores certificados", text: "Pedí un turno con el entrenador que mejor se adapte a tu objetivo." },
      { icon: "qr", title: "Acceso con tu celular", text: "Tu credencial digital con QR: entrás en segundos." },
      { icon: "shield", title: "Tus datos, privados", text: "Tus fotos y mediciones son tuyas: solo las ves vos, salvo que autorices a tu entrenador." },
    ],
    facilities: [
      { title: "Zona de fuerza", text: "Racks, plataformas de levantamiento y discos olímpicos.", image: "/images/zona-fuerza.webp" },
      { title: "Zona de máquinas", text: "Máquinas guiadas y poleas para trabajar cada grupo muscular.", image: "/images/zona-maquinas.webp" },
      { title: "Zona cardio", text: "Cintas, bicicletas y escaladoras con vista a la ciudad.", image: "/images/zona-cardio.webp" },
      { title: "Sala funcional", text: "Espacio libre para clases, cross training y movilidad.", image: "/images/sala-funcional.webp" },
    ],
    equipment: {
      title: "Equipamiento de primer nivel",
      text: "Renovamos el equipamiento todos los años y lo mantenemos todas las semanas.",
      image: "/images/equipamiento.webp",
      items: [
        { name: "Racks de potencia", detail: "8 estaciones con plataforma" },
        { name: "Mancuernas", detail: "De 2 a 50 kg" },
        { name: "Máquinas guiadas", detail: "32 equipos" },
        { name: "Poleas dobles", detail: "6 estaciones" },
        { name: "Cardio", detail: "28 equipos" },
        { name: "Funcional", detail: "Kettlebells, sogas, cajones y trineos" },
      ],
    },
    testimonials: [
      { quote: "Por primera vez sé exactamente cuánto levanto y cómo voy progresando. La app me cambió la forma de entrenar.", author: "Camila R.", detail: "Socia desde 2024 · Plan Pro" },
      { quote: "Reservo spinning desde el celular y nunca más me quedé sin lugar. Los entrenadores están siempre atentos.", author: "Diego M.", detail: "Socio desde 2023 · Plan Elite" },
      { quote: "Empecé de cero con la rutina Full Body para principiantes. A los tres meses ya hago la Upper / Lower.", author: "Valentina S.", detail: "Socia desde 2025 · Plan Basic" },
    ],
    testimonialsAreSamples: true,
    faqs: [
      { q: "¿Puedo probar antes de asociarme?", a: "Sí. Escribinos por WhatsApp y coordinamos una clase de prueba sin cargo." },
      { q: "¿Necesito experiencia previa?", a: "No. Tenemos rutinas para principiantes y los entrenadores te enseñan la técnica de cada ejercicio." },
      { q: "¿Cómo reservo una clase?", a: "Desde la app: elegís la clase, ves los cupos disponibles y reservás. Podés cancelar hasta una hora antes." },
      { q: "¿Qué necesito llevar?", a: "Ropa cómoda, zapatillas, toalla y botella. Tenemos lockers y vestuarios con duchas." },
      { q: "¿Hay estacionamiento?", a: "Sí, tenemos convenio con un estacionamiento a 50 metros." },
    ],
    membershipFaqs: [
      { q: "¿Cómo funciona la renovación?", a: "Tu membresía vence al final del período contratado. Te avisamos 7 días antes por la app y por email para que la renueves." },
      { q: "¿Puedo cambiar de plan?", a: "Sí, en cualquier momento. El nuevo plan empieza cuando vence el actual, o antes si lo pedís en recepción." },
      { q: "¿Cómo se pagan los planes trimestrales y anuales?", a: "En un solo pago, con descuento. Podés pagar online con Mercado Pago o en recepción." },
      { q: "¿Puedo congelar mi membresía?", a: "Los planes trimestrales y anuales se pueden congelar hasta 30 días por año por viaje o lesión." },
    ],
    finalCta: {
      title: "Tu mejor versión empieza hoy.",
      text: "Elegí tu plan, descargá la app desde el navegador y vení a entrenar.",
      image: "/images/cta-final.webp",
    },
    footerNote: "APEX FITNESS es un gimnasio ficticio. Todo el contenido es de demostración.",
  },
  legal: { businessName: "APEX FITNESS (razón social de ejemplo)", taxId: "" },
};

/** Planes de ejemplo. Precios en centavos (ARS). */
export const APEX_PLANS = [
  {
    name: "Basic",
    tagline: "Para entrenar a tu ritmo.",
    monthlyPriceCents: 45000_00,
    benefits: ["Acceso libre al gimnasio", "Equipamiento general y zona cardio", "Seguimiento básico de peso y medidas", "App del socio"],
    entitlements: { routines: false, progress: true, classes: "none" as const, assessments: false, trainerSessionsPerMonth: 0, guestPasses: 0 },
    featured: false,
    renewalNote: "Se renueva manualmente al vencer.",
  },
  {
    name: "Pro",
    tagline: "El favorito para progresar con método.",
    monthlyPriceCents: 62000_00,
    benefits: ["Todo lo incluido en Basic", "Rutinas personalizadas y modo entrenamiento", "Seguimiento de progreso y récords", "Clases grupales seleccionadas", "1 invitado por mes"],
    entitlements: { routines: true, progress: true, classes: "selected" as const, assessments: false, trainerSessionsPerMonth: 0, guestPasses: 1 },
    featured: true,
    renewalNote: "Te avisamos 7 días antes del vencimiento.",
  },
  {
    name: "Elite",
    tagline: "Acompañamiento profesional completo.",
    monthlyPriceCents: 89000_00,
    benefits: ["Todo lo incluido en Pro", "Todas las clases grupales", "Asesoramiento personalizado: 2 turnos con entrenador por mes", "Evaluaciones físicas periódicas", "Beneficios exclusivos con marcas aliadas", "2 invitados por mes"],
    entitlements: { routines: true, progress: true, classes: "all" as const, assessments: true, trainerSessionsPerMonth: 2, guestPasses: 2 },
    featured: false,
    renewalNote: "Incluye evaluación física al renovar.",
  },
];

export const DEFAULT_DURATIONS = {
  monthly: { enabled: true, discountPct: 0 },
  quarterly: { enabled: true, discountPct: 10 },
  annual: { enabled: true, discountPct: 20 },
};

export const APEX_PROMOTIONS = [
  { code: "VERANO26", title: "Verano APEX: 15 % off", description: "15 % de descuento en cualquier plan trimestral o anual.", kind: "percent" as const, value: 15, showOnSite: true },
  { code: "AMIGO", title: "Traé un amigo", description: "$ 10.000 de descuento en tu primer mes si venís recomendado.", kind: "fixed" as const, value: 10000_00, showOnSite: false },
];

export const APEX_CLASS_TYPES = [
  { key: "spinning", name: "Spinning", description: "Ciclismo indoor por intervalos, con música y luces.", intensity: 3, durationMin: 45, color: "#C6FF3D", image: null, includedInSelected: true },
  { key: "funcional", name: "Funcional", description: "Fuerza y movilidad con peso corporal, kettlebells y bandas.", intensity: 2, durationMin: 50, color: "#5CE1E6", image: "/images/clase-funcional.webp", includedInSelected: true },
  { key: "cross", name: "Cross Training", description: "Levantamientos, gimnasia y acondicionamiento de alta intensidad.", intensity: 3, durationMin: 60, color: "#FF6B35", image: "/images/clase-cross.webp", includedInSelected: false },
  { key: "yoga", name: "Yoga", description: "Movilidad, respiración y fuerza con tu propio peso.", intensity: 1, durationMin: 60, color: "#B794F6", image: "/images/clase-yoga.webp", includedInSelected: true },
  { key: "pilates", name: "Pilates", description: "Control del centro, postura y flexibilidad.", intensity: 1, durationMin: 50, color: "#F6E05E", image: null, includedInSelected: true },
  { key: "boxeo", name: "Boxeo", description: "Técnica de golpes, bolsa y acondicionamiento.", intensity: 3, durationMin: 60, color: "#FC8181", image: null, includedInSelected: false },
  { key: "hiit", name: "HIIT", description: "Intervalos cortos de máxima intensidad. 30 minutos que rinden.", intensity: 3, durationMin: 30, color: "#F687B3", image: null, includedInSelected: true },
];

/** Grilla semanal: [clase, día (1=lunes), hora, entrenador (índice), cupo, sala] */
export const APEX_SCHEDULE: [string, number, string, number, number, string][] = [
  ["spinning", 1, "07:00", 0, 20, "Sala Cycle"], ["funcional", 1, "09:00", 1, 16, "Sala funcional"], ["hiit", 1, "13:00", 2, 14, "Sala funcional"], ["cross", 1, "19:00", 2, 12, "Box"], ["yoga", 1, "20:00", 3, 18, "Sala zen"],
  ["pilates", 2, "08:00", 3, 12, "Sala zen"], ["boxeo", 2, "18:00", 4, 14, "Ring"], ["spinning", 2, "19:30", 0, 20, "Sala Cycle"], ["funcional", 2, "20:30", 1, 16, "Sala funcional"],
  ["spinning", 3, "07:00", 0, 20, "Sala Cycle"], ["hiit", 3, "13:00", 2, 14, "Sala funcional"], ["cross", 3, "19:00", 2, 12, "Box"], ["yoga", 3, "20:00", 3, 18, "Sala zen"],
  ["pilates", 4, "08:00", 3, 12, "Sala zen"], ["funcional", 4, "09:00", 1, 16, "Sala funcional"], ["boxeo", 4, "18:00", 4, 14, "Ring"], ["spinning", 4, "19:30", 0, 20, "Sala Cycle"],
  ["spinning", 5, "07:00", 0, 20, "Sala Cycle"], ["hiit", 5, "18:00", 2, 14, "Sala funcional"], ["cross", 5, "19:00", 2, 12, "Box"],
  ["funcional", 6, "10:00", 1, 20, "Sala funcional"], ["spinning", 6, "11:00", 0, 20, "Sala Cycle"], ["yoga", 6, "12:00", 3, 18, "Sala zen"],
  ["pilates", 7, "10:00", 3, 12, "Sala zen"],
];

export const APEX_TRAINERS = [
  { name: "Tomás Herrera", email: "tomas.herrera", title: "Head coach · Fuerza", bio: "Especialista en fuerza y técnica de levantamientos. Diez años entrenando atletas y principiantes.", specialties: ["Fuerza", "Powerlifting", "Técnica"], certifications: ["Profesorado de Educación Física", "Entrenador de fuerza nivel 2"] },
  { name: "Julieta Paz", email: "julieta.paz", title: "Entrenadora funcional", bio: "Movilidad, entrenamiento funcional y vuelta al deporte después de lesiones.", specialties: ["Funcional", "Movilidad", "Readaptación"], certifications: ["Licenciatura en Kinesiología"] },
  { name: "Martín Ríos", email: "martin.rios", title: "Cross training · HIIT", bio: "Acondicionamiento de alta intensidad y preparación física para deportes.", specialties: ["Cross training", "HIIT", "Acondicionamiento"], certifications: ["Preparador físico"] },
  { name: "Lucía Benítez", email: "lucia.benitez", title: "Yoga y pilates", bio: "Clases para mejorar la postura, la respiración y la flexibilidad.", specialties: ["Yoga", "Pilates", "Postura"], certifications: ["Instructora de yoga 200 h", "Pilates mat y reformer"] },
  { name: "Nicolás Vega", email: "nicolas.vega", title: "Boxeo y recomposición", bio: "Boxeo recreativo y planes de recomposición corporal con seguimiento.", specialties: ["Boxeo", "Pérdida de grasa", "Recomposición"], certifications: ["Instructor de boxeo", "Nutrición deportiva (curso)"] },
];
