/**
 * TESTIMONIOS DE MUESTRA — contenido de ejemplo.
 * No son clientes reales. Se muestran con la etiqueta visible "Ejemplo"
 * y hay que reemplazarlos por testimonios reales y autorizados antes de lanzar.
 */
export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  product: string;
}

export const sampleTestimonials: Testimonial[] = [
  {
    quote:
      "La carta en el CMS es lo que a mis clientes de verdad les importa. Entregué la web con el video de edición y nunca más me pidieron “cambiame los precios”.",
    name: "Nombre de ejemplo",
    role: "Diseñadora web independiente",
    product: "Restaurantes",
  },
  {
    quote:
      "Mostrar los paquetes con alcance cambió el tipo de consultas que recibimos. El brief filtra la mitad de las llamadas que antes atendíamos.",
    name: "Nombre de ejemplo",
    role: "Fundador de un estudio de dos personas",
    product: "Agencias",
  },
  {
    quote:
      "Cambiar la marca me llevó una tarde, no una semana. Todo funciona con variables y los textos ya venían en un español que suena natural.",
    name: "Nombre de ejemplo",
    role: "Desarrollador freelance",
    product: "Barberías",
  },
];
