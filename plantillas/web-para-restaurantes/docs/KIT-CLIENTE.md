# Kit de entrega al cliente — tu web de restaurante

> Documento para entregarle al dueño o encargado del restaurante. Reemplazá lo que está entre [corchetes].

Hola [nombre]:

Tu web ya está publicada en **[https://www.turestaurante.com]**. Acá tenés lo que necesitás saber para aprovecharla.

---

## 1. Qué tiene tu web

| Parte | Qué hace |
|---|---|
| **Abierto ahora** | Arriba de todo se ve si estás abierto o a qué hora abrís, según tus horarios. |
| **Carta interactiva** | Tus clientes filtran por categoría y por dieta (vegetariano, sin TACC). Marcan los platos que les interesan y los suman a la reserva. |
| **Reservas** | El formulario solo ofrece los horarios en los que estás abierto. Las solicitudes te llegan por **[WhatsApp / email / planilla]**. |
| **Carta digital para las mesas** | Tu carta para el QR está en [https://www.turestaurante.com/menu/]. |
| **Versión en inglés** | [https://www.turestaurante.com/en/], para turistas. |

## 2. Cómo te llegan las reservas

Cada solicitud tiene estos datos:

- nombre, teléfono y email;
- día, hora y cantidad de personas;
- comentarios;
- los platos que el cliente marcó, si los hay.

**La reserva no queda confirmada hasta que vos respondas.** El cliente lo sabe: la web le muestra "Pendiente de confirmación".

Para responder:

- **Si te llegan por WhatsApp:** respondé el mensaje confirmando la mesa, o proponé otro horario.
- **Si te llegan por email o planilla:** respondé al email o al teléfono del cliente.

Te sugerimos confirmar dentro de las 2 horas en horario de atención.

## 3. Tarjetas QR para las mesas

1. Abrí [https://www.turestaurante.com/qr/].
2. Tocá **Imprimir tarjetas**: salen 6 tarjetas por hoja A4.
3. Recortalas y escribí el número de mesa en cada una.

El QR abre siempre la carta actualizada: cuando cambies un precio, no tenés que reimprimir nada.

**Carta impresa:** en [https://www.turestaurante.com/menu/], tocá **Imprimir carta**.

## 4. Cambios frecuentes

| Querés cambiar… | Qué hacer |
|---|---|
| Un precio o un plato | [Avisame por WhatsApp / Editalo vos en `restaurant.config.ts` → `menu.items`] |
| Los horarios o un feriado | [Avisame / `hours.weekly` y `hours.closedDates`] |
| Una foto | Mandame la foto en buena calidad (horizontal, mínimo 2000 px de ancho). |
| Teléfono, WhatsApp o dirección | [Avisame / `contact`] |

**Plazo de los cambios:** [24 h hábiles]. Incluidos en el servicio: [X cambios por mes].

## 5. Fotos: cómo sacarlas para que se vean bien

- Luz natural de costado o luz cálida del salón. **Nada de flash.**
- Platos de frente o desde arriba, con fondo despejado.
- Del salón, mejor sin gente o con gente de espaldas. Si aparecen personas reconocibles, necesitás su autorización.
- Mandá los archivos originales, no capturas de WhatsApp.

## 6. Lo que te recomendamos hacer esta semana

- [ ] Poner el link de la web en tu perfil de Instagram y en tu ficha de Google Maps.
- [ ] Probar una reserva desde tu celular.
- [ ] Imprimir las tarjetas QR.
- [ ] Pedirles a tus clientes que te dejen una reseña en Google: después podemos sumar las reseñas reales a la web.

## 7. Datos de tu web

- Dominio: [turestaurante.com] — vence el [fecha]. Renovación a cargo de [quién].
- Hosting: [Vercel / Netlify / …] — plan [gratuito / pago].
- Reservas por: [WhatsApp al +54 9 …].
- Contacto técnico: [tu nombre, WhatsApp, email].
