# Guía de personalización

Cómo convertir la demo APEX FITNESS en el sitio y la app de **tu** gimnasio (o del gimnasio de tu cliente). Casi todo se hace desde el panel, sin tocar código.

## 1. Crear el gimnasio

**Opción A — empezar de cero (recomendado para producción):**

```bash
npm run db:migrate
npm run tenant:create -- --slug migym --name "Mi Gym" --admin-email dueno@migym.com --admin-name "Ana Pérez"
```

El comando muestra una contraseña temporal **una sola vez**. Poné `DEFAULT_TENANT=migym` en las variables de entorno (o el dominio con `--domain www.migym.com.ar`). El gimnasio arranca con la biblioteca de ejercicios y rutinas, planes Basic, Pro y Elite de ejemplo y los tipos de clase; sin socios ni horarios.

**Opción B — partir de la demo:** `npm run setup` y editá todo desde el panel. Ojo: la demo trae socios y pagos ficticios. Para producción conviene la opción A.

> Si dejás el gimnasio de la demo marcado como demo, el panel no guarda cambios de marca ni de contenido (para que los visitantes no se pisen). Un gimnasio creado con `tenant:create` no tiene esa limitación.

## 2. Marca en 60 segundos

Panel → **Marca y colores**:

1. Nombre, frase y logotipo (dos palabras) o un logo PNG con fondo transparente.
2. Colores: fondo, tarjetas, texto, acento y texto sobre el acento. Hay combinaciones listas (Lima, Ember, Glacier, Volt). Mirá el control de contraste: tiene que quedar en verde.
3. Tipografía de títulos (deportiva, condensada o geométrica) y bordes (rectos, suaves o redondeados).

La vista previa cambia en vivo. Al guardar se actualizan el sitio, la app, el panel, los emails y el ícono de la app instalable.

## 3. Contenido del sitio

Panel → **Contenido del sitio**: portada, sobre el gimnasio y cifras, beneficios (con ícono), instalaciones con fotos, equipamiento, testimonios, preguntas frecuentes, preguntas de membresías, llamado final, contacto y redes, horarios y datos legales.

- **Fotos:** usá fotos propias. Recomendado: portada horizontal de 2000 px o más; instalaciones verticales (3:4). Se convierten solas a WebP.
- **Testimonios:** publicá solo opiniones reales y con permiso. Si todavía no tenés, dejá marcada la opción "Son testimonios de ejemplo" o borralos.
- **WhatsApp:** solo números con código de país, sin el 15 (ej. `5491112345678`).

## 4. Planes y promociones

Panel → **Planes y promos**. Para cada plan:

- precio mensual final en pesos;
- duraciones habilitadas y su descuento (trimestral y anual se cobran en un pago);
- beneficios que se muestran en el sitio (uno por línea);
- **qué habilita en la app**: rutinas y modo entrenamiento, seguimiento, clases (ninguna, seleccionadas o todas), turnos con entrenador por mes, evaluaciones e invitados.

Las promociones tienen código, porcentaje o monto fijo, vigencia, límite de usos y opción de mostrarse en el sitio.

## 5. Clases, entrenadores y turnos

1. Panel → **Clases** → tipos de clase (nombre, duración, intensidad, color y si entra en los planes con "clases seleccionadas").
2. Grilla semanal: día, hora, cupo, sala y entrenador. Las próximas 3 semanas se generan solas y la tarea diaria mantiene ese horizonte.
3. Panel → **Entrenadores**: creá las cuentas, completá el perfil (se muestra en el sitio) y cargá la disponibilidad semanal para turnos.

## 6. Cobros con Mercado Pago

1. En https://www.mercadopago.com.ar/developers creá una aplicación (Checkout Pro) y copiá el **Access Token de producción** en `MERCADOPAGO_ACCESS_TOKEN`.
2. En Webhooks activá el evento **Pagos** y copiá la clave secreta en `MERCADOPAGO_WEBHOOK_SECRET`.
3. Probá con las credenciales de prueba antes de pasar a producción.

Sin credenciales el sitio ofrece "Reservar y pagar en recepción" y el cobro se registra desde la ficha del socio o desde **Pagos**.

## 7. Emails y notificaciones push

- Emails: creá una cuenta en Resend, verificá tu dominio y cargá `RESEND_API_KEY` y `EMAIL_FROM` (ej. `APEX <hola@tu-dominio.com>`).
- Push: `npx web-push generate-vapid-keys` y cargá `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` y `VAPID_SUBJECT`. Cada socio las activa desde su perfil.

## 8. Funciones y niveles

Panel → **Funciones** (solo el dueño): apagá lo que el gimnasio no use (por ejemplo, turnos con entrenadores). Lo apagado desaparece del sitio, la app y el panel.

## 9. Varios gimnasios en una instalación (licencia Estudio)

1. `PLATFORM_DOMAIN=tu-plataforma.com` y un DNS comodín `*.tu-plataforma.com` apuntando al hosting.
2. `npm run tenant:create -- --slug fuerza --name "Fuerza Club" --admin-email … --tier profesional` para cada gimnasio.
3. Dominio propio: `--domain www.fuerzaclub.com.ar` (y el DNS de ese dominio apuntando al hosting).
4. Mercado Pago de cada gimnasio: `MERCADOPAGO_ACCESS_TOKEN__FUERZA` y `MERCADOPAGO_WEBHOOK_SECRET__FUERZA`.

Cada gimnasio ve solo sus datos; una sesión de un gimnasio no sirve en otro.

## 10. Cambios en el código (opcional)

| Qué | Dónde |
|---|---|
| Ejercicios base y rutinas predefinidas para gimnasios nuevos | `src/data/exercises.ts`, `src/data/routine-templates.ts` |
| Músculos y grupos | `src/data/muscles.ts` y el dibujo en `src/components/viz/body-paths.ts` |
| Ilustraciones de los movimientos | `src/components/viz/pictogram-poses.ts` |
| Colores de estado y tipografías | `src/app/globals.css`, `src/app/fonts.ts`, `src/lib/theme.ts` |
| Textos legales modelo | `src/app/(site)/terminos`, `privacidad` |
| Esquema de la base | `src/db/schema.ts` y después `npm run db:generate` |

## 11. Antes de publicar

- [ ] Reemplazaste todas las fotos de la demo.
- [ ] Revisaste términos y privacidad con tu asesor (son modelos).
- [ ] Cargaste razón social y CUIT.
- [ ] `APP_SECRET`, `CRON_SECRET` y la base PostgreSQL están configurados.
- [ ] Probaste un cobro real de bajo monto y su acreditación.
- [ ] `DEMO_MODE=off` si tu gimnasio no es una demo.
