export interface Faq {
  q: string;
  a: string;
  group: "Compra y pago" | "Licencias" | "Uso de las plantillas" | "Soporte y reembolsos";
}

export const faqs: Faq[] = [
  {
    group: "Compra y pago",
    q: "¿Cómo recibo la plantilla después de pagar?",
    a: "La entrega es automática. Las plantillas de Framer llegan como un link que duplica el proyecto completo en tu cuenta de Framer; los temas de tienda llegan como un archivo para instalar. Te llega todo por email apenas se acredita el pago.",
  },
  {
    group: "Compra y pago",
    q: "¿Cómo puedo pagar?",
    a: "Con Mercado Pago: tarjeta de crédito o débito, dinero en cuenta, y los demás medios que Mercado Pago tenga disponibles. Las cuotas dependen de tu tarjeta y de las promociones vigentes en Mercado Pago.",
  },
  {
    group: "Compra y pago",
    q: "¿Los precios son finales? ¿Están en pesos?",
    a: "Sí. Todos los precios están en pesos argentinos y son precios finales: lo que ves es lo que pagás.",
  },
  {
    group: "Compra y pago",
    q: "¿Emiten factura?",
    a: "Sí. Emitimos factura C (monotributo) por cada compra y te la enviamos por email.",
  },
  {
    group: "Compra y pago",
    q: "¿Puedo comprar varias plantillas juntas?",
    a: "Sí. Agregalas al carrito, elegí la licencia de cada una y pagás todo en una sola operación.",
  },
  {
    group: "Licencias",
    q: "¿Qué diferencia hay entre la licencia Estándar y la Estudio?",
    a: "La Estándar cubre un sitio web: el tuyo o el de un cliente. La Estudio te permite hacer sitios ilimitados para tus clientes, para un estudio de hasta cinco personas. Ninguna permite revender la plantilla.",
  },
  {
    group: "Licencias",
    q: "¿Puedo hacerle la web a un cliente con una plantilla?",
    a: "Sí. La licencia Estándar cubre la web de un cliente. Si trabajás para varios clientes, la licencia Estudio está pensada para vos, y podés pasar de una a otra pagando la diferencia.",
  },
  {
    group: "Licencias",
    q: "¿Puedo revender o compartir una plantilla?",
    a: "No. Podés vender las webs terminadas que hagas con la plantilla, pero no la plantilla en sí —modificada o no— ni compartir el link o los archivos de entrega.",
  },
  {
    group: "Uso de las plantillas",
    q: "¿Necesito saber programar?",
    a: "No. Las plantillas de Framer se editan de forma visual y desde el CMS. Cada una incluye una guía de personalización y videos paso a paso.",
  },
  {
    group: "Uso de las plantillas",
    q: "¿Tengo que pagar un plan de Framer o Shopify?",
    a: "Podés editar y previsualizar gratis en Framer. Para publicar con tu dominio necesitás un plan de Framer, y los temas de tienda requieren una tienda en Shopify. Esos planes los cobran las plataformas, no nosotros.",
  },
  {
    group: "Uso de las plantillas",
    q: "¿Vienen en español?",
    a: "Sí. Todas las plantillas de Framer traen los textos en español rioplatense, escritos de cero, y además una versión en inglés.",
  },
  {
    group: "Soporte y reembolsos",
    q: "¿Recibo actualizaciones?",
    a: "Sí. Las plantillas de Framer tienen actualizaciones gratis de por vida y los temas de tienda incluyen 12 meses. Cada ficha muestra su historial de cambios.",
  },
  {
    group: "Soporte y reembolsos",
    q: "¿Me puedo arrepentir de la compra?",
    a: "Sí: tenés 10 días corridos desde la compra para pedirlo desde el botón de arrepentimiento, y también aceptamos reembolsos por fallas técnicas que no podamos resolver. Los detalles están en la política de reembolsos.",
  },
  {
    group: "Soporte y reembolsos",
    q: "¿Cómo pido ayuda?",
    a: "Escribinos desde la página de contacto. Respondemos en menos de 48 horas hábiles, y la mayoría de las dudas se resuelven con la guía de cada plantilla.",
  },
];

export const homeFaqs = faqs.filter((_, i) => [0, 1, 2, 5, 8, 12].includes(i));
