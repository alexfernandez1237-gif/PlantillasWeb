# Contexto del proyecto

Este proyecto es un ecommerce internacional de plantillas web premium. La marca provisional es **Plinto**. El negocio se opera desde Argentina y vende sobre todo a clientes de otros países. La fuente de verdad es `docs/plan-de-negocios.md`: leé ahí la sección que corresponda antes de trabajar.

## Cómo trabajar con el usuario

- Escribile en español rioplatense, con voseo.
- **Foco actual (decisión del 27/11/2026): vender solo en Argentina.** La tienda y las plantillas están en español rioplatense y los precios en pesos (ARS). Las plantillas pueden traer una versión en inglés como extra.
- Nombres de producto descriptivos, sin marcas inventadas: "Web para Inmobiliarias", "Web para Restaurantes", etc.
- Separá siempre los datos verificados de las estimaciones. Usá las etiquetas [V], [S], [E] y [R] que se explican al principio del plan.
- No mezcles facturación, beneficio y caja.
- El plan de negocios (`docs/plan-de-negocios.md`) se escribió para el mercado internacional, con USD y Polar. Sus supuestos de precios y de cobro no aplican al foco actual en Argentina.

## Cuando se pida desarrollar una plantilla

1. Leé su ficha en el §6.2 del plan y el checklist "lista para vender" del §6.3. El checklist es obligatorio.
2. Plataforma de cada plantilla:
   - **Plantillas de código** (Next.js, exportación estática): van en `plantillas/<slug>/`, con un único archivo de configuración. La primera es `plantillas/web-para-restaurantes/`: usala como referencia de estructura, documentación y pruebas.
   - **Plataformas con servidor** (Next.js + PostgreSQL): `plantillas/plataforma-para-gimnasios/` es la referencia (multi-gimnasio, roles, Server Actions, PGlite en local). Su demo no se exporta a la tienda: se publica aparte (Vercel + Neon) y su URL va en `NEXT_PUBLIC_DEMO_GIMNASIOS_URL` de `web`. Las capturas se generan con `PREVIEW_URL_<SLUG>=<url> npm run previews -- <slug>` y las imágenes de referencia salen de `marketing/imagenes/referencias.json`.
   - **Plantillas de Framer:** se construyen con el **MCP oficial de Framer**, siempre en una rama o en un proyecto de revisión. La localización se hace con la CLI `@framer/agent`, porque el MCP no la soporta.
   - **Plantillas de Shopify:** son temas Online Store 2.0 con una base de código propia.
3. Mantené separados el proyecto **demo**, que lleva analítica, píxel y banner de compra, y el proyecto **master**, que se entrega al comprador.
   - En las plantillas de código, la demo se compila con `node scripts/build-demo.mjs`: le agrega el aviso de compra y la copia a `web/public/demos/<slug>/`.
   - El master se empaqueta con `npm run package`. Ese comando también **publica la entrega en la tienda**:
     - copia el .zip y la guía a `web/private/entregas/<slug>/`;
     - actualiza `web/src/data/deliverables.json`.
   - Después de un pago aprobado, la tienda entrega links firmados (`/api/descargas`) en pantalla y por email.
   - Cada vez que cambie la plantilla:
     1. Subí la versión en su `package.json` y en el `CHANGELOG`.
     2. En la plantilla, corré `npm run package` y `node scripts/build-demo.mjs` (las plataformas con servidor no tienen build-demo: redesplegá su demo).
     3. En `web`, corré `npm run previews -- <slug>`.
4. Usá solo recursos con licencia que permita redistribuirlos (§13.3 del plan):
   - Nada de Unsplash+.
   - Nada de componentes de terceros pagos.
   - Nada de marcas reales ni de personas reconocibles en las demos.
   - Registrá cada recurso en el inventario de licencias.
5. Cada plantilla se entrega con:
   - Guía de personalización.
   - Guiones para los 5 videos.
   - 12 imágenes.
   - Ficha de venta con la estructura del §10.3.
   - Kit de entrega al cliente.
   - Changelog.

## Tienda online (`web/`)

- Stack: Next.js 16 (App Router) + Tailwind v4 + TypeScript. Ver `web/README.md`.
- **Antes de usar APIs de Next, leé `web/AGENTS.md`**, que apunta a la documentación de la versión instalada. Next 16 tiene cambios incompatibles con versiones anteriores.
- Los precios se editan solo en `web/src/data/prices.ts`. El catálogo está en `web/src/data/products.ts`.
- Para agregar una demo:
  - **Demo maqueta:**
    1. Creá `web/src/components/demo/templates/<slug>.tsx`.
    2. Registrala en `registry.ts`.
  - **Demo de una plantilla de código:**
    1. Compilala en `web/public/demos/<slug>/`.
    2. Poné `demoUrl` en `products.ts`.
  - En los dos casos, después corré `npm run previews -- <slug>` para generar las capturas.
- No simules pagos ni confirmaciones de compra. El checkout usa Mercado Pago mediante `web/src/lib/payments/`.
- Las rutas están en español: `/plantillas`, `/categorias`, `/carrito`, `/arrepentimiento`, etc.
- Antes de commitear, corré `npm run build` y `npm run test:e2e` (con el servidor levantado).

## Decisiones vigentes

- Mercado: Argentina. Moneda: ARS, con precios finales.
- Cobro con **Mercado Pago Checkout Pro** (`web/src/lib/payments/mercadopago.ts`). Polar quedó descartado mientras el foco sea local.
- Obligaciones legales cubiertas en la tienda:
  - botón de arrepentimiento (Res. SCI 424/2020);
  - enlace a Defensa del Consumidor (Res. SCI 274/2021);
  - privacidad según la Ley 25.326.
- La tienda propia es un desarrollo propio en `web/` (Next.js).
- Plataforma de las plantillas que se venden:
  - **Web para Restaurantes:** plantilla de código (Next.js), a pedido del usuario el 27/11/2026. Se entrega como un .zip.
  - **Plataforma para Gimnasios:** plataforma de código (Next.js + PostgreSQL), a pedido del usuario el 28/11/2026. Reemplaza a la maqueta "Web para Gimnasios" de Framer. Se entrega como un .zip. Precio provisorio [E]: $ 249.000 Estándar / $ 590.000 Estudio.
  - **Las demás:** siguen planificadas en Framer hasta que se decida otra cosa.
- Las tiendas de ecommerce (ropa y cosmética) están en "Próximamente". Antes de construirlas hay que decidir entre Shopify y Tiendanube.
