# Plataforma para Gimnasios

Sitio comercial, membresías con cobro online, app del socio y panel de gestión para gimnasios, en un solo proyecto (Next.js 16 + PostgreSQL). Viene con una demo completa de un gimnasio ficticio, **APEX FITNESS**, con 46 socios, 12 meses de pagos, clases, entrenadores e historial de entrenamiento.

> Todo lo que aparece en la demo (gimnasio, personas, testimonios, pagos y datos) es ficticio.

## Qué incluye

| Área | Funciones |
|---|---|
| **Sitio comercial** | Portada con disponibilidad de clases en vivo, nosotros, beneficios, instalaciones, equipamiento, clases, entrenadores, planes, testimonios, preguntas frecuentes, ubicación con mapa, horarios con "abierto ahora", contacto por WhatsApp, botón de arrepentimiento, términos y privacidad. |
| **Membresías** | Planes editables, mensual, trimestral o anual con descuento, comparador, promociones con código, contratación con **Mercado Pago Checkout Pro** (webhook firmado) o reserva para pagar en recepción. |
| **App del socio** (celular primero, instalable) | Panel, peso con promedio móvil, tendencia, promedios y comparación de períodos, medidas y objetivos, composición corporal (IMC, % de grasa estimado US Navy, metabolismo basal), biblioteca de 61 ejercicios con **mapa muscular** y animación, constructor y asistente de rutinas, rutinas predefinidas, **modo entrenamiento** (descanso, series, discos, 1RM), progreso con récords y mapa de calor muscular, fotos de progreso privadas, reservas de clases, turnos con entrenadores, credencial QR, notificaciones y exportación de datos. |
| **Panel** | Métricas comerciales, socios, cobros en recepción, pagos, planes y promociones, clases y asistencia, entrenadores y su disponibilidad, turnos, biblioteca de rutinas y ejercicios, check-in con QR (cámara o lector USB), contenido del sitio y marca **sin tocar código**, funciones por nivel y auditoría. |
| **Plataforma** | Varios gimnasios en una instalación (cada uno con sus datos aislados, su dominio o subdominio, su marca y su nivel de funciones) o un solo gimnasio. |

## Requisitos

- Node.js 20.9 o superior.
- Para producción: una base PostgreSQL (Neon, Supabase, Railway, RDS…). Para probar en tu compu no hace falta: se usa **PGlite**, un Postgres embebido que se guarda en `.data/`.

## Empezar en 3 comandos

```bash
npm install
npm run setup     # crea la base y carga la demo APEX FITNESS
npm run dev       # http://localhost:3000
```

Entrá a **/demo** para recorrer la app como socio, entrenador o administrador sin contraseña. También podés ingresar en **/ingresar** con la contraseña `demo-apex-2026`:

- Administración: `admin@apexfitness.example`
- Socio: `socio@apexfitness.example`
- Entrenador: `tomas.herrera@apexfitness.example`

> Con PGlite la base la usa un solo proceso a la vez: cortá `npm run dev` antes de correr `npm run setup` o `npm run db:reset`.

## Comandos

| Comando | Para qué |
|---|---|
| `npm run dev` | Servidor de desarrollo. |
| `npm run build` y `npm start` | Compilación y servidor de producción. |
| `npm run setup` | Migraciones y datos de la demo (primera vez). |
| `npm run db:migrate` | Aplica migraciones pendientes (usalo en cada despliegue). |
| `npm run db:reset` | Borra todo y vuelve a cargar la demo. |
| `npm run tenant:create -- --slug … --name "…" --admin-email …` | Crea un gimnasio nuevo con su cuenta de dueño. |
| `npm run typecheck` | Chequeo de tipos. |
| `npm run test:unit` | Pruebas de cálculos, precios, turnos y asistente de rutinas. |
| `npm run test:e2e` | Pruebas en navegador sobre la app levantada (ver más abajo). |

## Variables de entorno

Copiá `.env.example` a `.env.local`. **Nunca subas valores reales al repositorio.**

| Variable | Obligatoria | Para qué |
|---|---|---|
| `DATABASE_URL` | En producción | PostgreSQL. Vacía = PGlite local. |
| `APP_URL` | Sí | URL pública (links de emails y de Mercado Pago). |
| `APP_SECRET` | En producción | Firma de la credencial QR (mínimo 32 caracteres: `openssl rand -base64 48`). |
| `DEFAULT_TENANT` | No | Gimnasio que se muestra cuando el dominio no coincide con ninguno (`apex` en la demo). |
| `PLATFORM_DOMAIN` | No | Para varios gimnasios por subdominio (`gimnasio.tu-plataforma.com`). |
| `DEMO_MODE` | No | `off` desactiva el acceso sin contraseña de /demo. |
| `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET` | Para cobrar online | Sin ellas la contratación online se deshabilita y se ofrece pagar en recepción. Con varios gimnasios: `MERCADOPAGO_ACCESS_TOKEN__<SLUG>`. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Para emails | Sin ellas los avisos quedan en la app y se registran como "sin proveedor". |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Para push | `npx web-push generate-vapid-keys`. |
| `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | En producción sin disco | Fotos y logos en un bucket **privado** (S3, Cloudflare R2, Supabase Storage). |
| `CRON_SECRET` | Recomendada | Protege la tarea diaria `/api/cron/diario`. |

## Publicar (ejemplo: Vercel + Neon + Cloudflare R2)

1. Creá una base en Neon y copiá la `DATABASE_URL`.
2. Creá un bucket privado en R2 y una clave de acceso con permiso de lectura y escritura sobre ese bucket.
3. En Vercel, importá el repositorio y cargá las variables de entorno.
4. Comando de build: `npm run db:migrate && npm run build`.
5. La primera vez creá tu gimnasio: `DATABASE_URL=… npm run tenant:create -- --slug migym --name "Mi Gym" --admin-email vos@migym.com` y poné `DEFAULT_TENANT=migym`. Si querés la demo, `DATABASE_URL=… npm run setup`.
6. Configurá la tarea diaria (Vercel Cron, o cualquier cron) que llame a `GET /api/cron/diario` con el encabezado `Authorization: Bearer <CRON_SECRET>`. Genera las clases de las próximas semanas, vence membresías, avisa vencimientos y limpia las copias de la demo.
7. En Mercado Pago (Tus integraciones → Webhooks) activá el evento "Pagos" y copiá la clave secreta en `MERCADOPAGO_WEBHOOK_SECRET`. La URL de notificación la manda la app sola en cada pago.

Cualquier hosting que corra Node.js sirve (Railway, Render, un VPS con `npm start`). En un VPS con disco podés dejar las fotos en `.data/storage` (fuera de `public/`).

> PGlite es para probar y para la demo. En producción usá PostgreSQL: es más rápido, admite varias instancias y no se daña si el proceso se corta de golpe.

## Arquitectura

```
src/
  app/(site)/        sitio comercial y contratación
  app/(auth)/        ingreso, registro, recuperación y demo
  app/app/           app del socio (requiere sesión)
  app/admin/         panel (entrenador, administración, dueño)
  app/api/           fotos privadas, imágenes del sitio, webhook, cron, exportación de datos, ícono
  server/            sesión, gimnasio actual, permisos, acciones (Server Actions) y consultas
  db/schema.ts       esquema PostgreSQL (Drizzle). Toda tabla tiene tenant_id.
  lib/               cálculos puros: composición corporal, tendencias, precios, turnos, asistente de rutinas
  components/viz/    gráficos SVG propios, mapa muscular y pictogramas de ejercicios
  seed/              demo APEX FITNESS y generador de historial
drizzle/             migraciones SQL
scripts/             base de datos, alta de gimnasios y pruebas E2E
tests/unit/          pruebas unitarias
```

**Multi-gimnasio.** El gimnasio se resuelve por dominio propio, por subdominio de `PLATFORM_DOMAIN` o por `DEFAULT_TENANT`. Cada consulta filtra por el `tenant_id` del gimnasio de la petición y la sesión solo vale en el gimnasio donde se creó. Las fotos se sirven por una ruta que verifica la sesión, el gimnasio y el permiso en cada pedido.

**Niveles.** `esencial`, `profesional` y `completo` habilitan conjuntos de funciones. El dueño puede apagar funciones desde el panel. Con `PLATFORM_DOMAIN` el nivel lo define quien opera la plataforma (`npm run tenant:create -- --tier …`).

## Seguridad y privacidad

- Contraseñas con scrypt; sesiones en base con token aleatorio (se guarda solo su hash) en una cookie `httpOnly`, `SameSite=Lax` y `Secure` en producción.
- Límite de intentos en ingreso, registro, recuperación, demo y subida de fotos (en memoria; con varias instancias reemplazalo por Redis).
- Validación con Zod en todas las acciones del servidor. Roles: socio, entrenador, administración y dueño, verificados en cada página y acción.
- Cabeceras de seguridad (CSP, HSTS, `nosniff`, `frame-ancestors 'none'`).
- **Fotos de progreso**: almacenamiento privado, sin metadatos (se recomprimen con sharp), visibles solo para el socio y, si él lo autoriza, para la administración, con cada acceso auditado.
- Datos personales: el socio descarga todo lo que se guarda sobre él y puede eliminar su cuenta (Ley 25.326). No se guarda información sensible en el navegador.
- **Pagos**: nunca se simula un cobro. Sin credenciales de Mercado Pago no hay pago online. El webhook valida la firma, consulta el pago a la API y compara el monto antes de activar la membresía.
- **Notificaciones**: siempre quedan en la app. Email y push se envían solo con un proveedor configurado; si no, se registra "sin proveedor".

## Pruebas

```bash
npm run test:unit
npm run build
npm run tenant:create -- --slug isla --name "Isla Gym" --admin-email dueno@isla.example   # para la prueba de aislamiento
APP_URL=http://localhost:3000 APP_SECRET=$(openssl rand -base64 48) PLATFORM_DOMAIN=localhost npm start
BASE_URL=http://localhost:3000 npm run test:e2e
```

Las pruebas E2E usan Playwright (`npm i -D playwright && npx playwright install chromium`) y cubren sitio y responsive, autenticación, peso, composición, rutinas, modo entrenamiento, reservas, fotos privadas, exportación de datos, permisos por rol, la demo pública y el aislamiento entre gimnasios.

## Personalizar

Casi todo se cambia desde el panel (**Contenido del sitio**, **Marca y colores**, **Planes y promos**, **Clases**, **Entrenadores**). La guía paso a paso está en [`docs/PERSONALIZACION.md`](docs/PERSONALIZACION.md) y la guía para el dueño del gimnasio en [`docs/KIT-CLIENTE.md`](docs/KIT-CLIENTE.md).

## Aviso

Las calculadoras de composición corporal son estimaciones orientativas y no un diagnóstico médico. Las rutinas predefinidas son recomendaciones generales. Los textos legales son modelos que el gimnasio debe revisar con su asesor.
