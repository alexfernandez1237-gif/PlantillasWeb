# Inventario de recursos de terceros

Ningún recurso entra en la plataforma sin registrarse acá. Cada registro indica el recurso, la fuente, la licencia y la fecha.

## Fotos de la demo (16)

Todas tienen **licencia Unsplash** (https://unsplash.com/license): permite el uso comercial y la modificación, sin atribución obligatoria; no permite vender las fotos sin modificar como producto independiente ni usarlas para armar un servicio de fotos competidor.

**Criterios de selección:**

- se descargaron del CDN `images.unsplash.com`, que sirve las fotos de licencia gratuita; **ninguna es Unsplash+** (esas se sirven desde `plus.unsplash.com`);
- se recortaron y se convirtieron a WebP (máximo 2000 px);
- ninguna tiene personas reconocibles ni marcas visibles.

**A tener en cuenta:** incluir fotos de stock dentro de un producto que se vende es una zona gris de la licencia de Unsplash. Por eso están solo para mostrar la demo y **el comprador debe reemplazarlas por fotos propias del gimnasio** (desde el panel: Contenido del sitio). El nombre del fotógrafo de cada foto queda **pendiente de verificación**: la página de cada foto no se pudo consultar desde el entorno de desarrollo; se puede verificar abriendo la URL o con búsqueda inversa de imágenes.

| Archivo | Contenido | Fuente (CDN) | Licencia | Fecha |
|---|---|---|---|---|
| `public/images/hero.webp` | Persona entrenando con barra, de espaldas, sin rostro visible | https://images.unsplash.com/photo-1605296867304-46d5465a13f1 | Unsplash | 2026-11-27 |
| `public/images/hero-mobile.webp` | Recorte vertical de sala de entrenamiento | https://images.unsplash.com/photo-1574680096145-d05b474e2155 | Unsplash | 2026-11-27 |
| `public/images/about.webp` | Interior de gimnasio con equipamiento de fuerza | https://images.unsplash.com/photo-1534438327276-14e5300c3a48 | Unsplash | 2026-11-27 |
| `public/images/zona-cardio.webp` | Cintas y bicicletas | https://images.unsplash.com/photo-1593079831268-3381b0db4a77 | Unsplash | 2026-11-27 |
| `public/images/zona-maquinas.webp` | Máquinas guiadas | https://images.unsplash.com/photo-1570829460005-c840387bb1ca | Unsplash | 2026-11-27 |
| `public/images/zona-fuerza.webp` | Racks y discos | https://images.unsplash.com/photo-1590487988256-9ed24133863e | Unsplash | 2026-11-27 |
| `public/images/sala-funcional.webp` | Sala funcional vacía | https://images.unsplash.com/photo-1571902943202-507ec2618e8f | Unsplash | 2026-11-27 |
| `public/images/equipamiento.webp` | Mancuernas en el rack | https://images.unsplash.com/photo-1576678927484-cc907957088c | Unsplash | 2026-11-27 |
| `public/images/clase-yoga.webp` | Clase de yoga, personas de espaldas o lejos | https://images.unsplash.com/photo-1599901860904-17e6ed7083a0 | Unsplash | 2026-11-27 |
| `public/images/clase-funcional.webp` | Entrenamiento funcional | https://images.unsplash.com/photo-1534258936925-c58bed479fcb | Unsplash | 2026-11-27 |
| `public/images/clase-cross.webp` | Cross training | https://images.unsplash.com/photo-1536922246289-88c42f957773 | Unsplash | 2026-11-27 |
| `public/images/cta-final.webp` | Sala de gimnasio con luz baja | https://images.unsplash.com/photo-1526506118085-60ce8714f8c5 | Unsplash | 2026-11-27 |
| `public/images/auth.webp` | Detalle de entrenamiento | https://images.unsplash.com/photo-1517836357463-d25dfeac3438 | Unsplash | 2026-11-27 |
| `public/images/app-cover.webp` | Detalle de equipamiento | https://images.unsplash.com/photo-1517838277536-f5f99be501cd | Unsplash | 2026-11-27 |
| `public/images/discos.webp` | Discos de pesas | https://images.unsplash.com/photo-1521805103424-d8f8430e8933 | Unsplash | 2026-11-27 |
| `public/images/mancuerna.webp` | Mancuerna | https://images.unsplash.com/photo-1583454110551-21f2fa2afe61 | Unsplash | 2026-11-27 |

## Imágenes generadas por la plataforma (propias)

| Recurso | Origen | Licencia |
|---|---|---|
| Mapa muscular (frente y espalda) | Dibujado a mano en SVG para este proyecto (`src/components/viz/body-paths.ts`) | Incluido en la licencia de la plataforma |
| Pictogramas animados de 35 movimientos | Generados por código con cinemática inversa (`src/components/viz/`) | Incluido en la licencia de la plataforma |
| Gráficos (líneas, barras, calendario, anillos) | Componentes SVG propios | Incluido en la licencia de la plataforma |
| Logotipo e ícono de APEX FITNESS | Dibujo propio (marca ficticia) | Incluido en la licencia de la plataforma |
| Fotos de progreso de ejemplo | Siluetas abstractas generadas por código (`src/seed/member-history.ts`), sin personas reales | Incluido en la licencia de la plataforma |

## Tipografías

| Fuente | Paquete | Licencia |
|---|---|---|
| Archivo (variable) | `@fontsource-variable/archivo` 5.3.0 | SIL Open Font License 1.1 |
| Geist Sans y Geist Mono | `geist` 1.9.2 | SIL Open Font License 1.1 |

Se sirven desde el propio sitio (sin Google Fonts ni CDN externos).

## Íconos

| Recurso | Paquete | Licencia |
|---|---|---|
| Lucide | `lucide-react` 1.82.0 | ISC |

No se usan logos de marcas reales (redes sociales incluidas): los enlaces a redes usan un ícono genérico y el nombre en texto.

## Librerías

No se usan componentes de terceros pagos.

| Paquete | Versión | Licencia | Uso |
|---|---|---|---|
| next | 16.4.6 | MIT | producción |
| react / react-dom | 19.3.1 | MIT | producción |
| drizzle-orm | 0.45.4 | Apache-2.0 | producción |
| @electric-sql/pglite | 0.6.1 | Apache-2.0 | producción |
| pg | 8.23.1 | MIT | producción |
| zod | 4.6.7 | MIT | producción |
| sharp | 0.35.5 | Apache-2.0 (libvips: LGPL-3.0, enlazada dinámicamente) | producción |
| mercadopago | 3.6.2 | MIT | producción |
| web-push | 3.6.7 | MPL-2.0 (se usa sin modificar) | producción |
| qrcode | 1.5.4 | MIT | producción |
| @aws-sdk/client-s3 | 3.1179.0 | Apache-2.0 | producción |
| lucide-react | 1.82.0 | ISC | producción |
| server-only | 0.0.1 | MIT | producción |
| tailwindcss / @tailwindcss/postcss | 4.3.5 | MIT | desarrollo |
| drizzle-kit | 0.31.11 | MIT | desarrollo |
| typescript | 5.9.3 | Apache-2.0 | desarrollo |
| tsx | 4.23.15 | MIT | desarrollo |
| postcss | 8.5.34 | MIT | desarrollo |
| @types/* | — | MIT | desarrollo |

## Servicios externos (opcionales, los contrata el gimnasio)

| Servicio | Para qué | Se activa con |
|---|---|---|
| Mercado Pago Checkout Pro | Cobro online de membresías | `MERCADOPAGO_ACCESS_TOKEN` |
| Resend | Emails | `RESEND_API_KEY` |
| Web Push (estándar del navegador) | Notificaciones push | Claves VAPID |
| Google Maps (iframe de búsqueda) | Mapa de ubicación en el sitio | Siempre (no requiere clave) |
| Bucket S3 compatible | Fotos y logos en producción | `S3_BUCKET` |
