# Contexto del proyecto

Este proyecto es un ecommerce internacional de plantillas web premium. La marca provisional es **Plinto**. El negocio se opera desde Argentina y vende sobre todo a clientes de otros países. La fuente de verdad es `docs/plan-de-negocios.md`: leé ahí la sección que corresponda antes de trabajar.

## Cómo trabajar con el usuario

- Escribile en español rioplatense, con voseo.
- Las plantillas y la tienda se escriben en inglés como idioma principal, con una versión en español nativo. El español no tiene que ser una traducción automática.
- Separá siempre los datos verificados de las estimaciones. Usá las etiquetas [V], [S], [E] y [R] que se explican al principio del plan.
- No mezcles facturación, beneficio y caja.

## Cuando se pida desarrollar una plantilla

1. Leé su ficha en el §6.2 del plan y el checklist "lista para vender" del §6.3. El checklist es obligatorio.
2. Las plantillas de Framer se construyen con el **MCP oficial de Framer**, siempre en una rama o en un proyecto de revisión. La localización se hace con la CLI `@framer/agent`, porque el MCP no la soporta. Las plantillas de Shopify son temas Online Store 2.0 con una base de código propia.
3. Mantené separados el proyecto **demo**, que lleva analítica, píxel y banner de compra, y el proyecto **master**, que es el que se remixa y se entrega al comprador.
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
  1. Creá `web/src/components/demo/templates/<slug>.tsx`.
  2. Registrala en `registry.ts`.
  3. Corré `npm run previews -- <slug>` para generar las capturas.
- No simules pagos ni confirmaciones de compra. El checkout usa Polar mediante `web/src/lib/payments/`.
- Antes de commitear, corré `npm run build` y `npm run test:e2e` (con el servidor levantado).

## Decisiones vigentes

- Cobro con **Polar** como merchant of record. Paddle y Gumroad quedan como respaldo. **Lemon Squeezy no**: cierra el 31/03/2027.
- La tienda propia es un desarrollo propio en `web/` (Next.js), que reemplaza a la opción "tienda en Framer" del plan. Las plantillas que se venden se construyen en Framer, y en Shopify para la fase 3.
- Los temas de Shopify dependen de llegar a USD 1.500 de facturación por mes en el mes 8.
