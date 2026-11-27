# Plinto — Tienda de plantillas web

Ecommerce internacional de plantillas web premium. Incluye catálogo, fichas de producto, demos funcionales, carrito, checkout listo para pagos internacionales y entrega digital automática.

> **Estado: tienda de vista previa.** El catálogo es de demostración y los pagos **no están conectados**. No se simula ningún pago: el checkout valida el pedido y explica que falta conectar la pasarela (ver [§6](#6-qué-falta-para-aceptar-pagos-reales)).

---

## 1. Stack

| Capa | Elección | Por qué |
|---|---|---|
| Framework | **Next.js 16** (App Router, React 19, TypeScript) | SSG + rutas de API en un solo proyecto, SEO de primera y despliegue trivial |
| Estilos | **Tailwind CSS v4** con tokens de diseño propios | Sistema consistente y CSS mínimo |
| Pagos | **Polar** como *merchant of record*, vía el SDK oficial `@polar-sh/sdk` | Cobra en el mundo, liquida IVA y sales tax y paga a Argentina (ver el plan de negocios) |
| Email | **Resend** por API REST (sin SDK) | Mails de entrega y del formulario de contacto |
| Validación | **zod** | Toda entrada del servidor se valida |
| Tipografías | Geist, Geist Mono e Instrument Serif para la tienda; 12 fuentes OFL para las demos | Servidas localmente, sin depender de Google en tiempo de ejecución |
| Imágenes | Arte SVG original y capturas generadas con Playwright | Sin fotos de stock ni problemas de licencia |

Casi todo se genera como **estático**: 48 páginas prerenderizadas. Solo `/checkout`, `/checkout/success` y las rutas `/api/*` son dinámicas.

## 2. Cómo ejecutarla

Requisitos: Node.js 20.9 o superior y npm.

```bash
cd web
npm install
cp .env.example .env.local     # opcional en desarrollo: sin claves funciona en modo "pagos no conectados"
npm run dev                    # http://localhost:3000
```

Producción local:

```bash
npm run build
npm start                      # http://localhost:3000
```

### Cómo visualizarla

| URL | Qué ver |
|---|---|
| `/` | Home: hero, presentación, destacados, categorías, más populares, beneficios, cómo funciona, testimonios de muestra, FAQ |
| `/templates` | Catálogo con filtros por categoría y plataforma, búsqueda y orden. El estado queda en la URL, así que se puede compartir. |
| `/templates/norte` | Ficha de producto. Hay una por plantilla. |
| `/categories/ecommerce`, `/landing-pages`, `/business`, `/portfolios`, `/professional-services` | Páginas de categoría |
| `/demo/sobremesa` | Demo funcional de cada plantilla (menú, reservas, filtros, etc.). La barra flotante vuelve a la tienda. |
| `/cart`, `/checkout` | Carrito y checkout |
| `/about`, `/contact`, `/faq`, `/license`, `/refund-policy`, `/privacy`, `/terms` | Páginas institucionales y legales |

Atajos: <kbd>⌘K</kbd> o <kbd>Ctrl+K</kbd> abre el buscador, y el carrito se abre desde el ícono de la bolsa.

## 3. Estructura

```
web/
├─ src/
│  ├─ app/
│  │  ├─ (store)/…            # páginas de la tienda (layout con header, footer y carrito)
│  │  ├─ (demo)/demo/[slug]   # demos de las plantillas (sin la interfaz de la tienda)
│  │  ├─ api/checkout         # crea la sesión de pago (precios recalculados en el servidor)
│  │  ├─ api/webhooks/polar   # webhook firmado → entrega automática
│  │  ├─ api/contact          # formulario de contacto
│  │  ├─ sitemap.ts, robots.ts
│  ├─ data/                   # ← CONTENIDO EDITABLE
│  │  ├─ prices.ts            #   lista de precios central (USD)
│  │  ├─ products.ts          #   catálogo
│  │  ├─ categories.ts, licenses.ts, faqs.ts, testimonials.ts, site.ts
│  │  └─ previews.json        #   manifiesto de capturas (generado)
│  ├─ components/
│  │  ├─ demo/                # kit de demos, arte SVG, una demo por plantilla en templates/
│  │  ├─ store/, home/, layout/, ui/
│  └─ lib/                    # carrito, catálogo, pagos, entrega, email, SEO, rate limit
├─ scripts/
│  ├─ capture-previews.mjs    # genera las capturas de cada demo
│  └─ smoke-test.mjs          # test E2E de los flujos principales
└─ public/previews/<slug>/    # capturas (webp)
```

## 4. Cómo agregar un producto

1. **Precio.** En `src/data/prices.ts`, agregá la entrada:
   ```ts
   "mi-plantilla": { standard: 79, studio: 199 },   // o { store: 179 } para un tema de Shopify
   ```
2. **Ficha.** En `src/data/products.ts`, agregá un objeto al array `products` con el mismo `slug`. Tiene que incluir:
   - número, nombre, tagline, resumen y descripción;
   - categorías, plataforma, estado (`available` o `coming-soon`) y etiquetas (`new`, `featured`, `free`);
   - páginas, funcionalidades, compatibilidad, qué incluye, FAQs y changelog;
   - el `swatch`, con los colores de respaldo.
3. **Demo (opcional, pero recomendada).**
   - Creá `src/components/demo/templates/mi-plantilla.tsx`. Tiene que exportar un `theme` (paleta y fuentes) y un `Page` armado con los bloques de `kit.tsx` e `interactive.tsx`.
   - Registrá la demo en `src/components/demo/registry.ts`.
   - Si usa una fuente nueva, importala en `src/app/(demo)/layout.tsx`.
4. **Capturas.** Con la tienda corriendo, ejecutá:
   ```bash
   PREVIEW_BASE_URL=http://localhost:3000 npm run previews -- mi-plantilla
   ```
   El script genera `public/previews/mi-plantilla/*.webp` y actualiza `src/data/previews.json`. Hasta que existan las capturas, la tienda muestra un póster con los colores del producto.
5. **Entrega.** Agregá el remix link o la URL de descarga privada en la variable `DELIVERY_ASSETS` (ver [§7](#7-entrega-digital-automática)). Nunca la pongas en el código.
6. Ejecutá `npm run build`. El producto aparece en el catálogo, en su categoría, en el sitemap y en el buscador.

**Cambiar un precio:** solo se edita `src/data/prices.ts`. La interfaz, el carrito y el servidor leen de ahí. El navegador nunca envía precios: el checkout los recalcula siempre en el servidor.

**Ranking "Most popular":** usa el campo `popularity` de cada producto. Hoy es un valor de demostración y la tienda lo aclara. Después del lanzamiento conviene alimentarlo con las ventas reales.

## 5. Cómo funciona el checkout

1. El carrito guarda solo `slug` y `license` en `localStorage`. Admite una licencia por producto.
2. En `/checkout`, el comprador acepta los Términos y la renuncia al derecho de desistimiento por contenido digital (art. 16(m) de la Directiva 2011/83/UE).
3. `POST /api/checkout`:
   - verifica el origen (CSRF), aplica rate limit y valida con zod;
   - **recalcula los precios desde `prices.ts`**;
   - rechaza productos inexistentes, productos "próximamente" y licencias inválidas.
4. Si Polar está configurado, crea un checkout con un producto genérico "Plinto order" y un **precio ad-hoc igual al total**. Los ítems viajan en la metadata. Polar vende de a un producto por checkout; así se resuelve un carrito real.
5. El comprador paga en la página de Polar, que calcula los impuestos y emite el recibo, y vuelve a `/checkout/success?checkout_id=…`.
6. La página de éxito **consulta a Polar** el estado del checkout. Solo muestra "pago confirmado" si Polar responde `succeeded`. La URL sola no confirma nada.
7. Polar envía el webhook `order.paid` → `/api/webhooks/polar`, que verifica la firma y envía los links de entrega por email.

Sin credenciales, el paso 4 devuelve `503 PAYMENTS_NOT_CONFIGURED` y la interfaz lo explica: **nunca se crea un pedido falso**.

## 6. Qué falta para aceptar pagos reales

### Técnico (unos 30 minutos)

1. **Cuenta en Polar.** Creala y completá la verificación de identidad y de payout. Polar paga a Argentina vía Stripe Connect Express.
2. Probá primero en **sandbox**.
3. **Producto.** En Polar → Products, creá un producto **one-time** llamado "Plinto order". Su precio no importa, porque se reemplaza por el total del carrito. Copiá su ID en `POLAR_ORDER_PRODUCT_ID`.
4. **Token.** En Polar → Settings → Developers, creá un **Organization Access Token** y guardalo en `POLAR_ACCESS_TOKEN`.
5. **Webhook.** En Polar → Webhooks, creá un endpoint:
   - URL: `https://TU-DOMINIO/api/webhooks/polar`
   - evento: `order.paid`
   - secret: guardalo en `POLAR_WEBHOOK_SECRET`.
6. **Email.** En Resend, verificá tu dominio y configurá `RESEND_API_KEY`, `EMAIL_FROM` (p. ej. `Plinto <orders@tu-dominio.com>`) y `CONTACT_INBOX`.
7. **Entrega.** Cargá `DELIVERY_ASSETS` con el remix link y la guía de cada plantilla.
8. Configurá `NEXT_PUBLIC_SITE_URL` con el dominio final, desplegá y hacé una **compra de prueba en sandbox**:
   - el pago tiene que llegar;
   - el webhook tiene que responder 200 (miralo en Polar → Webhooks → Deliveries);
   - el email de entrega tiene que llegar.
9. Cambiá `POLAR_ENVIRONMENT=production` y poné `previewMode: false` en `src/data/site.ts`.

### Negocio y legal (no es código)

Ver `docs/plan-de-negocios.md`, §13 y Anexo C. En resumen:

- Validar con el contador el monotributo, la Factura E al MoR y la cuenta en USD.
- Hacer revisar por un abogado las páginas de Licencia, Términos, Reembolsos y Privacidad. Hoy figuran como **borrador**, con el aviso visible.
- Confirmar el nombre de marca y el dominio. El email `hello@plinto.studio` es un **placeholder**: el dominio todavía no se compró.
- Reemplazar los testimonios de muestra por testimonios reales y con permiso.
- Construir las plantillas reales (Framer y Shopify) y cargar sus links en `DELIVERY_ASSETS`.

## 7. Entrega digital automática

- Los links privados **no viven en el código**. Se cargan en `DELIVERY_ASSETS`, una variable de entorno que solo lee el servidor:
  ```json
  {"norte":{"remixUrl":"https://framer.com/projects/...","guideUrl":"https://.../norte.pdf"},
   "drop":{"downloadUrl":"https://.../signed-url","guideUrl":"https://..."}}
  ```
- En `order.paid`, el webhook arma un email con un bloque por cada producto comprado (botón de acceso y guía) y lo envía con Resend.
- Si falta configuración, responde 503 para que Polar reintente más tarde.
- **Alternativa sin código:** Polar puede entregar por sí mismo con "Benefits" (archivos descargables o texto privado) asociados al producto. Esa opción sirve si vendés productos individuales en lugar de un carrito.

## 8. Formulario de contacto

`POST /api/contact` hace lo siguiente:

- valida con zod;
- aplica rate limit (5 mensajes cada 10 minutos por IP);
- filtra bots con un *honeypot*;
- verifica el origen.

Con Resend configurado, envía el mensaje a `CONTACT_INBOX`. En desarrollo y sin Resend, lo guarda en `.data/contact-messages.jsonl`. En producción y sin Resend, responde 503 y muestra el email de contacto.

## 9. Tests

```bash
# Test E2E: 28 verificaciones de navegación, búsqueda, filtros, carrito, checkout, API, contacto, webhook, demos y móvil
npm run build && POLAR_WEBHOOK_SECRET=whsec_test npm start
BASE_URL=http://localhost:3000 POLAR_WEBHOOK_SECRET=whsec_test npm run test:e2e

npm run typecheck
```

Los dos scripts usan Playwright con Chromium. Si no lo tenés instalado:

```bash
npm i -D playwright && npx playwright install chromium
```

## 10. Despliegue

El destino recomendado es **Vercel**:

1. Importá el repositorio y elegí **Root Directory = `web`**.
2. Cargá las variables de `.env.example`.
3. Hacé el deploy.

Funciona igual en cualquier hosting con Node 20 o superior (`npm run build && npm start`).

## 11. Seguridad incluida

- Cabeceras HTTP: CSP, HSTS, `X-Frame-Options`, `nosniff`, `Referrer-Policy` y `Permissions-Policy`.
- Los precios se calculan solo en el servidor y la entrada se valida con zod.
- Las APIs verifican el origen (protección CSRF) y tienen rate limit.
- La firma del webhook se verifica con el SDK oficial.
- Los secretos están solo en el servidor (módulos marcados con `server-only`).
- El JSON-LD se escapa y el HTML de los emails también.

## 12. Limitaciones conocidas y próximos pasos

- El rate limit y la idempotencia del webhook son **en memoria**, por instancia. Con varias instancias conviene pasarlos a Redis o KV (por ejemplo Upstash). Los dos tienen una interfaz aislada para hacerlo.
- La tienda está **solo en inglés**. El plan prevé la versión en español: falta agregar i18n (`/es`).
- El CSP usa `'unsafe-inline'` para scripts por los scripts de arranque de Next. Para un CSP con *nonce*, ver la guía de Next (vuelve dinámicas todas las páginas).
- Las demos usan arte SVG como imágenes de muestra. Las plantillas reales deben documentar que el comprador reemplaza esas imágenes.
