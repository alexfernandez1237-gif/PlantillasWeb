# Guía de personalización — Web para Restaurantes

Esta guía explica cómo convertir la demo (NOIR Restaurant) en la web de un restaurante real.

Casi todo se hace en **un solo archivo: `restaurant.config.ts`**. No hace falta tocar componentes ni estilos.

---

## 0. Antes de empezar

1. Instalá [Node.js](https://nodejs.org) 20.9 o superior.
2. Abrí la carpeta del proyecto en tu editor. Se recomienda VS Code.
3. En la terminal:
   ```bash
   npm install
   npm run dev
   ```
4. Abrí http://localhost:3000. Cada vez que guardes un cambio, la página se actualiza sola.

> **Textos en dos idiomas.** Cualquier texto se puede escribir de dos formas:
> - un texto simple, igual en todos los idiomas: `title: "Bienvenidos"`;
> - un texto por idioma: `title: { es: "Bienvenidos", en: "Welcome" }`.

---

## 1. Marca

```ts
brand: {
  name: "NOIR",                 // nombre principal (logo de texto, hero, títulos)
  descriptor: "Restaurant",     // segunda línea del logo (opcional)
  logoImage: { src: "/brand/logo.svg", width: 120, height: 40 }, // opcional
  since: "2019",
  tagline: { es: "…", en: "…" },
},
```

- **Logo de texto** (predeterminado): se arma con `name` y `descriptor`. No necesita archivos.
- **Logo en imagen:**
  1. Guardá el archivo en `public/brand/logo.svg`. SVG o PNG con fondo transparente, claro sobre oscuro.
  2. Descomentá `logoImage`.
- El **favicon** y la **imagen para compartir en redes** (`og.png`) se generan solos con el nombre y los colores.

## 2. Colores y tipografías

```ts
theme: {
  colors: {
    ink: "#141414",       // fondo oscuro principal
    paper: "#F5F1EA",     // fondo claro y texto sobre oscuro
    graphite: "#252525",  // superficies oscuras secundarias
    accent: "#B99A64",    // detalles: precios, líneas, botón principal
  },
  fonts: { display: "var(--font-display), …", body: "var(--font-body), …" },
  radius: "0px",          // "0px" editorial · "6px" suave · "999px" botones redondos
},
```

**Consejo de contraste.** `accent` se usa sobre fondos oscuros. Elegí un tono medio o claro: dorado, terracota claro, verde salvia. Sobre fondos claros, la plantilla lo oscurece sola.

**Cambiar las tipografías** (archivo `src/app/fonts.ts`):

1. Instalá la fuente desde [Fontsource](https://fontsource.org). Son fuentes con licencia OFL, aptas para uso comercial. Ejemplo:
   ```bash
   npm i @fontsource-variable/cormorant-garamond
   ```
2. En `src/app/fonts.ts`, cambiá las rutas `path` por los archivos `…-latin-…-normal.woff2` del paquete. Están en `node_modules/@fontsource-variable/<fuente>/files/`.
3. Si cambiás la tipografía de serif a sans o al revés, ajustá `adjustFontFallback`: `"Times New Roman"` para serif, `"Arial"` para sans.

Combinaciones que funcionan:

| Estilo | Títulos | Texto |
|---|---|---|
| Clásica de lujo (demo) | Bodoni Moda | Jost |
| Bistró cálido | Fraunces | Manrope |
| Japonés / minimal | Cormorant Garamond | Inter |
| Moderna | Instrument Serif | Instrument Sans |

## 3. Fotos

Las fotos originales van en **`/photos`** (JPG o PNG) y se optimizan solas: varios tamaños en WebP en `public/images`.

| Archivo | Dónde se usa | Formato ideal |
|---|---|---|
| `hero.jpg` | Hero en computadoras y portada para redes | Horizontal, 2400 px de ancho |
| `salon.jpg` | Hero en celulares | Vertical, 1600×2400 |
| `intro.jpg` | Introducción | Horizontal |
| `chef.jpg` | Sección del chef | Vertical u horizontal |
| `ingredients.jpg`, `preparation.jpg` | Filosofía | Verticales |
| `dish-*.jpg`, `dessert-*.jpg`, `drink-*.jpg` | Carta y galería | Cualquiera |
| `interior-*.jpg`, `events.jpg` | Galería y eventos | Horizontales |

Para reemplazar fotos:

- **Con el mismo nombre de archivo:** no hay que tocar nada más.
- **Con otro nombre:** usalo sin extensión en el config, por ejemplo `photo: "mi-plato"` para `photos/mi-plato.jpg`. Usá minúsculas, números y guiones.

**Encuadre.** `focus: "50% 30%"` mueve el punto de interés del recorte (horizontal y vertical).

**Textos alternativos.** Cada foto tiene `alt` en ES/EN. Describí lo que se ve: ayuda a la accesibilidad y al SEO.

## 4. Contacto y ubicación

```ts
contact: {
  address: { street: "…", locality: "Palermo", city: "Buenos Aires", region: "CABA", postalCode: "…", country: "AR" },
  mapQuery: "NOIR Restaurant, Palermo, Buenos Aires",  // lo que buscarías en Google Maps
  mapEmbedUrl: "",                                      // opcional (ver abajo)
  phone: { display: "+54 11 1234-5678", e164: "+541112345678" },
  whatsapp: "5491112345678",   // formato internacional, solo números (Argentina: 549 + área + número)
  email: "reservas@turestaurante.com",
  instagram: { handle: "@turestaurante", url: "https://www.instagram.com/turestaurante/" },
  socials: [{ label: "TikTok", url: "https://…" }],     // opcional
},
```

**Mapa.**

- Por defecto se arma con `mapQuery`.
- Para un mapa exacto:
  1. En Google Maps, buscá tu local.
  2. Tocá **Compartir → Insertar un mapa** y copiá solo la URL del atributo `src="…"`.
  3. Pegala en `mapEmbedUrl`.
- El mapa se carga recién cuando la persona toca "Ver mapa interactivo".
- El botón **Cómo llegar** abre Google Maps con la ruta.

## 5. Horarios

```ts
hours: {
  timezone: "America/Argentina/Buenos_Aires",   // zona horaria del local
  weekly: {
    mon: [],                                     // [] = cerrado
    tue: [{ open: "20:00", close: "00:30", label: { es: "Cena", en: "Dinner" } }],
    fri: [
      { open: "12:30", close: "15:30", label: { es: "Almuerzo", en: "Lunch" } },
      { open: "20:00", close: "01:30", label: { es: "Cena", en: "Dinner" } },
    ],
    // …
  },
  closedDates: ["2026-12-25", "2027-01-01"],     // feriados y vacaciones
  clock: { es: "24h", en: "12h" },
  note: { es: "Lunes cerrado…", en: "…" },
},
```

- Si un turno termina **después de medianoche**, escribí la hora de cierre tal cual (`"01:30"`). La plantilla lo entiende.
- Con estos datos se calculan solos:
  - el estado **"Abierto ahora / Cerrado · abre hoy 20:00"**;
  - la **tabla de horarios**;
  - los **turnos del formulario de reservas**;
  - los **datos estructurados de Google**.

## 6. Reservas

```ts
reservations: {
  method: "whatsapp",      // "whatsapp" | "email" | "webhook"
  webhookUrl: "",
  externalUrl: "",         // botón opcional a TheFork / OpenTable / Resy / Google, etc.
  externalLabel: { es: "Reservar en línea", en: "Book online" },
  minGuests: 1, maxGuests: 8,
  slotMinutes: 30,         // cada cuánto se ofrece un horario
  lastSeatingMinutes: 90,  // último horario = cierre − 90 min
  leadMinutes: 120,        // anticipación mínima para reservar en el día
  maxDaysAhead: 60,
  note: { … }, largeGroupNote: { … },
},
```

> El formulario **no confirma reservas**. Valida los datos, arma la solicitud y la envía. La persona ve "Pendiente de confirmación" y el restaurante confirma por el mismo medio.

### WhatsApp (predeterminado, sin configuración)

Al enviar, se abre WhatsApp con un mensaje como este:

```
Solicitud de reserva — NOIR
Nombre y apellido: Ana Pérez
Fecha: sábado, 6 de diciembre
Horario: 21:30
Personas: 4 personas
…
Platos que me interesan:
- Ojo de bife madurado 45 días ($ 48.000)
```

Solo necesitás `contact.whatsapp`.

### Email

Con `method: "email"`, se abre el cliente de correo de la persona con la solicitud dirigida a `contact.email`.

### Webhook: guardar las solicitudes automáticamente

Con `method: "webhook"`, los datos se envían por POST como formulario. Los campos son:

- `name`, `email`, `phone`
- `date`, `time`, `guests`
- `notes`, `dishes`
- `locale`, `message`

**Opción A — Formspree** (lo más fácil; tiene plan gratis):

1. Creá un formulario en [formspree.io](https://formspree.io).
2. Copiá la URL (`https://formspree.io/f/xxxxxx`) en `webhookUrl`.
3. Las solicitudes te llegan por email y quedan guardadas en el panel.

**Opción B — Google Sheets con Apps Script** (gratis; cada reserva es una fila):

1. Creá una planilla.
2. Abrí **Extensiones → Apps Script** y pegá:
   ```js
   function doPost(e) {
     const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
     const p = e.parameter;
     sheet.appendRow([new Date(), p.name, p.email, p.phone, p.date, p.time, p.guests, p.notes, p.dishes]);
     return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
   }
   ```
3. Elegí **Implementar → Nueva implementación → Aplicación web**, con acceso **Cualquier persona**.
4. Copiá la URL `https://script.google.com/macros/s/…/exec` en `webhookUrl`.

**Opción C — Make o Zapier.** Creá un escenario o zap que empiece con "Webhook". Desde ahí podés mandar la solicitud a Gmail, Slack, Notion o Google Calendar.

**Opción D — Tu backend.** Cualquier endpoint que acepte `POST` con `application/x-www-form-urlencoded` y responda 2xx.

### Sistemas de reservas externos

Si usás TheFork, OpenTable, Resy, Reservas con Google u otro, poné su link en `externalUrl`. Aparece un botón "Reservar en línea" debajo del formulario.

Si querés que **solo** se reserve por ese sistema, también podés cambiar los botones "Reservar" del sitio por ese link. Los botones están en:

- `src/components/sections/hero.tsx`
- `src/components/site-header.tsx`

## 7. Carta, precios y menú degustación

```ts
menu: {
  categories: [{ id: "entradas", label: { es: "Entradas", en: "Starters" }, cover: "dish-tartare" }, …],
  diets: [{ id: "veg", label: { es: "Vegetariano", en: "Vegetarian" }, short: "V" }, …],
  items: [
    {
      id: "ojo-de-bife",            // único, sin espacios
      category: "principales",      // id de la categoría
      name: { es: "…", en: "…" },
      description: { es: "…", en: "…" },
      price: 48000,                 // número, sin puntos (null = "Consultar")
      priceNote: { es: "copa", en: "glass" },  // opcional
      photo: "hero",                // opcional
      tags: ["gf", "signature"],    // dietas + "signature" (plato de autor)
      pairing: "malbec",            // opcional: id de una bebida
    },
  ],
  tasting: { title: …, description: …, price: 95000, pairingPrice: 45000, note: … },  // opcional
  footnote: { … },
},
currency: { code: "ARS", formatLocale: { es: "es-AR", en: "en-US" } },
```

- **Cambiar un precio:** editá `price` y guardá. Se actualiza en la web, en la carta QR, en la versión imprimible y en los datos de Google.
- **Agregar un plato:** copiá un bloque de `items`, cambiá su `id` y sus textos.
- **Moneda:** usá el código ISO en `currency.code` (`USD`, `EUR`, `MXN`…). El formato de los números se adapta a cada idioma.
- **Sin degustación:** borrá el bloque `tasting`.
- **Carta QR:**
  - La carta digital está en `/menu/` (en inglés, `/en/menu/`).
  - Abrí `/qr/` y tocá **Imprimir tarjetas**: son 6 tarjetas por hoja A4, con el QR que apunta a tu dominio (`site.url`).
  - Para la versión impresa de la carta, usá el botón **Imprimir carta** en `/menu/`.

## 8. Textos de las secciones

Cada sección tiene su bloque en el config. Podés cambiar el texto de títulos, párrafos, botones y etiquetas:

- `hero`
- `intro`
- `chef`
- `gallery`
- `events`
- `reservationSection`
- `testimonials`
- `location`
- `footer`

**Menú de navegación.** Se edita en `nav`. Los `id` tienen que coincidir con las secciones:

| id | Sección |
|---|---|
| `inicio` | Inicio |
| `nosotros` | Introducción |
| `carta` | Carta |
| `chef` | Chef |
| `galeria` | Galería |
| `eventos` | Eventos privados |
| `reservas` | Reservas |
| `resenas` | Reseñas |
| `contacto` | Contacto |

**Reseñas.** Reemplazá las de ejemplo por reseñas reales y poné `testimonials.samples: false` para quitar la etiqueta "Reseñas de ejemplo". **No publiques reseñas inventadas.**

**Textos de la interfaz.** Son los botones, los mensajes del formulario y los errores. Están en `src/i18n/ui.ts` y normalmente no hace falta tocarlos.

## 9. Secciones opcionales

- **Eventos privados:** borrá el bloque `events` del config.
- **Reseñas:** dejá `testimonials.items: []`.
- **Otras secciones:** comentá su línea en `src/components/home-page.tsx`.

## 10. Idiomas

```ts
site: { url: "https://www.turestaurante.com", defaultLocale: "es", locales: ["es", "en"] },
```

| Configuración | Resultado |
|---|---|
| `locales: ["es"]` | Solo español. El selector de idioma desaparece. |
| `defaultLocale: "en"` | Inglés en `/` y español en `/es/`. |

**Para sumar otro idioma** (por ejemplo, portugués):

1. Agregá `"pt"` a `SUPPORTED_LOCALES` en `src/lib/types.ts`.
2. Agregá su diccionario en `src/i18n/ui.ts`.
3. Agregá su formato en `currency.formatLocale`.
4. Escribí los textos `{ es, en, pt }` que quieras traducir. Los que no traduzcas se muestran en el idioma principal.

## 11. SEO y publicación

1. `site.url`: tu dominio final, sin barra al final.
2. `seo.title` y `seo.description` por idioma.
3. `seo.cuisine` y `seo.priceRange`.
4. **`demo: false`.** Este paso:
   - quita el `noindex`;
   - permite que Google indexe el sitio;
   - activa los enlaces reales de WhatsApp, teléfono y email;
   - hace que el formulario envíe las solicitudes;
   - quita la nota "restaurante ficticio".
5. `privacy.controller` y `privacy.lastUpdated`. Revisá también `src/content/privacy.ts` con un profesional.
6. `npm run build` y subí la carpeta `out`.

**Después de publicar:**

- Cargá el sitemap (`https://tudominio/sitemap.xml`) en Google Search Console.
- Verificá los datos estructurados con la [Prueba de resultados enriquecidos](https://search.google.com/test/rich-results).
- Actualizá el link de la web en tu ficha de Google Business Profile.

## 12. Lista de control antes de publicar

- [ ] `demo: false`
- [ ] `site.url` con el dominio real
- [ ] Nombre, logo, colores
- [ ] Dirección, `mapQuery` o `mapEmbedUrl`, teléfono, WhatsApp, email, Instagram
- [ ] Horarios y feriados (`closedDates`)
- [ ] Carta y precios reales
- [ ] Fotos propias en `/photos` (las de la demo son de stock)
- [ ] Reseñas reales o sección oculta
- [ ] Método de reservas probado: enviá una solicitud de prueba
- [ ] Política de privacidad revisada
- [ ] `npm run build` sin errores
- [ ] Probar el sitio en un celular real

## Problemas frecuentes

| Problema | Solución |
|---|---|
| `npm` no se reconoce | Instalá Node.js y abrí una terminal nueva. |
| Error de permisos en PowerShell | Usá `npm.cmd` en lugar de `npm`. |
| Una foto no aparece | Revisá que el nombre en el config coincida con el archivo de `/photos`, sin extensión y en minúsculas. Corré `npm run images`. |
| El formulario no envía (webhook) | Revisá `webhookUrl` y que el servicio acepte POST desde cualquier origen. Probá primero con Formspree. |
| El sitio en una subcarpeta no carga estilos | Compilá con `NEXT_PUBLIC_BASE_PATH=/subcarpeta npm run build`. |
| Los horarios de reserva no coinciden | Revisá `hours.timezone` y que los turnos de `weekly` estén en hora local del restaurante. |
