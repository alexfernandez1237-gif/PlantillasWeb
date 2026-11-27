# Ficha de venta — Web para Restaurantes

> Estructura del §10.3 del plan, en orden de conversión.
> Los precios salen de `web/src/data/prices.ts`; si cambian allá, actualizalos acá.
> Material interno: no se entrega al comprador.

---

## 1. Hero

- **Nombre:** Web para Restaurantes
- **Propuesta en una línea:** La web de restaurante que muestra tu carta, llena tus mesas y se actualiza desde un solo archivo.
- **Precio:**

  | Licencia | Precio |
  |---|---:|
  | Estándar | **$ 99.000** |
  | Estudio | **$ 229.000** |

  Pago único, en pesos.
- **Botones:** "Comprar" y "Ver demo en vivo". La demo es NOIR Restaurant, un restaurante ficticio.
- **Imagen:** `imagenes/01-portada.jpg`

## 2. Video de recorrido

Video 1 de los guiones: recorrido de escritorio, 30–45 s.

## 3. Para quién es y para quién no

**Es para:**

1. **Freelancers y estudios que hacen webs para gastronomía.** Entregan en un día lo que hoy les lleva dos semanas, con un kit de entrega para el cliente.
2. **Restaurantes, bares y cafés con alguien que edite la web.** Un socio, un sobrino que programa o el community manager.
3. **Grupos gastronómicos.** Con la licencia Estudio, una base para varias marcas.

**No es para:**

- Quien quiere editar todo con arrastrar y soltar sin tocar un archivo de texto. Para eso, una plantilla de Framer.
- Delivery con pago online y seguimiento de pedidos. Para eso conviene una plataforma de pedidos.

## 4. Beneficios concretos

1. **Las reservas llegan ordenadas.** El formulario solo ofrece los horarios en los que estás abierto y te manda la solicitud completa por WhatsApp, email o planilla.
2. **Una sola carta para todo.** Cambiás un precio y se actualizan la web, la carta del QR, la versión impresa y Google.
3. **Vende la experiencia, no solo el plato.** Hero cinematográfico, maridajes sugeridos y menú degustación destacado.
4. **El cliente planifica su noche.** Con "Tu selección" marca platos, ve un total estimado y los comparte o los suma a la reserva.
5. **Lista para turistas.** En español e inglés, con precios en tu moneda.

## 5. Páginas incluidas (con miniaturas)

| Página | Imagen |
|---|---|
| Inicio con 9 secciones | `02-pagina-completa-escritorio.jpg`, `03-pagina-completa-celular.jpg` |
| Carta digital para QR | `04-carta-digital-qr.jpg` |
| Versión en inglés | `05-version-en-ingles.jpg` |

Además: tarjetas QR imprimibles, política de privacidad y 404.

## 6. Funcionalidades e integraciones

**Carta y experiencia**

- Estado "Abierto ahora", calculado con la zona horaria del local.
- Carta con categorías, filtro por dieta (vegetariano, sin TACC), platos de autor, maridajes enlazados y vista previa de fotos.
- "Tu selección": platos guardados, total estimado, enlace para compartir y opción de sumarlos a la reserva.
- Galería con filtros y lightbox: teclado, deslizar en celular.

**Reservas**

- Solo horarios reales.
- Días cerrados, feriados, anticipación mínima y último horario de reserva.
- **Nunca simula una confirmación.**
- Integraciones:
  - WhatsApp y email, sin configuración;
  - Formspree, Google Sheets, Make, Zapier o backend propio (webhook);
  - botón a TheFork, OpenTable o Resy.

**Celular, mapa y SEO**

- Barra fija de reserva en celular.
- Google Maps con carga diferida y botón "Cómo llegar".
- SEO: `schema.org/Restaurant` con horarios y carta, sitemap, hreflang, Open Graph y favicon generados.

**Rendimiento medido.** Lighthouse local sobre la demo:

| | Rendimiento | Accesibilidad | Buenas prácticas |
|---|---:|---:|---:|
| Escritorio | 97 | 100 | 100 |
| Celular, con simulación de 4G lenta | 74 | 100 | 100 |

Cuando la demo esté publicada en su dominio, medirlo con PageSpeed Insights y actualizar esta tabla.

## 7. Personalización en 3 pasos

1. Editás `restaurant.config.ts`: marca, colores, horarios, carta, textos.
2. Reemplazás las fotos de `/photos`.
3. `demo: false`, luego `npm run build`, y subís la carpeta `out`.

Video: "Rebrand en 60 segundos" (video 3).

## 8. Costo total

| Concepto | Costo |
|---|---|
| Plantilla | Desde $ 99.000, pago único |
| Hosting | **$ 0** en los planes gratuitos de Vercel, Netlify o Cloudflare Pages (o cualquier hosting) |
| Dominio | Lo que cobre el registrador |
| Reservas | Sin costo con WhatsApp o email; los servicios de webhook tienen planes gratuitos |

[E] Los límites de los planes gratuitos de cada servicio hay que verificarlos antes de publicar la ficha.

## 9. Kit de entrega al cliente

- `docs/KIT-CLIENTE.md` y su PDF. Explican:
  - cómo llegan y se confirman las reservas;
  - cómo imprimir las tarjetas QR;
  - cómo pedir cambios;
  - cómo sacar fotos.
- Plantilla de datos del dominio y del hosting.

## 10. Testimonios y reseñas

Vacío hasta tener compradores reales. **No inventar.**

## 11. Comparativa de licencias

Imagen `12-licencias.jpg`.

| | Estándar | Estudio |
|---|---|---|
| Sitios | 1 | Ilimitados para clientes |
| Equipo | 1 persona | Hasta 5 |
| Actualizaciones | Gratis | Gratis |

## 12. Preguntas frecuentes de la plantilla

- **¿Necesito saber programar?**
  Para cambiar textos, precios y fotos, no: se edita un archivo con instrucciones en castellano. Para publicar, hay que seguir 3 pasos de la guía. Si nunca usaste una terminal, conviene que lo haga alguien con experiencia la primera vez.
- **¿Dónde la publico?**
  En cualquier hosting estático: Vercel, Netlify, Cloudflare Pages o un hosting con cPanel.
- **¿Las reservas se confirman solas?**
  No. El formulario envía una solicitud y la confirmás vos. El cliente ve "Pendiente de confirmación".
- **¿Funciona con TheFork u otro sistema?**
  Sí: podés sumar el botón de tu sistema o mandar las solicitudes a una planilla por webhook.
- **¿Puedo usarla solo en español?**
  Sí. Dejá `locales: ["es"]` y el selector de idioma desaparece.
- **¿Las fotos están incluidas?**
  Las de la demo son de Unsplash y sirven para ver la plantilla funcionando. Para publicar, usá fotos propias del restaurante.
- **¿Qué pasa si cambio la moneda?**
  Cambiás `currency.code` y los precios se formatean solos.

## 13. Changelog

v1.0.0 — 27/11/2026: lanzamiento. Ver `CHANGELOG.md`.

## 14. Reembolsos y soporte

Resumen de la política de la tienda:

- botón de arrepentimiento dentro de los 10 días;
- soporte por email.

Link a `/reembolsos` y `/licencia`.

## 15. Plantillas relacionadas y bundle

- Web para Barberías
- Web para Gimnasios
- Web para Inmobiliarias

[R] Armar el bundle "Gastronomía" cuando exista una segunda plantilla del rubro (por ejemplo, Pedidos por WhatsApp).

## 16. Barra de compra fija en mobile

Ya está implementada en la ficha de producto de la tienda. La demo tiene su propio aviso discreto "Ver plantilla".
