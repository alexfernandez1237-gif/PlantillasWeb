export type CategoryId = "tiendas-online" | "landing-pages" | "negocios" | "portfolios" | "servicios-profesionales";

export interface Category {
  id: CategoryId;
  name: string;
  title: string;
  description: string;
  intro: string;
}

export const categories: Category[] = [
  {
    id: "tiendas-online",
    name: "Tiendas online",
    title: "Plantillas de tiendas online",
    description: "Para marcas que venden productos: catálogo, variantes, lanzamientos y rutinas.",
    intro:
      "Tiendas pensadas para marcas que venden tanto por la historia como por el producto: lookbooks, lanzamientos con cuenta regresiva, fichas de ingredientes y páginas de producto rápidas.",
  },
  {
    id: "landing-pages",
    name: "Landing pages",
    title: "Plantillas de landing pages",
    description: "Una página, un objetivo: lanzamientos, cursos y listas de espera.",
    intro:
      "Páginas de venta y de lanzamiento con la estructura, la guía de textos y los botones de pago ya resueltos, para que te enfoques en tu oferta.",
  },
  {
    id: "negocios",
    name: "Negocios locales",
    title: "Webs para negocios locales",
    description: "Restaurantes, barberías y gimnasios, con menú, turnos y horarios incluidos.",
    intro:
      "Un negocio local necesita más que una portada linda. Estas webs traen resuelto lo operativo —menú con etiquetas, turnos online, grilla de clases— y el dueño lo actualiza solo.",
  },
  {
    id: "portfolios",
    name: "Portfolios",
    title: "Plantillas de portfolio",
    description: "Para diseñadores, fotógrafos y freelancers que viven de su trabajo.",
    intro:
      "Casos que se leen como historias, galerías que cargan rápido y un formulario que filtra consultas. Para quienes tienen en su web la primera impresión.",
  },
  {
    id: "servicios-profesionales",
    name: "Servicios profesionales",
    title: "Webs para agencias, estudios e inmobiliarias",
    description: "Agencias, estudios jurídicos y contables, inmobiliarias: webs que venden confianza.",
    intro:
      "Los servicios se venden por confianza. Estas webs combinan credenciales, servicios claros y formularios de contacto que califican, para convertir visitas en clientes.",
  },
];

export const categoryById = Object.fromEntries(categories.map((c) => [c.id, c])) as Record<CategoryId, Category>;
