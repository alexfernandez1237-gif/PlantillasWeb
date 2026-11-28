/* Service worker: solo notificaciones push (no guarda datos del socio en caché). */
self.addEventListener("push", (event) => {
  let data = { title: "Novedades", body: "", link: "/app" };
  try {
    data = Object.assign(data, event.data ? event.data.json() : {});
  } catch (e) {}
  event.waitUntil(self.registration.showNotification(data.title, { body: data.body, icon: "/api/icono?s=192", badge: "/api/icono?s=96", data: { link: data.link || "/app" } }));
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const link = (event.notification.data && event.notification.data.link) || "/app";
  event.waitUntil(self.clients.openWindow(link));
});
