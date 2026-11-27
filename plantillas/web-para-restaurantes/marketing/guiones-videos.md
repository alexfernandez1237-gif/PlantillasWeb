# Guiones de los 5 videos — Web para Restaurantes

Formatos según el §10.3 del plan. Todos se graban sobre la demo publicada: NOIR Restaurant, ficticio.

**Pautas generales**

- Música sin copyright, por ejemplo de la biblioteca de audio de YouTube; registrarla en el inventario de licencias.
- Ritmo lento y elegante.
- Cursor visible y movimientos suaves.
- Sin voz en off en los videos cortos. Textos en pantalla con Bodoni o Jost.

---

## 1. Recorrido completo, escritorio (30–45 s · 16:9)

| Tiempo | Imagen | Texto en pantalla |
|---|---|---|
| 0–4 s | Hero: la palabra NOIR se asienta y la foto hace un zoom lento | "Web para Restaurantes" |
| 4–9 s | Scroll suave a la introducción y los números | "Diseño editorial y cinematográfico" |
| 9–18 s | En la carta: clic en Principales, hover sobre platos (cambia la foto), clic en "Maridaje sugerido" y salto al Malbec | "Una carta que vende la experiencia" |
| 18–23 s | Clic en "+" de dos platos, se abre "Tu selección" con el total | "Tus clientes planifican su noche" |
| 23–30 s | Reservas: elegir sábado, desplegar horarios (solo turnos reales), enviar, ver "Pendiente de confirmación" | "Solo horarios reales" |
| 30–36 s | Galería: abrir lightbox y pasar dos fotos | — |
| 36–42 s | Ubicación: "Abierto ahora" y cargar el mapa | "Lista para publicar en un día" |
| 42–45 s | Logo y precio | "Plinto · desde $ 99.000" |

## 2. Recorrido mobile (15–20 s · 9:16)

| Tiempo | Imagen | Texto |
|---|---|---|
| 0–3 s | Hero vertical con la foto del salón | "Tu restaurante, en el bolsillo de tus clientes" |
| 3–7 s | Abrir el menú hamburguesa, tocar "Menú" | — |
| 7–11 s | Deslizar categorías, activar "Sin TACC" | "Filtra por dieta" |
| 11–15 s | Aparece la barra fija; tocar "Reservar mesa" y elegir horario | "Reservar a un toque" |
| 15–18 s | Carta QR (`/menu/`) | "Y la carta de tus mesas" |

## 3. "Rebrand en 60 segundos" (45–60 s · 16:9 y 9:16)

Pantalla dividida: VS Code con `restaurant.config.ts` a la izquierda y el navegador con `npm run dev` a la derecha.

| Tiempo | Acción |
|---|---|
| 0–8 s | Cambiar `name: "NOIR"` → `"SALVIA"` y `descriptor` → `"Cocina de huerta"` |
| 8–18 s | Cambiar `accent` de `#B99A64` a `#8FA67A` y `ink` a `#16201B`: todo el sitio cambia de color |
| 18–30 s | Cambiar un plato y su precio; mostrar que se actualizan la carta, `/menu/` y "Tu selección" |
| 30–42 s | Copiar una foto nueva a `/photos/hero.jpg` y recargar |
| 42–55 s | Cambiar la fuente en `src/app/fonts.ts` (opcional en la versión de 45 s) |
| 55–60 s | Texto: "Un archivo. Tu marca." |

## 4. "El cliente edita la carta" (30 s · 16:9 y 9:16)

| Tiempo | Acción | Texto |
|---|---|---|
| 0–5 s | Abrir `restaurant.config.ts` y buscar "ojo-de-bife" | "¿Cambió un precio?" |
| 5–12 s | Cambiar `price: 48000` por `52000` y guardar | — |
| 12–20 s | Mostrar el nuevo precio en la web, en `/menu/` y en "Tu selección" | "Se actualiza en todos lados" |
| 20–27 s | Agregar `"2026-12-08"` a `closedDates`; en reservas, ese día aparece cerrado | "Feriados en una línea" |
| 27–30 s | Imprimir las tarjetas QR | "Sin reimprimir cartas" |

## 5. Tutorial completo de personalización (8–15 min · 16:9 · YouTube)

Con voz en off y capítulos:

1. **00:00 Presentación.** Qué incluye y la demo NOIR.
2. **01:00 Instalación.** Node.js, `npm install`, `npm run dev`. En Windows, `npm.cmd`.
3. **02:30 Marca y colores.** `brand` y `theme`. Logo de texto o logo en imagen.
4. **04:00 Fotos.** Carpeta `/photos`, nombres, `focus` y textos alternativos.
5. **05:30 Contacto, mapa y horarios.** Turnos que pasan la medianoche y feriados.
6. **07:00 Carta.** Categorías, dietas, maridajes y menú degustación.
7. **08:30 Reservas.** WhatsApp, email y webhook con Formspree y Google Sheets, en vivo.
8. **10:30 Idiomas.** Solo español, o cambiar el idioma principal.
9. **11:30 Publicar.** `demo: false`, `npm run build`, Netlify Drop y Vercel. Dominio y Search Console.
10. **13:30 Entrega al cliente.** Kit, tarjetas QR y checklist.
