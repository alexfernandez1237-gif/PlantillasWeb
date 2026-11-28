/**
 * ─────────────────────────────────────────────────────────────
 *  LISTA DE PRECIOS CENTRAL — PESOS ARGENTINOS (ARS), PRECIO FINAL
 *  Los precios se editan solo acá. La interfaz, el carrito y el
 *  checkout del servidor leen de este archivo: el navegador nunca
 *  decide un precio.
 *
 *  Licencias:
 *   - standard → 1 sitio web (propio o de un cliente)
 *   - studio   → sitios ilimitados para clientes de un estudio (hasta 5 personas)
 *   - store    → 1 tienda (temas de ecommerce)
 *  Si un producto no tiene una clave, no ofrece esa licencia.
 * ─────────────────────────────────────────────────────────────
 */
export const prices = {
  "web-para-agencias": { standard: 129000, studio: 299000 },
  "web-para-restaurantes": { standard: 99000, studio: 229000 },
  "web-para-inmobiliarias": { standard: 139000, studio: 319000 },
  "portfolio-profesional": { standard: 69000, studio: 159000 },
  "portfolio-gratis": { standard: 0 },
  "web-para-fotografos": { standard: 89000, studio: 199000 },
  "web-para-barberias": { standard: 89000, studio: 199000 },
  "plataforma-para-gimnasios": { standard: 249000, studio: 590000 },
  "landing-para-cursos": { standard: 89000, studio: 199000 },
  "landing-para-lanzamientos": { standard: 69000, studio: 159000 },
  "web-para-estudios-juridicos": { standard: 109000, studio: 249000 },
  "tienda-de-ropa": { store: 189000 },
  "tienda-de-cosmetica": { store: 189000 },
} as const satisfies Record<string, Partial<Record<"standard" | "studio" | "store", number>>>;

export type PricedSlug = keyof typeof prices;
