# Changelog

## 1.0.0 — 2026-11-27

Lanzamiento.

**Secciones**

- Hero cinematográfico con foto distinta para escritorio y celular.
- Introducción, carta, chef y filosofía, galería con lightbox, eventos privados, reservas, reseñas, ubicación y contacto, footer.

**Carta**

- Carta interactiva con categorías, filtro por dieta, vista previa de fotos, platos de autor y maridajes enlazados.
- "Tu selección": platos guardados, total estimado, enlace para compartir y opción de sumarlos a la reserva.
- Carta digital para QR (`/menu/`), versión imprimible y hoja de tarjetas QR (`/qr/`).

**Reservas, horarios y ubicación**

- Reservas con turnos calculados desde los horarios. Envío por WhatsApp, email o webhook, siempre como solicitud pendiente de confirmación.
- Estado "Abierto ahora" en la zona horaria del restaurante.
- Mapa de Google con carga diferida y botón "Cómo llegar".

**Idiomas y configuración**

- Español e inglés, con hreflang. Funciona también con un solo idioma.
- Configuración centralizada en `restaurant.config.ts`.

**SEO**

- `schema.org/Restaurant` con horarios y carta.
- Sitemap, robots, Open Graph generado y favicon generado.
- Página 404 con la marca.

**Calidad**

- Imágenes WebP responsive y tipografías locales con precarga.
- Accesibilidad AA.
- 38 pruebas automáticas de punta a punta.
