import type { CategoryId } from "./categories";
import type { LicenseId } from "./licenses";
import { prices, type PricedSlug } from "./prices";

/**
 * ─────────────────────────────────────────────────────────────
 *  CATÁLOGO DE PLANTILLAS
 *  Para agregar una plantilla: sumala acá, cargá su precio en prices.ts,
 *  (opcional) creá su demo en src/components/demo/templates/<slug>.tsx
 *  y corré `npm run previews -- <slug>` para generar las capturas.
 *
 *  Todos los productos de abajo son de DEMOSTRACIÓN para la tienda de vista previa.
 *  `popularity` es un ranking de ejemplo (todavía no hay ventas):
 *  reemplazalo por datos reales después del lanzamiento.
 * ─────────────────────────────────────────────────────────────
 */

export type PlatformId = "framer" | "shopify" | "codigo";
export type ProductTag = "new" | "featured" | "free";
export type ProductStatus = "available" | "coming-soon";

export interface Product {
  slug: PricedSlug;
  number: string;
  /** Nombre comercial descriptivo, ej. "Web para Inmobiliarias". */
  name: string;
  /** Nombre corto para chips y listados, ej. "Inmobiliarias". */
  shortName: string;
  tagline: string;
  summary: string;
  description: string[];
  industry: string;
  categories: CategoryId[];
  platform: PlatformId;
  status: ProductStatus;
  tags: ProductTag[];
  /** Ranking de ejemplo 0–100 para "Más elegidas". No se basa en ventas. */
  popularity: number;
  releasedAt: string;
  updatedAt: string;
  version: string;
  highlights: string[];
  pages: string[];
  features: { title: string; text: string }[];
  integrations: string[];
  compatibility: { label: string; value: string }[];
  includes: string[];
  faqs: { q: string; a: string }[];
  changelog: { version: string; date: string; notes: string }[];
  /** Dos tonos para los pósters de respaldo y fondos de tarjeta. */
  swatch: [string, string];
  /**
   * URL de la demo cuando es un sitio aparte (plantillas de código, compiladas en public/demos/<slug>).
   * Si no está, se usa la demo del registro (/demo/<slug>).
   */
  demoUrl?: string;
  keywords: string[];
}

export const platforms: Record<PlatformId, { name: string; note: string; delivery: string }> = {
  framer: {
    name: "Framer",
    note: "Se entrega como un link de Framer (remix): el proyecto completo se duplica en tu cuenta de Framer, sin instalar nada.",
    delivery: "Entrega inmediata por email: link de Framer",
  },
  shopify: {
    name: "Shopify",
    note: "Se entrega como un tema de Shopify (Online Store 2.0) en un archivo .zip que instalás desde el panel de tu tienda.",
    delivery: "Entrega inmediata por email: tema en .zip",
  },
  codigo: {
    name: "Código (Next.js)",
    note: "Se entrega como un proyecto de código (.zip) con guía paso a paso. Lo publicás en Vercel, Netlify, Cloudflare Pages o cualquier hosting, sin pagar una plataforma: el sitio es tuyo.",
    delivery: "Descarga inmediata del .zip: en pantalla al pagar y por email",
  },
};

const framerCompatibility = (extra: { label: string; value: string }[] = []) => [
  { label: "Plataforma", value: "Framer (editor visual + CMS)" },
  { label: "Para publicar", value: "Necesitás un plan de Framer para usar tu dominio. Lo cobra Framer, en dólares; consultá framer.com/pricing" },
  { label: "Diseño adaptable", value: "Computadora, tablet y celular" },
  { label: "Idioma", value: "Textos en español (incluye versión en inglés)" },
  ...extra,
  { label: "¿Hace falta programar?", value: "No" },
];

const shopifyCompatibility = (extra: { label: string; value: string }[] = []) => [
  { label: "Plataforma", value: "Shopify — Online Store 2.0" },
  { label: "Plan de Shopify", value: "Cualquier plan que permita temas personalizados" },
  { label: "Edición", value: "Editor de temas de Shopify: secciones y bloques" },
  { label: "Diseño adaptable", value: "Computadora, tablet y celular" },
  ...extra,
  { label: "¿Hace falta programar?", value: "No para configurarla; Liquid para cambios profundos" },
];

/**
 * Demo de la Plataforma para Gimnasios: es una app con base de datos, así que se publica aparte
 * (por ejemplo, Vercel + Neon) y su dirección se configura con NEXT_PUBLIC_DEMO_GIMNASIOS_URL.
 */
const gymDemoUrl = process.env.NEXT_PUBLIC_DEMO_GIMNASIOS_URL || undefined;

const codeCompatibility = (extra: { label: string; value: string }[] = []) => [
  { label: "Tecnología", value: "Next.js 16 (exportación estática), Tailwind CSS 4, TypeScript" },
  { label: "Para publicar", value: "Cualquier hosting estático: Vercel, Netlify o Cloudflare Pages (tienen planes gratuitos) o un hosting con cPanel" },
  { label: "Edición", value: "Un archivo de configuración con marca, colores, textos, carta, precios y horarios" },
  { label: "Diseño adaptable", value: "Celular, tablet, computadora y monitores grandes" },
  { label: "Idioma", value: "Español e inglés incluidos (también funciona con un solo idioma)" },
  ...extra,
  { label: "¿Hace falta programar?", value: "No para personalizarla: se edita un archivo de texto. Para publicarla hay que seguir 3 pasos de la guía" },
];

const codeIncludes = [
  "Proyecto completo (.zip) con el código fuente y las fotos de la demo",
  "Un solo archivo de configuración: marca, colores, fotos, horarios, carta, precios y textos",
  "Guía de personalización (Markdown + PDF) y guía de publicación paso a paso",
  "Kit de entrega para tu cliente (Markdown + PDF)",
  "Carta digital para QR, versión imprimible y hoja de tarjetas QR",
  "38 pruebas automáticas de punta a punta",
  "Actualizaciones gratis de por vida",
  "Soporte por email en menos de 48 horas hábiles",
];

const codeFaqs = [
  {
    q: "¿Necesito pagar una plataforma?",
    a: "No. El sitio se compila en archivos estáticos que podés publicar gratis en Vercel, Netlify o Cloudflare Pages, o en el hosting que ya tengas. Solo pagás tu dominio.",
  },
  {
    q: "¿Cómo recibo la plantilla?",
    a: "Después del pago te llega por email el link para descargar el proyecto (.zip), con la guía en PDF.",
  },
  {
    q: "¿Necesito saber programar?",
    a: "Para cambiar textos, carta, precios, horarios y fotos, no: se edita un archivo con instrucciones en castellano. Para publicar seguís 3 pasos de la guía (instalar Node.js, compilar y subir la carpeta).",
  },
  {
    q: "¿La puedo usar para un cliente?",
    a: "Sí. La licencia Estándar cubre un sitio, propio o de un cliente. Si hacés webs para varios clientes, te conviene la licencia Estudio.",
  },
];

const framerIncludes = [
  "Link de Framer para duplicar el proyecto completo en tu cuenta",
  "Guía de personalización (web + PDF) con el largo ideal de cada texto",
  "3 videos: cambiar la marca en 10 minutos, usar el CMS y publicar",
  "Kit de entrega para tu cliente: video corto y guía para que edite solo",
  "Textos en español rioplatense, con versión en inglés",
  "Actualizaciones gratis de por vida",
  "Soporte por email en menos de 48 horas hábiles",
];

const shopifyIncludes = [
  "Tema de Shopify (.zip) para Online Store 2.0",
  "Estilos predefinidos y biblioteca de secciones",
  "Guía de instalación y videos",
  "12 meses de actualizaciones",
  "Soporte por email en menos de 48 horas hábiles",
];

const framerFaqs = [
  {
    q: "¿Necesito pagar un plan de Framer?",
    a: "Podés editarla y previsualizarla gratis. Para publicarla con tu propio dominio necesitás un plan de Framer, que se paga aparte a Framer (en dólares) y no está incluido en el precio de la plantilla.",
  },
  {
    q: "¿Cómo recibo la plantilla?",
    a: "Después del pago te llega por email un link de Framer. Con un clic, el proyecto completo se duplica en tu cuenta y ya lo podés editar.",
  },
  {
    q: "¿La puedo usar para un cliente?",
    a: "Sí. La licencia Estándar cubre un sitio, propio o de un cliente. Si hacés webs para varios clientes, te conviene la licencia Estudio.",
  },
];

const shopifyFaqs = [
  {
    q: "¿Con qué planes de Shopify funciona?",
    a: "Con cualquier plan de Shopify que permita temas personalizados. Está hecha para Online Store 2.0 (secciones en todas las páginas).",
  },
  {
    q: "¿Necesito apps?",
    a: "Las funciones principales —lanzamientos, lookbooks, guía de talles, filtros— funcionan sin apps. Reseñas y suscripciones usan la app que elijas; los puntos de integración están documentados.",
  },
];

export const products: Product[] = [
  {
    slug: "web-para-agencias",
    number: "01",
    name: "Web para Agencias",
    shortName: "Agencias",
    tagline: "La web de agencia que vende tus servicios, no solo muestra tu portfolio.",
    summary: "Para agencias y estudios creativos: paquetes de servicios con precio, formulario de brief que califica y casos con resultados.",
    description: [
      "Pensada para estudios que quieren que su web les traiga trabajo. En lugar de una galería con un botón de contacto, lleva al visitante de la prueba (casos con resultados) a la oferta (paquetes con alcance claro) y a la acción (un brief que califica presupuesto y plazos).",
      "Todo funciona con variables y colecciones del CMS: cambiar la marca lleva minutos y sumar un caso es completar un formulario.",
    ],
    industry: "Agencias y estudios creativos",
    categories: ["servicios-profesionales", "portfolios"],
    platform: "framer",
    status: "available",
    tags: ["featured"],
    popularity: 96,
    releasedAt: "2026-09-08",
    updatedAt: "2026-11-12",
    version: "1.2",
    highlights: ["Paquetes de servicios", "Brief que califica", "Casos en el CMS", "Modo claro y oscuro"],
    pages: ["Inicio (2 variantes)", "Servicios", "Detalle de servicio", "Trabajos", "Caso de estudio", "Paquetes y precios", "Proceso", "Nosotros", "Búsquedas laborales (CMS)", "Blog (CMS)", "Contacto y brief", "404"],
    features: [
      { title: "Paquetes con alcance", text: "Servicios productizados con rango de precio, plazos y entregables, editables desde el CMS." },
      { title: "Brief que califica", text: "Presupuesto, plazo y tipo de proyecto: las consultas serias llegan primero." },
      { title: "Casos con resultados", text: "Cada caso arranca con el resultado y después cuenta el proceso. Incluye bloques de métricas y galerías." },
      { title: "Agendá una llamada", text: "Espacio para Calendly o Cal.com, documentado paso a paso." },
      { title: "Dos modos", text: "Modo claro y oscuro con el mismo sistema de variables." },
      { title: "Animaciones sutiles", text: "Con versión de movimiento reducido para accesibilidad." },
    ],
    integrations: ["Calendly", "Cal.com", "Formularios de Framer", "Google Analytics"],
    compatibility: framerCompatibility([{ label: "Colecciones del CMS", value: "Casos, Servicios, Búsquedas, Blog" }]),
    includes: framerIncludes,
    faqs: [...framerFaqs, { q: "¿Puedo ocultar los precios de los paquetes?", a: "Sí. Cada paquete puede mostrar un precio, un rango o “A consultar”." }],
    changelog: [
      { version: "1.2", date: "2026-11-12", notes: "Mejoras en el modo oscuro y nuevo diseño de caso de estudio." },
      { version: "1.1", date: "2026-10-03", notes: "Versión en inglés y colección de búsquedas laborales." },
      { version: "1.0", date: "2026-09-08", notes: "Lanzamiento." },
    ],
    swatch: ["#e9e6df", "#1b1b1f"],
    keywords: ["agencia", "estudio", "diseño", "marketing", "servicios", "casos", "creativo"],
  },
  {
    slug: "web-para-restaurantes",
    number: "02",
    name: "Web para Restaurantes",
    shortName: "Restaurantes",
    tagline: "Una experiencia más allá del sabor, también en tu web.",
    summary: "Para restaurantes de autor, bares y bistrós: carta interactiva, reservas con horarios reales y carta QR para las mesas.",
    description: [
      "Una web editorial y cinematográfica para restaurantes que venden una experiencia. La carta se recorre por categorías y dietas, sugiere maridajes y permite que tus clientes armen \"Tu selección\" de platos para sumarla a la reserva o compartirla.",
      "El formulario de reservas solo ofrece los horarios en los que estás abierto y te manda la solicitud por WhatsApp, email o a una planilla: nunca confirma una reserva por su cuenta. Toda la web —marca, colores, fotos, carta, precios, horarios y textos en español e inglés— se cambia desde un solo archivo.",
    ],
    industry: "Restaurantes, bares y bistrós",
    categories: ["negocios"],
    platform: "codigo",
    status: "available",
    tags: ["new", "featured"],
    popularity: 91,
    releasedAt: "2026-11-27",
    updatedAt: "2026-11-27",
    version: "1.0",
    highlights: ["Abierto ahora en vivo", "Reservas con horarios reales", "Tu selección de platos", "Carta QR imprimible"],
    pages: ["Inicio (9 secciones)", "Carta digital para QR", "Tarjetas QR imprimibles", "Política de privacidad", "404", "Versión en inglés"],
    features: [
      { title: "Abierto ahora", text: "Muestra en vivo si estás abierto y a qué hora cerrás o abrís, con la zona horaria del local." },
      { title: "Reservas con horarios reales", text: "Solo ofrece los turnos en los que estás abierto: respeta días cerrados, feriados, anticipación y último horario. Envía la solicitud por WhatsApp, email o webhook." },
      { title: "Tu selección", text: "Tus clientes marcan platos, ven un total estimado y los comparten o los suman a la reserva." },
      { title: "Carta que vende", text: "Categorías, filtro por dieta (vegetariano, sin TACC), platos de autor, maridajes enlazados y menú degustación." },
      { title: "Carta QR + tarjetas", text: "La misma carta sirve para la web, el QR de las mesas y la versión impresa. Las tarjetas QR se generan solas." },
      { title: "SEO para restaurantes", text: "Datos estructurados schema.org/Restaurant con horarios y carta, sitemap, hreflang e imagen para redes." },
    ],
    integrations: ["WhatsApp", "Google Maps", "Formspree / Google Sheets / Make / Zapier (webhook)", "TheFork, OpenTable, Resy (botón)"],
    compatibility: codeCompatibility([
      { label: "Rendimiento", value: "Lighthouse 97 en computadora y 100 en accesibilidad (medición local de la demo)" },
      { label: "Datos estructurados", value: "Restaurant, con horarios y carta" },
    ]),
    includes: codeIncludes,
    faqs: [
      ...codeFaqs,
      { q: "¿Las reservas se confirman solas?", a: "No. El formulario envía una solicitud y el restaurante la confirma. Tu cliente ve \"Pendiente de confirmación\"." },
      { q: "¿Funciona con TheFork u otro sistema de reservas?", a: "Sí: podés sumar el botón de tu sistema, o enviar las solicitudes a una planilla o a tu email." },
    ],
    changelog: [{ version: "1.0", date: "2026-11-27", notes: "Lanzamiento." }],
    swatch: ["#141414", "#b99a64"],
    keywords: ["restaurante", "restaurant", "bistro", "bar", "carta", "menu", "menú", "gastronomia", "gastronomía", "reservas", "qr", "noir"],
    demoUrl: "/demos/web-para-restaurantes/",
  },
  {
    slug: "web-para-inmobiliarias",
    number: "03",
    name: "Web para Inmobiliarias",
    shortName: "Inmobiliarias",
    tagline: "Propiedades con fichas a la altura de un portal.",
    summary: "Para inmobiliarias y corredores: CMS de propiedades con más de 20 campos, buscador con filtros, agentes y pedidos de tasación.",
    description: [
      "Le da a una inmobiliaria independiente un buscador que no tiene nada que envidiarle a los portales: filtros por operación, tipo, precio y ambientes, fichas completas con galería y datos técnicos, y un formulario en cada propiedad.",
      "Las propiedades viven en el CMS con más de 20 campos, así que publicar una nueva no requiere tocar el diseño.",
    ],
    industry: "Inmobiliarias y corredores",
    categories: ["servicios-profesionales", "negocios"],
    platform: "framer",
    status: "available",
    tags: ["new", "featured"],
    popularity: 78,
    releasedAt: "2026-11-10",
    updatedAt: "2026-11-10",
    version: "1.0",
    highlights: ["Buscador con filtros", "Fichas de propiedad", "Agentes", "Pedidos de tasación"],
    pages: ["Inicio con buscador", "Propiedades", "Ficha de propiedad", "Agentes", "Perfil de agente", "Tasaciones", "Nosotros", "Contacto", "404"],
    features: [
      { title: "Buscador con filtros", text: "Venta o alquiler, tipo, precio, ambientes y barrio: resultados al instante, sin recargar." },
      { title: "Fichas completas", text: "Galería, ficha técnica, características, plano y formulario de consulta en cada propiedad." },
      { title: "Más de 20 campos", text: "Precio, expensas, superficies, amenities, ubicación: todo estructurado y prolijo." },
      { title: "Agentes", text: "Perfiles con sus propiedades, zonas y contacto directo por WhatsApp." },
      { title: "Tasaciones", text: "Una página para captar propietarios que quieren vender: el contacto más valioso." },
      { title: "Destacadas", text: "Elegís desde el CMS qué propiedades aparecen en la portada." },
    ],
    integrations: ["Google Maps", "WhatsApp", "Formularios de Framer"],
    compatibility: framerCompatibility([{ label: "Colecciones del CMS", value: "Propiedades, Agentes, Barrios" }, { label: "Portales (Zonaprop, Argenprop)", value: "No se sincroniza automáticamente: las propiedades se cargan en el CMS" }]),
    includes: framerIncludes,
    faqs: [...framerFaqs, { q: "¿Se conecta con Zonaprop o Argenprop?", a: "No. Las propiedades se cargan en el CMS de Framer. Eso mantiene la web simple y rápida; una sincronización con portales requiere servicios de terceros." }],
    changelog: [{ version: "1.0", date: "2026-11-10", notes: "Lanzamiento." }],
    swatch: ["#e4e2da", "#23302b"],
    keywords: ["inmobiliaria", "propiedades", "real estate", "corredor", "alquiler", "venta", "departamentos", "casas"],
  },
  {
    slug: "portfolio-profesional",
    number: "04",
    name: "Web Portfolio Profesional",
    shortName: "Portfolio",
    tagline: "Casos de estudio que se leen como historias.",
    summary: "Para diseñadores y freelancers: trabajos con filtros, casos de estudio narrativos y estado de disponibilidad.",
    description: [
      "Un portfolio para quienes son contratados por cómo piensan, no solo por cómo se ve su trabajo. Los casos siguen una estructura narrativa —contexto, problema, enfoque, resultado— con bloques de imágenes flexibles.",
      "Un indicador de disponibilidad, una página de servicios y un formulario corto convierten a quien te admira en cliente.",
    ],
    industry: "Diseñadores y freelancers",
    categories: ["portfolios"],
    platform: "framer",
    status: "available",
    tags: [],
    popularity: 88,
    releasedAt: "2026-08-20",
    updatedAt: "2026-10-28",
    version: "1.3",
    highlights: ["Trabajos con filtros", "Casos narrativos", "Disponibilidad", "CV descargable"],
    pages: ["Inicio", "Trabajos", "Caso de estudio", "Sobre mí", "Servicios", "Notas (CMS)", "Contacto", "404"],
    features: [
      { title: "Trabajos filtrables", text: "Filtrá proyectos por disciplina; cada tarjeta anticipa el resultado." },
      { title: "Estructura narrativa", text: "Los bloques del caso te guían: contexto, problema, enfoque y resultado." },
      { title: "Disponibilidad", text: "Mostrá “Disponible desde marzo” o “Agenda completa” con un solo ajuste." },
      { title: "Notas", text: "Una sección liviana para escribir y mostrar cómo pensás." },
      { title: "CV descargable", text: "Subí tu CV en PDF desde el CMS." },
      { title: "Imágenes livianas", text: "Imágenes y videos optimizados para que las páginas carguen rápido." },
    ],
    integrations: ["Formularios de Framer", "Calendly", "LinkedIn"],
    compatibility: framerCompatibility([{ label: "Colecciones del CMS", value: "Proyectos, Notas" }]),
    includes: framerIncludes,
    faqs: [...framerFaqs, { q: "¿En qué se diferencia del Portfolio Gratis?", a: "El gratis es un portfolio de una sola página. El Profesional suma páginas de casos, filtros, notas, servicios y el indicador de disponibilidad." }],
    changelog: [
      { version: "1.3", date: "2026-10-28", notes: "Indicador de disponibilidad y CV descargable." },
      { version: "1.0", date: "2026-08-20", notes: "Lanzamiento." },
    ],
    swatch: ["#ecebe6", "#1a1a1a"],
    keywords: ["portfolio", "portafolio", "diseñador", "diseñadora", "freelancer", "ux", "casos"],
  },
  {
    slug: "portfolio-gratis",
    number: "05",
    name: "Web Portfolio Gratis",
    shortName: "Portfolio gratis",
    tagline: "Un portfolio de una página. Gratis, y igual de cuidado.",
    summary: "Portfolio de una sola página con proyectos, sobre mí y contacto. La versión liviana del Portfolio Profesional.",
    description: [
      "Un portfolio completo de una sola página que podés publicar hoy: presentación, proyectos destacados, una sección sobre vos y un bloque de contacto.",
      "Comparte el sistema de diseño del Portfolio Profesional, así que si después pasás a la versión completa conservás tu contenido y tu estilo.",
    ],
    industry: "Diseñadores y estudiantes",
    categories: ["portfolios"],
    platform: "framer",
    status: "available",
    tags: ["free"],
    popularity: 90,
    releasedAt: "2026-08-20",
    updatedAt: "2026-10-28",
    version: "1.1",
    highlights: ["Una página", "Grilla de proyectos", "Contacto", "Gratis"],
    pages: ["Inicio (una página)", "404"],
    features: [
      { title: "Lista en una tarde", text: "Cambiá los textos, subí tus imágenes y publicá." },
      { title: "El mismo sistema que la Profesional", text: "Variables y componentes compatibles para pasar a la versión completa." },
      { title: "Liviana y rápida", text: "Sin CMS y con animaciones mínimas." },
    ],
    integrations: ["Formularios de Framer"],
    compatibility: framerCompatibility(),
    includes: [
      "Link de Framer para duplicar el proyecto completo en tu cuenta",
      "Guía rápida de uso",
      "Textos en español, con versión en inglés",
      "Actualizaciones gratis",
    ],
    faqs: [
      { q: "¿Es realmente gratis?", a: "Sí. La pedís con tu email y te enviamos el link y las futuras actualizaciones." },
      { q: "¿La puedo usar comercialmente?", a: "Sí, con la licencia Estándar: un sitio web, propio o de un cliente." },
    ],
    changelog: [{ version: "1.1", date: "2026-10-28", notes: "Versión en inglés." }],
    swatch: ["#f1efe9", "#2a2a2a"],
    keywords: ["gratis", "free", "portfolio", "una pagina", "una página", "estudiante"],
  },
  {
    slug: "web-para-fotografos",
    number: "06",
    name: "Web para Fotógrafos",
    shortName: "Fotógrafos",
    tagline: "Galerías que cargan rápido y venden la sesión.",
    summary: "Para fotógrafos y videógrafos: galerías optimizadas, paquetes con precios y formulario para pedir fecha.",
    description: [
      "Pensada para fotógrafos que venden experiencias: bodas, retratos, producciones para marcas. Las galerías están optimizadas para muchas imágenes, y cada galería lleva a un paquete y a una consulta.",
      "El formulario pregunta lo que necesitás saber antes de la primera llamada: fecha, lugar y tipo de evento.",
    ],
    industry: "Fotógrafos y videógrafos",
    categories: ["portfolios"],
    platform: "framer",
    status: "available",
    tags: ["featured"],
    popularity: 84,
    releasedAt: "2026-09-22",
    updatedAt: "2026-11-01",
    version: "1.1",
    highlights: ["Galerías rápidas", "Paquetes y precios", "Pedido de fecha", "Videos"],
    pages: ["Inicio", "Galerías", "Detalle de galería", "Videos", "Paquetes", "Sobre mí", "Consultas", "404"],
    features: [
      { title: "Para muchas imágenes", text: "Galerías con carga diferida que mantienen rápida la primera vista." },
      { title: "Paquetes", text: "Opciones claras con lo que incluye cada una: la pregunta que todos hacen." },
      { title: "Pedido de fecha", text: "Fecha, lugar, cantidad de invitados y presupuesto, listos para tu forma de trabajar." },
      { title: "Videos", text: "Reels y videos insertados con portada." },
      { title: "Categorías", text: "Bodas, retratos, producciones o las que necesites." },
      { title: "Testimonios", text: "Comentarios de clientes vinculados a su galería." },
    ],
    integrations: ["Vimeo", "YouTube", "Formularios de Framer", "WhatsApp"],
    compatibility: framerCompatibility([{ label: "Colecciones del CMS", value: "Galerías, Videos, Testimonios" }]),
    includes: framerIncludes,
    faqs: framerFaqs,
    changelog: [{ version: "1.1", date: "2026-11-01", notes: "Página de videos." }],
    swatch: ["#e7e1d6", "#2b2420"],
    keywords: ["fotografo", "fotógrafo", "fotografia", "fotografía", "bodas", "video", "videografo", "galeria"],
  },
  {
    slug: "web-para-barberias",
    number: "07",
    name: "Web para Barberías",
    shortName: "Barberías",
    tagline: "Reservá el sillón en dos toques.",
    summary: "Para barberías y peluquerías: servicios con precios, perfiles de barberos y reserva de turnos.",
    description: [
      "Le da a una barbería o peluquería una presencia de marca que una app de turnos sola no logra: identidad fuerte, servicios con precios claros, el equipo y un flujo de reserva que arranca por el servicio.",
      "La reserva se conecta con el sistema de turnos que ya usa el local, con instrucciones para los más comunes, o con WhatsApp.",
    ],
    industry: "Barberías y peluquerías",
    categories: ["negocios"],
    platform: "framer",
    status: "available",
    tags: [],
    popularity: 80,
    releasedAt: "2026-10-15",
    updatedAt: "2026-11-02",
    version: "1.0",
    highlights: ["Servicios y precios", "Turno por barbero", "Equipo", "Galería de cortes"],
    pages: ["Inicio", "Servicios", "Equipo", "Perfil de barbero", "Reservar", "Productos", "Cómo llegar", "404"],
    features: [
      { title: "Reserva por servicio", text: "Elegís el servicio, el barbero y el horario; la reserva se confirma en tu sistema de turnos." },
      { title: "Precios editables", text: "Servicios, duraciones y precios en el CMS." },
      { title: "El equipo", text: "Perfiles con especialidades y su propio link de reserva." },
      { title: "Galería de cortes", text: "Una grilla estilo Instagram que mantiene la web viva." },
      { title: "Productos", text: "Una vidriera simple para los productos que vende el local." },
      { title: "SEO local", text: "Datos estructurados de peluquería/barbería y horarios para Google." },
    ],
    integrations: ["WhatsApp", "Calendly", "Cal.com", "AgendaPro (link)"],
    compatibility: framerCompatibility([{ label: "Colecciones del CMS", value: "Servicios, Equipo, Productos" }]),
    includes: framerIncludes,
    faqs: [...framerFaqs, { q: "¿Toma los turnos sola?", a: "No: deriva la reserva al sistema de turnos que uses (o a WhatsApp). Así la disponibilidad, los recordatorios y los pagos siguen donde ya funcionan." }],
    changelog: [{ version: "1.0", date: "2026-10-15", notes: "Lanzamiento." }],
    swatch: ["#e8e4dc", "#141414"],
    keywords: ["barberia", "barbería", "peluqueria", "peluquería", "barbero", "turnos", "corte"],
  },
  {
    slug: "plataforma-para-gimnasios",
    number: "08",
    name: "Plataforma para Gimnasios",
    shortName: "Gimnasios",
    tagline: "Sitio, membresías, app del socio y panel. Todo en uno.",
    summary: "Para gimnasios, boxes y estudios: sitio que vende, membresías con Mercado Pago, app con rutinas, mapa muscular y progreso, reservas de clases y panel de gestión.",
    description: [
      "Mucho más que una web: es la plataforma completa de un gimnasio. El sitio muestra clases con cupos en vivo, planes mensuales, trimestrales y anuales con descuento, y cobra con Mercado Pago (o reserva para pagar en recepción). Cada socio tiene su app en el celular con la rutina del día, el modo entrenamiento con temporizador, 61 ejercicios con el mapa de los músculos que trabajan, gráficos de peso, medidas y récords, fotos de progreso privadas y reservas de clases y turnos.",
      "El gimnasio maneja todo desde un panel: socios, cobros, clases y asistencia, entrenadores, rutinas, check-in con QR y métricas comerciales. Textos, fotos, precios, horarios, logo y colores se cambian sin tocar código. Funciona para un gimnasio o para varios en la misma instalación, con los datos de cada uno aislados.",
    ],
    industry: "Gimnasios, boxes y estudios de entrenamiento",
    categories: ["negocios"],
    platform: "codigo",
    status: "available",
    tags: ["new", "featured"],
    popularity: 95,
    releasedAt: "2026-11-28",
    updatedAt: "2026-11-28",
    version: "1.0",
    highlights: ["App del socio con rutinas", "Mapa muscular por ejercicio", "Membresías con Mercado Pago", "Panel de gestión completo"],
    pages: ["Sitio comercial (13 secciones)", "Membresías y comparador", "Clases", "Contratación y pago", "App del socio (20 pantallas)", "Panel de gestión (17 pantallas)", "Ingreso, registro y demo sin cuenta", "Términos, privacidad y arrepentimiento"],
    features: [
      { title: "Membresías que cobran", text: "Mensual, trimestral o anual con descuento, promociones con código y Mercado Pago con webhook firmado. Sin credenciales, se reserva para pagar en recepción: nunca simula un cobro." },
      { title: "Qué músculo trabaja cada ejercicio", text: "61 ejercicios con mapa muscular de frente y espalda, animación del movimiento, técnica paso a paso e historial de cargas del socio." },
      { title: "Rutinas y modo entrenamiento", text: "Asistente que arma la rutina según objetivo, días y equipamiento; 11 rutinas predefinidas; temporizador de descanso, 1RM estimado y calculadora de discos." },
      { title: "Progreso real", text: "Peso con promedio móvil y tendencia, medidas, objetivos, composición corporal estimada (con aviso médico), récords, volumen y constancia." },
      { title: "Clases y turnos", text: "Reservas con cupo real y sin duplicados, cancelación con aviso, asistencia y turnos con entrenadores en un calendario." },
      { title: "Panel sin código", text: "Métricas comerciales, socios, pagos, check-in con QR, contenido del sitio, marca y colores, funciones por nivel y auditoría." },
    ],
    integrations: ["Mercado Pago Checkout Pro", "PostgreSQL (Neon, Supabase, Railway)", "Resend (emails)", "Web Push", "Cloudflare R2 / S3", "Google Maps", "WhatsApp"],
    compatibility: codeCompatibility([
      { label: "Stack", value: "Next.js 16, React 19, PostgreSQL con Drizzle, Tailwind CSS 4" },
      { label: "Hosting", value: "Vercel, Railway, Render o un VPS con Node.js 20+ y una base PostgreSQL" },
      { label: "Pruebas", value: "15 unitarias y 25 de punta a punta incluidas" },
    ]),
    includes: codeIncludes,
    faqs: [
      ...codeFaqs,
      { q: "¿Necesito un servidor?", a: "Sí: a diferencia de las webs estáticas, la plataforma usa una base de datos PostgreSQL. Funciona en Vercel con Neon (con planes gratuitos para empezar), Railway o un VPS." },
      { q: "¿Cobra con Mercado Pago?", a: "Sí, con tu propia cuenta (Checkout Pro). La membresía se activa sola cuando Mercado Pago confirma el pago. Sin credenciales, el socio reserva y paga en recepción." },
      { q: "¿Sirve para varios gimnasios?", a: "Sí. Con la licencia Estudio podés administrar varios gimnasios en una sola instalación, cada uno con su dominio, su marca y sus datos aislados." },
      { q: "¿Las calculadoras dan un diagnóstico?", a: "No. El IMC y el porcentaje de grasa estimado son orientativos y la app lo aclara. No reemplazan una evaluación profesional." },
    ],
    changelog: [{ version: "1.0", date: "2026-11-28", notes: "Lanzamiento." }],
    swatch: ["#111111", "#c6ff3d"],
    keywords: ["gimnasio", "gym", "fitness", "crossfit", "box", "funcional", "membresias", "membresías", "rutinas", "ejercicios", "app", "socios", "entrenador", "clases", "turnos", "apex"],
    demoUrl: gymDemoUrl,
  },
  {
    slug: "landing-para-cursos",
    number: "09",
    name: "Landing para Cursos Online",
    shortName: "Cursos online",
    tagline: "Una página de venta con la estructura ya resuelta.",
    summary: "Para cursos, cohortes y productos digitales: temario, docente, precios en 3 niveles y botones de pago.",
    description: [
      "Una página de venta larga para cursos, cohortes y productos digitales. Sigue una narrativa probada —promesa, prueba, temario, docente, oferta, objeciones— e incluye una guía de textos para que nunca te quedes frente a una sección vacía.",
      "Los botones de pago están listos para el link que uses (Mercado Pago, Hotmart y otros), con modo lista de espera y modo inscripciones abiertas.",
    ],
    industry: "Cursos y productos digitales",
    categories: ["landing-pages"],
    platform: "framer",
    status: "available",
    tags: [],
    popularity: 75,
    releasedAt: "2026-09-30",
    updatedAt: "2026-11-08",
    version: "1.1",
    highlights: ["Temario desplegable", "3 niveles de precio", "Lista de espera", "Guía de textos"],
    pages: ["Página de venta", "Variante lista de espera", "Gracias", "Términos", "404"],
    features: [
      { title: "Narrativa que vende", text: "Secciones ordenadas según las preguntas del comprador, con indicaciones para cada una." },
      { title: "Temario", text: "Módulos y clases en un acordeón, con duraciones." },
      { title: "Precios en niveles", text: "Tres opciones con una destacada y un bloque de garantía." },
      { title: "Botones de pago", text: "Listos para links de Mercado Pago, Hotmart y otras plataformas." },
      { title: "Modos de lanzamiento", text: "Pasá de lista de espera a inscripciones abiertas sin rehacer la página." },
      { title: "Preguntas para objeciones", text: "Preguntas frecuentes pensadas para resolver las dudas que frenan la compra." },
    ],
    integrations: ["Mercado Pago", "Hotmart", "Formularios de Framer", "Mailchimp"],
    compatibility: framerCompatibility(),
    includes: [...framerIncludes, "Guía de textos de venta con ejemplos"],
    faqs: framerFaqs,
    changelog: [{ version: "1.1", date: "2026-11-08", notes: "Variante de lista de espera." }],
    swatch: ["#e6e4f1", "#1c1838"],
    keywords: ["curso", "cursos", "landing", "pagina de venta", "página de venta", "coach", "producto digital", "cohorte"],
  },
  {
    slug: "landing-para-lanzamientos",
    number: "10",
    name: "Landing para Lanzamientos",
    shortName: "Lanzamientos",
    tagline: "El día del lanzamiento, resuelto.",
    summary: "Para apps y productos por salir: cuenta regresiva, recorrido de funciones y lista de espera.",
    description: [
      "Una página de lanzamiento para apps y productos que todavía no salieron. La cuenta regresiva, el recorrido de funciones y el formulario de lista de espera generan expectativa antes del primer día.",
      "Después del lanzamiento, la misma página pasa a modo disponible, con precios y botones de compra o descarga.",
    ],
    industry: "Apps y productos nuevos",
    categories: ["landing-pages"],
    platform: "framer",
    status: "available",
    tags: ["new"],
    popularity: 62,
    releasedAt: "2026-11-18",
    updatedAt: "2026-11-18",
    version: "1.0",
    highlights: ["Cuenta regresiva", "Lista de espera", "Recorrido de funciones", "Modo disponible"],
    pages: ["Página de lanzamiento", "Variante post-lanzamiento", "Kit de prensa", "Privacidad", "404"],
    features: [
      { title: "Cuenta regresiva", text: "Configurás la fecha una vez y cuenta en el horario de cada visitante." },
      { title: "Lista de espera", text: "Captura de emails lista para tu herramienta de email marketing." },
      { title: "Recorrido de funciones", text: "Imágenes del producto que acompañan las funciones mientras scrolleás." },
      { title: "Kit de prensa", text: "Logos, capturas y descripción en un solo lugar." },
      { title: "Cambio a disponible", text: "De lista de espera a disponible con un cambio de variante." },
      { title: "Imágenes para redes", text: "Imágenes Open Graph listas para cada página." },
    ],
    integrations: ["Mailchimp", "Brevo", "Formularios de Framer"],
    compatibility: framerCompatibility(),
    includes: framerIncludes,
    faqs: framerFaqs,
    changelog: [{ version: "1.0", date: "2026-11-18", notes: "Lanzamiento." }],
    swatch: ["#e3e6ee", "#0b0f1a"],
    keywords: ["lanzamiento", "app", "startup", "producto", "landing", "cuenta regresiva", "lista de espera"],
  },
  {
    slug: "web-para-estudios-juridicos",
    number: "11",
    name: "Web para Estudios Jurídicos",
    shortName: "Estudios jurídicos",
    tagline: "Autoridad serena para profesionales que viven de la confianza.",
    summary: "Para estudios jurídicos, contables y consultoras: áreas de práctica, socios, publicaciones y pedido de consulta.",
    description: [
      "Para estudios cuyos clientes compran confianza: abogados, contadores, consultores. El diseño es sobrio y editorial; la estructura lleva de las áreas de práctica a las personas y a un pedido de consulta confidencial.",
      "Una sección de publicaciones ayuda a mostrar experiencia y a sumar tráfico de Google con el tiempo.",
    ],
    industry: "Estudios jurídicos y contables",
    categories: ["servicios-profesionales"],
    platform: "framer",
    status: "available",
    tags: ["new"],
    popularity: 66,
    releasedAt: "2026-11-20",
    updatedAt: "2026-11-20",
    version: "1.0",
    highlights: ["Áreas de práctica", "Socios", "Publicaciones (CMS)", "Pedido de consulta"],
    pages: ["Inicio", "Áreas de práctica", "Detalle de área", "Equipo", "Perfil de socio", "Publicaciones (CMS)", "Artículo", "Trabajá con nosotros", "Contacto", "404"],
    features: [
      { title: "Áreas de práctica", text: "Páginas estructuradas por área, con casos, personas y publicaciones." },
      { title: "Equipo", text: "Perfiles de socios y asociados con formación e idiomas." },
      { title: "Publicaciones", text: "Artículos y novedades para mostrar experiencia y posicionar en Google." },
      { title: "Consulta confidencial", text: "Formulario con tipo de asunto y datos para verificar conflictos de interés." },
      { title: "Tipografía editorial", text: "Un sistema con serif que se lee como una publicación." },
      { title: "Varias oficinas", text: "Direcciones y horarios de cada oficina." },
    ],
    integrations: ["Formularios de Framer", "Calendly", "Google Maps", "WhatsApp"],
    compatibility: framerCompatibility([{ label: "Colecciones del CMS", value: "Áreas, Equipo, Publicaciones" }]),
    includes: framerIncludes,
    faqs: framerFaqs,
    changelog: [{ version: "1.0", date: "2026-11-20", notes: "Lanzamiento." }],
    swatch: ["#ebe7df", "#1d2233"],
    keywords: ["estudio juridico", "estudio jurídico", "abogado", "abogados", "contador", "estudio contable", "consultora", "profesional"],
  },
  {
    slug: "tienda-de-ropa",
    number: "12",
    name: "Tienda Online de Ropa",
    shortName: "Tienda de ropa",
    tagline: "Tienda de streetwear con lanzamientos incorporados.",
    summary: "Para marcas de ropa y streetwear: lanzamientos con cuenta regresiva, lookbooks, guía de talles y fichas rápidas.",
    description: [
      "Un tema para marcas que venden por lanzamientos (drops): sección de lanzamiento con cuenta regresiva y lista de espera, lookbooks editoriales y una ficha de producto pensada para talles y colores.",
      "Todo está hecho con secciones, así que la marca reordena la tienda desde el editor visual.",
    ],
    industry: "Marcas de ropa y streetwear",
    categories: ["tiendas-online"],
    platform: "shopify",
    status: "coming-soon",
    tags: [],
    popularity: 58,
    releasedAt: "2027-02-01",
    updatedAt: "2026-11-25",
    version: "0.9 (vista previa)",
    highlights: ["Lanzamientos con cuenta regresiva", "Lookbooks", "Guía de talles", "Carrito lateral"],
    pages: ["Inicio", "Colección", "Producto", "Lookbook", "Lanzamiento", "Nosotros", "Carrito", "Búsqueda", "404"],
    features: [
      { title: "Lanzamientos", text: "Cuenta regresiva, lista de espera y una sección que pasa a modo compra al lanzar." },
      { title: "Lookbooks", text: "Páginas editoriales con productos comprables." },
      { title: "Talles", text: "Guía de talles y notas de calce por producto." },
      { title: "Variantes", text: "Muestras de color y selector de talles pensados para indumentaria." },
      { title: "Carrito lateral", text: "Con productos sugeridos y progreso de envío gratis." },
      { title: "Colaboraciones", text: "Una plantilla para colaboraciones con artistas y marcas." },
    ],
    integrations: ["Mercado Pago", "Klaviyo", "Judge.me (reseñas)"],
    compatibility: shopifyCompatibility(),
    includes: shopifyIncludes,
    faqs: shopifyFaqs,
    changelog: [{ version: "0.9", date: "2026-11-25", notes: "Vista previa del tema — lanzamiento planificado." }],
    swatch: ["#d9d9d4", "#0d0d0d"],
    keywords: ["ropa", "streetwear", "indumentaria", "moda", "tienda", "ecommerce", "marca de ropa"],
  },
  {
    slug: "tienda-de-cosmetica",
    number: "13",
    name: "Tienda Online de Cosmética",
    shortName: "Tienda de cosmética",
    tagline: "Fichas de producto que explican la fórmula.",
    summary: "Para marcas de cosmética, belleza y accesorios: ingredientes, rutinas, test de recomendación y suscripciones.",
    description: [
      "Un tema para marcas de cosmética y bienestar que venden por su fórmula. Las fichas arrancan por los ingredientes, los beneficios y el modo de uso; las rutinas agrupan productos en pasos de mañana y noche.",
      "Un test simple de recomendación y la integración documentada de suscripciones ayudan a aumentar el ticket promedio.",
    ],
    industry: "Cosmética, belleza y accesorios",
    categories: ["tiendas-online"],
    platform: "shopify",
    status: "coming-soon",
    tags: [],
    popularity: 52,
    releasedAt: "2027-03-01",
    updatedAt: "2026-11-25",
    version: "0.9 (vista previa)",
    highlights: ["Fichas de ingredientes", "Comprá la rutina", "Test de recomendación", "Suscripciones"],
    pages: ["Inicio", "Colección", "Producto", "Rutinas", "Test", "Glosario de ingredientes", "Nosotros", "Carrito", "404"],
    features: [
      { title: "Primero los ingredientes", text: "Activos principales, lista INCI completa y beneficios desde los metacampos." },
      { title: "Rutinas", text: "Agrupá productos en rutinas de mañana y noche." },
      { title: "Test", text: "Un test de recomendación corto, sin apps." },
      { title: "Modo de uso", text: "Pasos, frecuencia y combinaciones por producto." },
      { title: "Suscripciones", text: "Puntos de integración para tu app de suscripciones." },
      { title: "Reseñas", text: "Espacios diseñados para tu app de reseñas." },
    ],
    integrations: ["Mercado Pago", "Klaviyo", "Judge.me (reseñas)"],
    compatibility: shopifyCompatibility([{ label: "Metacampos", value: "Ingredientes, beneficios, modo de uso" }]),
    includes: shopifyIncludes,
    faqs: shopifyFaqs,
    changelog: [{ version: "0.9", date: "2026-11-25", notes: "Vista previa del tema — lanzamiento planificado." }],
    swatch: ["#efe6e0", "#3d2a26"],
    keywords: ["cosmetica", "cosmética", "belleza", "skincare", "maquillaje", "accesorios", "tienda", "ecommerce"],
  },
];

/* ───────────────────────── helpers ───────────────────────── */

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export type PriceMap = Partial<Record<LicenseId, number>>;

export function getPrices(slug: PricedSlug): PriceMap {
  return prices[slug] as PriceMap;
}

/** Licencias que ofrece un producto, en orden de presentación. */
export function getLicenseOptions(slug: PricedSlug): { license: LicenseId; price: number }[] {
  const map = getPrices(slug);
  return (["standard", "studio", "store"] as const)
    .filter((l) => typeof map[l] === "number")
    .map((l) => ({ license: l, price: map[l] as number }));
}

/** Precio más bajo de un producto (para "desde $X" y para ordenar). */
export function getFromPrice(slug: PricedSlug): number {
  return Math.min(...getLicenseOptions(slug).map((o) => o.price));
}

export function getUnitPrice(slug: string, license: LicenseId): number | null {
  const product = getProduct(slug);
  if (!product) return null;
  const price = getPrices(product.slug)[license];
  return typeof price === "number" ? price : null;
}
