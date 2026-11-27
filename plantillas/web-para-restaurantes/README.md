# Web para Restaurantes — plantilla premium

Plantilla web para restaurantes contemporáneos. Diseño editorial y cinematográfico, en español e inglés, lista para publicar en cualquier hosting.

La demo usa un restaurante ficticio: **NOIR Restaurant**. Todo el contenido (marca, carta, reseñas, dirección, teléfono) es de demostración y se reemplaza desde un solo archivo: `restaurant.config.ts`.

---

## Qué incluye

**Secciones**

- Navegación fija con la sección activa resaltada y menú a pantalla completa en el celular.
- Hero cinematográfico, con foto distinta para escritorio y celular.
- Introducción.
- Carta interactiva.
- Chef y filosofía.
- Galería con lightbox.
- Eventos privados.
- Reservas.
- Reseñas.
- Ubicación y contacto.
- Footer.

**Páginas**

| Página | Ruta |
|---|---|
| Inicio | `/` |
| Carta digital para el QR de las mesas, también imprimible | `/menu/` |
| Política de privacidad | `/privacy/` |
| Hoja de tarjetas QR para imprimir | `/qr/` |
| 404 con la marca del restaurante | `404.html` |
| Versión en inglés | `/en/…` |

**Lo que la diferencia de otras webs de restaurante**

| Función | Qué hace |
|---|---|
| **Abierto ahora** | Calcula en vivo si el restaurante está abierto, con la zona horaria del local. Muestra "cierra 00:30" o "abre hoy 20:00". |
| **Reservas con horarios reales** | Al elegir el día, muestra solo los turnos en los que el restaurante está abierto. Respeta días cerrados, feriados, anticipación mínima y último horario de reserva. |
| **Tu selección** | La persona marca platos de la carta y ve un total estimado. Puede compartir la selección por un enlace o sumarla a la reserva. |
| **Maridajes** | Cada principal sugiere un vino de la carta. Un toque lleva a ese vino. |
| **Carta QR + tarjetas imprimibles** | La misma carta sirve para la web, el QR de las mesas y la versión impresa. La hoja de tarjetas QR se genera sola con la URL del sitio. |
| **Mapa con carga diferida** | Google Maps se carga solo si la persona lo pide. La página es más rápida y no se comparten datos con Google sin consentimiento. |
| **Barra de reserva en celular** | Botones fijos de Reservar, WhatsApp y Llamar, que aparecen después del hero. |
| **Menú degustación** | Bloque destacado con precio y maridaje, y un botón que completa la reserva. |

**Técnico**

- Next.js 16 con exportación estática, Tailwind CSS 4 y TypeScript.
- Imágenes WebP responsive generadas automáticamente.
- Tipografías servidas desde el propio sitio, con precarga.
- Datos estructurados `schema.org/Restaurant`, con horarios y carta.
- Sitemap, hreflang, Open Graph e imagen para compartir generada automáticamente.
- Accesible: navegación por teclado, foco visible, contraste AA y respeto por "reducir movimiento".
- Lighthouse, medido localmente sobre la demo:

  | | Rendimiento | Accesibilidad | Buenas prácticas |
  |---|---:|---:|---:|
  | Escritorio | 97 | 100 | 100 |
  | Celular, con simulación de 4G lenta | 74 | 100 | 100 |

  El SEO de la demo da 69 porque tiene `noindex` a propósito. Con `demo: false`, la página se puede indexar.

---

## Requisitos

- **Node.js 20.9 o superior** ([nodejs.org](https://nodejs.org)).
- Un editor de texto. Se recomienda VS Code.

## Instalación y uso

```bash
npm install
npm run dev        # http://localhost:3000, con recarga en vivo
```

En Windows (PowerShell), si `npm` da error de permisos, usá `npm.cmd install` y `npm.cmd run dev`.

Las fotos de `/photos` se optimizan solas antes de `dev` y de `build`.

## Publicar

```bash
npm run build      # genera la carpeta /out con el sitio completo
npm start          # opcional: ver /out en http://localhost:4300
```

Subí la carpeta **`/out`** a cualquier hosting estático:

| Hosting | Cómo |
|---|---|
| **Vercel** | Importá el repositorio. Framework: Next.js. No hace falta configurar nada más. |
| **Netlify** | Build command `npm run build`, publish directory `out`. También podés arrastrar la carpeta `out` a [app.netlify.com/drop](https://app.netlify.com/drop). |
| **Cloudflare Pages** | Build command `npm run build`, output `out`. |
| **Hosting con cPanel o FTP** | Subí el contenido de `out` a `public_html`. |

**Si el sitio va en una subcarpeta** (ej. `midominio.com/restaurante`), compilá así:

```bash
NEXT_PUBLIC_BASE_PATH=/restaurante npm run build
```

## Personalizar en 3 pasos

1. **Marca y datos.** Abrí `restaurant.config.ts` y cambiá:
   - nombre, colores, contacto, WhatsApp y horarios;
   - textos y carta;
   - `site.url` con tu dominio.
2. **Fotos.** Reemplazá los archivos de `/photos`. Si mantenés los mismos nombres, no hace falta tocar nada más.
3. **Publicación.** Poné `demo: false` y ejecutá `npm run build`.

La guía completa está en [`docs/PERSONALIZACION.md`](docs/PERSONALIZACION.md) y también en PDF. Incluye:

- reservas por WhatsApp, email o formulario;
- sistemas externos como TheFork u OpenTable;
- mapa;
- tipografías;
- idiomas;
- secciones opcionales.

## Reservas: cómo llegan

El formulario **nunca confirma una reserva por su cuenta**. Envía una *solicitud* y la confirmación la da el restaurante.

En `reservations.method` elegís cómo llega la solicitud:

| Método | Cómo funciona | Requiere |
|---|---|---|
| `"whatsapp"` (predeterminado) | Abre WhatsApp con la solicitud completa, lista para enviar a tu número. | Nada |
| `"email"` | Abre el correo de la persona con la solicitud dirigida a tu casilla. | Nada |
| `"webhook"` | Envía los datos por POST a Formspree, Make, Zapier, Google Apps Script o tu propio backend. | Una URL. Hay ejemplos en la guía. |

También podés sumar un botón a tu sistema de reservas con `reservations.externalUrl`.

## Estructura

```
restaurant.config.ts      ← TODO el contenido y la configuración
photos/                   ← fotos originales (JPG/PNG); se optimizan solas
src/app/fonts.ts          ← tipografías
src/i18n/ui.ts            ← textos de la interfaz (botones, formularios) en ES/EN
src/content/privacy.ts    ← política de privacidad base
src/components/           ← componentes (secciones en components/sections/)
src/lib/                  ← horarios, enlaces, SEO, imágenes
scripts/                  ← optimización de imágenes, servidor local, pruebas
docs/                     ← guía de personalización y kit para el cliente
```

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Desarrollo con recarga en vivo |
| `npm run build` | Sitio final en `/out` |
| `npm start` | Sirve `/out` en http://localhost:4300 |
| `npm run images` | Optimiza las fotos de `/photos`. Agregá `-- --all` para regenerarlas todas. |
| `npm run typecheck` | Revisa tipos de TypeScript |
| `npm run test:e2e` | 38 pruebas automáticas de punta a punta. Requiere Playwright. |

## Licencias

- Código y diseño: según la licencia que compraste (ver `LICENCIA.md`).
- Recursos de terceros: inventario completo en [`LICENCIAS-DE-TERCEROS.md`](LICENCIAS-DE-TERCEROS.md).
  - Las fotos de la demo son de Unsplash (licencia Unsplash) y están para que veas la plantilla funcionando. **Reemplazalas por fotos propias del restaurante.**

## Changelog

Ver [`CHANGELOG.md`](CHANGELOG.md).

---

## Quick start (English)

1. Run `npm install`, then `npm run dev` (http://localhost:3000).
2. Edit **`restaurant.config.ts`**: brand, colors, contact, WhatsApp, opening hours, menu, prices and every text. Texts can be plain strings or `{ es, en }` objects.
3. Replace the photos in `/photos`, keeping the same file names.
4. Set `demo: false`, then run `npm run build` and upload the **`/out`** folder to any static host (Vercel, Netlify, Cloudflare Pages, cPanel…).

Reservations never confirm a booking automatically. They send a *request* by WhatsApp, email or webhook (`reservations.method`). See `docs/PERSONALIZACION.md` for details.
