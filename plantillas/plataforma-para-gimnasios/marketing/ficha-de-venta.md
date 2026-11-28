# Ficha de venta — Plataforma para Gimnasios

Estructura del §10.3 del plan, en orden de conversión. Datos: [V] verificado · [E] estimación · [R] regla del plan.

## 1. Hero

- **Nombre:** Plataforma para Gimnasios
- **Propuesta:** Sitio, membresías con Mercado Pago, app del socio y panel de gestión para tu gimnasio. Todo en uno.
- **Precio [E]:** Estándar $ 249.000 · Estudio $ 590.000 (precios finales en ARS, pago único). Ver `web/src/data/prices.ts`.
- **Botones:** "Comprar" y "Ver demo en vivo" (la demo necesita un despliegue propio: Vercel + Neon).

## 2. Video de recorrido

Guion 1 de `guiones-videos.md` (30–45 s).

## 3. Para quién es

- **Gimnasios de barrio y boxes** que hoy cobran en efectivo, anotan los turnos en un cuaderno y quieren una app propia sin pagar un sistema mensual.
- **Estudios de entrenamiento y centros de pilates o funcional** que viven de las clases con cupo.
- **Agencias y desarrolladores** que hacen sitios para gimnasios (licencia Estudio, con modo multi-gimnasio).

**Para quién no es:** cadenas que necesitan integración con molinetes o facturación electrónica de AFIP/ARCA (no están incluidas), o quien busca una web de una sola página sin app ni base de datos (para eso está la "Web para Gimnasios" de una página, si se publica).

## 4. Beneficios concretos

1. **Cobrás online o en recepción** y la membresía se activa sola cuando se acredita el pago.
2. **Tus socios vuelven todos los días:** rutina del día, temporizador, récords y gráficos de progreso en su celular.
3. **Las clases no se sobrevenden:** cupo real, sin reservas duplicadas, cancelación con aviso.
4. **Cambiás todo sin programar:** textos, fotos, precios, horarios, colores y logo desde el panel.
5. **Datos sensibles bien cuidados:** fotos privadas con acceso auditado, exportación y baja de datos (Ley 25.326).

## 5. Páginas incluidas

Sitio: Inicio (13 secciones), Membresías con comparador, Clases, Contratación, Resultado del pago, Botón de arrepentimiento, Términos, Privacidad, Ingreso, Registro, Recuperar contraseña, Demo.
App del socio: Inicio, Entrenar, Entrenamiento en curso, Resumen, Rutinas, Editor, Asistente, Ejercicios, Ficha del ejercicio, Ejercicio propio, Progreso, Detalle de sesión, Peso y medidas, Composición, Fotos, Clases, Turnos, Membresía, Notificaciones, Perfil y QR.
Panel: Resumen, Socios, Ficha del socio, Check-in, Planes y promos, Pagos, Clases, Asistencia, Turnos, Entrenadores, Rutinas, Editor, Ejercicios, Contenido, Marca, Funciones, Auditoría.

Miniaturas: imágenes 02 a 10 de `marketing/imagenes`.

## 6. Funcionalidades e integraciones

- Mercado Pago Checkout Pro con webhook firmado y verificación del monto [V].
- Mapa muscular de frente y espalda y animación esquemática para 61 ejercicios [V].
- Asistente de rutinas con 9 divisiones (Full Body, Upper/Lower, PPL, Arnold, Bro, Torso/Pierna, fuerza…) [V].
- Composición corporal: IMC, % de grasa estimado (US Navy) y metabolismo basal, con aviso médico [V].
- Credencial QR que vence a los 5 minutos y check-in con la cámara o con un lector USB [V].
- Emails (Resend) y notificaciones push (Web Push), solo con proveedor configurado [V].
- Multi-gimnasio con datos aislados, dominio propio o subdominio [V].
- PostgreSQL (Neon, Supabase, Railway) y almacenamiento S3 compatible (Cloudflare R2) [V].

## 7. Personalización en 3 pasos

1. `npm run tenant:create` con el nombre de tu gimnasio.
2. Panel → Marca y colores (video "Rebrand en 60 segundos").
3. Panel → Contenido del sitio y Planes. Publicás.

## 8. Costo total [E]

Plataforma (pago único) + hosting: Vercel Hobby gratis o Pro USD 20/mes, Neon gratis hasta 0,5 GB, Cloudflare R2 gratis hasta 10 GB. Mercado Pago cobra su comisión por venta. Resend gratis hasta 3.000 emails/mes. Valores a confirmar con cada proveedor antes de publicar la ficha.

## 9. Calidad medida

- 15 pruebas unitarias y 25 pruebas de punta a punta en navegador (sitio, roles, pagos en recepción, reservas, fotos privadas y aislamiento entre gimnasios) [V, 28/11/2026].
- Responsive probado en 360, 375, 390, 768, 1280 y 1440 px [V].
- Rendimiento (PageSpeed) [pendiente]: medir sobre el despliegue público de la demo y publicar el resultado.

## 10. Preguntas frecuentes

- **¿Necesito saber programar?** Para instalarla, nociones básicas (o tu desarrollador). Para usarla, no: todo se maneja desde el panel.
- **¿Cobra sola?** Sí, con tu cuenta de Mercado Pago. Sin credenciales, se ofrece pagar en recepción. Nunca simula cobros.
- **¿Tiene facturación electrónica?** No. Se puede integrar con tu sistema contable.
- **¿Las fotos de la demo vienen incluidas?** Están para mostrar la plataforma. Reemplazalas por fotos propias.
- **¿Es una app de la tienda de Apple/Google?** Es una app web instalable (PWA): se agrega a la pantalla de inicio desde el navegador.

## 11. Changelog

Ver `CHANGELOG.md` (v1.0.0, 28/11/2026).
