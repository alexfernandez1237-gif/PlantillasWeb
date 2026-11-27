# Plinto — Tienda de plantillas web

Tienda online de plantillas web profesionales para el **mercado argentino**: catálogo, fichas de producto, demos funcionales, carrito, checkout con **Mercado Pago en pesos**, entrega digital automática y requisitos legales de Argentina.

> **Estado: tienda en vista previa.** El catálogo es de demostración y los pagos **no están habilitados**. Nunca se simula un pago: el checkout valida el pedido y avisa que faltan las credenciales (ver [§6](#6-qué-falta-para-cobrar-de-verdad)).

---

## 1. Stack

| Capa | Elección |
|---|---|
| Framework | **Next.js 16** (App Router, React 19, TypeScript) |
| Estilos | **Tailwind CSS v4** con tokens de diseño propios |
| Pagos | **Mercado Pago Checkout Pro**, con el SDK oficial `mercadopago` (pesos argentinos) |
| Email | **Resend**, para entregas, contacto y arrepentimiento |
| Validación | **zod** en todas las APIs |
| Tipografías | Geist, Geist Mono e Instrument Serif para la tienda; 12 fuentes OFL para las demos. Todas locales. |
| Imágenes | Arte SVG original y capturas de las demos generadas con Playwright. La demo de Web para Restaurantes usa fotos de Unsplash con licencia estándar, registradas en `plantillas/web-para-restaurantes/LICENCIAS-DE-TERCEROS.md`. |

Casi todo se prerenderiza como estático (50 páginas). Las partes dinámicas son:

- `/checkout`
- `/checkout/resultado`
- las rutas `/api/*`

## 2. Cómo ejecutarla

Requisitos: Node.js 20.9 o superior.

```bash
cd web
npm install
npm run dev            # http://localhost:3000
```

En Windows (PowerShell) usá `npm.cmd` en lugar de `npm`. Si el proyecto está dentro de OneDrive y la instalación falla o tarda mucho, movelo a una carpeta fuera de OneDrive.

Versión de producción local:

```bash
npm run build
npm start
```

### Qué podés ver

| Ruta | Contenido |
|---|---|
| `/` | Inicio |
| `/plantillas` | Catálogo con filtros por rubro y plataforma, búsqueda y orden. Los filtros quedan en la URL (`?rubro=negocios&orden=price-asc`). |
| `/plantillas/web-para-inmobiliarias` | Ficha de producto (hay una por plantilla) |
| `/categorias/tiendas-online`, `landing-pages`, `negocios`, `portfolios`, `servicios-profesionales` | Páginas de rubro |
| `/demos/web-para-restaurantes/` | Demo real de **Web para Restaurantes**: el sitio compilado de `plantillas/web-para-restaurantes`, con el aviso "Ver plantilla". |
| `/demo/web-para-agencias` y las demás | Demos maqueta del resto del catálogo |
| `/carrito`, `/checkout`, `/checkout/resultado` | Compra |
| `/nosotros`, `/contacto`, `/preguntas-frecuentes` | Institucionales |
| `/licencia`, `/reembolsos`, `/arrepentimiento`, `/privacidad`, `/terminos` | Legales |

<kbd>Ctrl+K</kbd> abre el buscador.

## 3. Estructura

```
web/src/
├─ app/(store)/…              páginas de la tienda
├─ app/(demo)/demo/[slug]     demos de las plantillas
├─ app/api/checkout           crea el pago en Mercado Pago (precios recalculados en el servidor)
├─ app/api/webhooks/mercadopago   webhook firmado → entrega automática
├─ app/api/contact            formulario de contacto
├─ app/api/arrepentimiento    botón de arrepentimiento (código de identificación)
├─ data/                      ← CONTENIDO EDITABLE
│   ├─ prices.ts              lista de precios en pesos
│   ├─ products.ts            catálogo
│   ├─ site.ts                marca, contacto, datos legales del vendedor
│   └─ categories.ts, licenses.ts, faqs.ts, testimonials.ts, previews.json
├─ components/demo/templates/ una demo por plantilla (<slug>.tsx)
└─ lib/                       carrito, catálogo, pagos, entrega, email, SEO
```

## 4. Cómo agregar una plantilla

1. **Precio.** En `src/data/prices.ts`:
   ```ts
   "web-para-veterinarias": { standard: 89000, studio: 199000 },
   ```
2. **Ficha.** En `src/data/products.ts`, agregá el producto con el mismo `slug`. Incluye nombre ("Web para Veterinarias"), textos, rubro, páginas, funcionalidades, compatibilidad, qué incluye, preguntas frecuentes y changelog.
3. **Demo.** Hay dos opciones:
   - **Maqueta:**
     1. Creá `src/components/demo/templates/web-para-veterinarias.tsx`, que exporte un `theme` y un `Page`.
     2. Registrala en `src/components/demo/registry.ts`.
   - **Plantilla de código** (como `plantillas/web-para-restaurantes`):
     1. Compilá su demo en `public/demos/<slug>/` (`node scripts/build-demo.mjs` dentro de la plantilla).
     2. Poné `demoUrl: "/demos/<slug>/"` en el producto.
     3. Las rutas `/demos/*` ya tienen las reescrituras y los permisos de seguridad necesarios en `next.config.ts`.
4. **Capturas.** Con la tienda corriendo:
   ```bash
   PREVIEW_BASE_URL=http://localhost:3000 npm run previews -- web-para-veterinarias
   ```
5. **Entrega.** Sumá el link privado de entrega en `DELIVERY_ASSETS` (§7).
6. Ejecutá `npm run build`.

**Cambiar precios:** se edita solo `src/data/prices.ts`. Son precios finales en pesos.

Los precios actuales son **una propuesta inicial para validar**. No surgen de un relevamiento del mercado argentino.

## 5. Cómo funciona el checkout

1. El carrito guarda en el navegador solo producto y licencia.
2. En `/checkout`, el comprador acepta los Términos y la Licencia y ve el aviso del derecho de arrepentimiento.
3. `POST /api/checkout`:
   - verifica el origen y aplica rate limit;
   - valida los datos con zod;
   - **recalcula los precios en el servidor**;
   - rechaza productos inexistentes o "próximamente";
   - **no crea el pago si alguna plantilla no tiene la entrega configurada** (responde `503 DELIVERY_NOT_CONFIGURED`): nunca se cobra algo que no se puede entregar.
4. Crea una **preferencia de Mercado Pago**, con un ítem por plantilla y el número de pedido en `external_reference`, y redirige al pago. El comprador puede usar tarjeta, cuotas o dinero en cuenta.
5. Mercado Pago lo devuelve a `/checkout/resultado`. Esa página **consulta el pago a la API** y solo muestra "aprobado" si Mercado Pago lo confirma. Con el pago aprobado, **muestra los botones de descarga en el momento**.
6. Mercado Pago avisa por webhook a `/api/webhooks/mercadopago`. El webhook:
   - verifica la firma `x-signature` con el validador oficial del SDK;
   - vuelve a consultar el pago;
   - si está aprobado, envía los links de entrega por email.
7. **Pedidos gratis** (por ejemplo, el Portfolio Gratis): no pasan por Mercado Pago. Se entregan directo por email.

Sin credenciales, el checkout responde `503 PAYMENTS_NOT_CONFIGURED` y la interfaz lo explica.

## 6. Qué falta para cobrar de verdad

### Técnico

1. **Cuenta de Mercado Pago.** Creá una aplicación en Mercado Pago Developers → Tus integraciones (producto: Checkout Pro).
2. **Probá primero con cuentas de prueba** (comprador y vendedor de prueba).
3. **Credenciales.** Configurá `MERCADOPAGO_ACCESS_TOKEN`: primero el de prueba, después el de producción.
4. **Webhook.** En Tus integraciones → Webhooks:
   - URL: `https://TU-DOMINIO/api/webhooks/mercadopago`
   - evento: **Pagos**
   - copiá la clave secreta en `MERCADOPAGO_WEBHOOK_SECRET`.
5. **Email.** En Resend, verificá tu dominio y configurá `RESEND_API_KEY`, `EMAIL_FROM` y `CONTACT_INBOX`.
6. **Entrega.**
   - Configurá `DOWNLOAD_SIGNING_SECRET` para las plantillas alojadas en la tienda. Web para Restaurantes ya tiene su .zip en `private/entregas/`.
   - Cargá `DELIVERY_ASSETS` para las de Framer.
7. **URL pública.** Configurá `NEXT_PUBLIC_SITE_URL` con el dominio final.
8. **Prueba completa.** Desplegá y hacé una compra de prueba. Verificá que:
   - el pago se aprueba;
   - el webhook responde 200;
   - llega el email.
9. Poné `previewMode: false` en `src/data/site.ts`.

### Legal y fiscal (Argentina)

- Completá en `src/data/site.ts`:
  - **titular o razón social, CUIT y domicilio**: hoy figuran como "a completar" en el footer y en las páginas legales;
  - el link de **Data Fiscal** de ARCA.
- Verificá que el link a la **Ventanilla Única Federal** de Defensa del Consumidor siga vigente (Res. SCI 274/2021). Se configura en `site.legal.consumerComplaintsUrl`.
- Emití **factura C** por cada venta. Hoy es manual; se puede automatizar más adelante con un servicio de facturación electrónica.
- Hacé revisar por un abogado las páginas legales. Hoy tienen un aviso visible de borrador.
- Comprá el dominio. `hola@plinto.com.ar` es un placeholder.
- Reemplazá los testimonios de ejemplo por testimonios reales.
- Construí las plantillas reales y cargá sus links de entrega.

## 7. Entrega digital automática

Cada plantilla se entrega de una de estas dos formas.

### A. Archivos alojados en la tienda (plantillas de código)

Es como se entrega **Web para Restaurantes**.

- El .zip y la guía PDF viven en `private/entregas/<slug>/`. Esa carpeta está fuera de `public/`: no hay URL directa para bajarlos.
- `src/data/deliverables.json` registra la versión y los archivos de cada plantilla.

**Cuándo se generan los links.** Con el pago aprobado:

- en el webhook, que los manda por email;
- en `/checkout/resultado`, que los muestra en pantalla.

**Cómo son los links.**

- Apuntan a `/api/descargas?t=…`.
- Están firmados con HMAC-SHA256 usando `DOWNLOAD_SIGNING_SECRET` y vencen a los `DOWNLOAD_LINK_DAYS` días (30 por defecto).
- Un link adulterado o vencido devuelve 403, con un mensaje para pedir uno nuevo.

**Publicar o actualizar la entrega de una plantilla:**

```bash
cd ../plantillas/web-para-restaurantes
npm run package        # arma el .zip, lo copia a web/private/entregas/ y actualiza deliverables.json
cd ../../web && npm run build
```

Al desplegar, `next.config.ts` (`outputFileTracingIncludes`) incluye esos archivos en la función de descargas.

Activar las descargas:

```bash
DOWNLOAD_SIGNING_SECRET=<clave larga aleatoria>   # node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### B. Links externos (Framer u otro servidor)

Los links privados no están en el código. Viven en la variable `DELIVERY_ASSETS`, que solo lee el servidor:

```json
{"web-para-inmobiliarias":{"remixUrl":"https://framer.com/projects/...","guideUrl":"https://.../guia.pdf"}}
```

Si una plantilla aparece en `DELIVERY_ASSETS`, esa entrega tiene prioridad sobre el archivo alojado.

### Email

Cuando un pago se aprueba, el webhook envía un email con un bloque por plantilla: botones de descarga o acceso, y la guía.

Si falta configuración, responde 503 y Mercado Pago reintenta más tarde.

## 8. Cumplimiento para consumidores (Argentina)

| Requisito | Implementación |
|---|---|
| Botón de arrepentimiento (Res. SCI 424/2020) | Enlace visible en la barra superior de todas las páginas y en el footer. El formulario de `/arrepentimiento` no pide registro y entrega en el momento un **código de identificación**, que también se envía por email. |
| Enlace a Defensa del Consumidor (Res. SCI 274/2021) | En el footer, con el texto exigido. |
| Datos del vendedor y medios de pago | En el footer y en Términos. |
| Protección de datos (Ley 25.326) | Política de privacidad con el texto de la AAIP. |
| Precios finales en pesos | En todo el sitio. |

## 9. Tests

```bash
npm run build
MERCADOPAGO_WEBHOOK_SECRET=test_secret DOWNLOAD_SIGNING_SECRET=test_dl npm start
BASE_URL=http://localhost:3000 MERCADOPAGO_WEBHOOK_SECRET=test_secret DOWNLOAD_SIGNING_SECRET=test_dl npm run test:e2e
```

Son 34 verificaciones:

- navegación, buscador, filtros y orden;
- carrito y precios en pesos;
- checkout y APIs: precios del servidor, 503 sin credenciales, rechazo de datos inválidos y de otros orígenes;
- página de resultado;
- contacto y arrepentimiento;
- firma del webhook de Mercado Pago;
- descargas firmadas: un link válido baja el .zip, y uno adulterado o vencido se rechaza;
- demos (incluida la demo real de NOIR) y versión móvil.

## 10. Despliegue

Lo recomendado es **Vercel**:

1. Importá el repositorio con Root Directory `web`.
2. Cargá las variables de `.env.example`.
3. Desplegá.

También funciona en cualquier hosting con Node 20.

## 11. Limitaciones conocidas

- El rate limit y la idempotencia de las entregas son en memoria, por instancia. Si la tienda corre en más de un servidor, conviene usar Redis o KV.
- Cuando se abre el catálogo con filtros en la URL, primero se muestra el catálogo completo y en una fracción de segundo se aplica el filtro.
- Los temas de tienda (ropa y cosmética) figuran para Shopify y están en "Próximamente". Para vender en Argentina conviene decidir entre Shopify y Tiendanube antes de construirlos.
