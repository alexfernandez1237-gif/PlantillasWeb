#!/usr/bin/env node
/**
 * Test E2E de los flujos principales de la tienda (Playwright, Chromium sin interfaz).
 *
 *   npm run build && npm start            # en una terminal
 *   npm run test:e2e                      # en otra (BASE_URL por defecto: http://localhost:3000)
 *
 * Opcional: levantá el servidor con MERCADOPAGO_WEBHOOK_SECRET=test_secret y DOWNLOAD_SIGNING_SECRET=test_dl (y pasá las mismas variables
 * al test) para verificar también la firma de los webhooks.
 */
import { createHmac } from "node:crypto";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const WEBHOOK_SECRET = process.env.MERCADOPAGO_WEBHOOK_SECRET;
const DOWNLOAD_SECRET = process.env.DOWNLOAD_SIGNING_SECRET;

let passed = 0;
let failed = 0;
const results = [];
async function check(name, fn) {
  try {
    await fn();
    passed++;
    results.push(`  ✓ ${name}`);
  } catch (err) {
    failed++;
    results.push(`  ✗ ${name}\n      ${String(err.message).split("\n")[0]}`);
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const consoleErrors = [];
page.on("pageerror", (e) => consoleErrors.push(e.message));
page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));

/* ───────── Navegación y páginas ───────── */
await check("Todas las páginas principales responden 200", async () => {
  const paths = ["/", "/plantillas", "/plantillas/web-para-inmobiliarias", "/categorias/tiendas-online", "/categorias/landing-pages", "/categorias/negocios", "/categorias/portfolios", "/categorias/servicios-profesionales", "/nosotros", "/contacto", "/preguntas-frecuentes", "/licencia", "/reembolsos", "/arrepentimiento", "/privacidad", "/terminos", "/carrito", "/checkout", "/demo/web-para-restaurantes", "/sitemap.xml", "/robots.txt"];
  for (const p of paths) {
    const res = await page.request.get(BASE + p);
    assert(res.status() === 200, `${p} → ${res.status()}`);
  }
});

await check("Ruta inexistente devuelve 404", async () => {
  const res = await page.goto(BASE + "/esto-no-existe");
  assert(res.status() === 404, `status ${res.status()}`);
  await page.getByText("Acá no hay").waitFor();
});

await check("Home en español, precios en pesos y botón de arrepentimiento visible", async () => {
  await page.goto(BASE + "/");
  const lang = await page.locator("html").getAttribute("lang");
  assert(lang === "es-AR", `lang=${lang}`);
  await page.getByRole("heading", { level: 1 }).filter({ hasText: "Webs profesionales" }).waitFor();
  const html = await page.content();
  assert(/\$\s?\d{1,3}(\.\d{3})+/.test(html), "no se encontró un precio en formato $ 129.000");
  assert(await page.getByRole("link", { name: "Botón de arrepentimiento" }).first().isVisible(), "botón de arrepentimiento no visible en la primera pantalla");
  assert(await page.getByRole("link", { name: /Defensa de las y los Consumidores/ }).count() > 0, "falta el enlace a Defensa del Consumidor");
});

await check("La navegación lleva al catálogo", async () => {
  await page.goto(BASE + "/");
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Plantillas" }).click();
  await page.waitForURL(/\/plantillas$/);
  await page.getByRole("heading", { level: 1 }).waitFor();
});

/* ───────── Buscador ───────── */
await check("El buscador encuentra una plantilla y la abre", async () => {
  await page.goto(BASE + "/");
  await page.getByRole("button", { name: "Buscar plantillas" }).click();
  await page.getByRole("dialog", { name: "Buscar plantillas" }).getByLabel("Buscar plantillas").fill("inmobiliaria");
  await page.getByRole("option").first().waitFor();
  const first = await page.getByRole("option").first().innerText();
  assert(first.includes("Inmobiliarias"), `primer resultado: ${first}`);
  await page.keyboard.press("Enter");
  await page.waitForURL(/\/plantillas\/web-para-inmobiliarias/);
});

/* ───────── Catálogo ───────── */
const countText = async () => (await page.locator("p[aria-live=polite]").first().innerText()).trim();
await check("Filtro por rubro", async () => {
  await page.goto(BASE + "/plantillas");
  await page.getByRole("group", { name: "Filtrar por rubro" }).getByRole("button", { name: "Negocios locales" }).click();
  await page.waitForURL(/rubro=negocios/);
  assert((await countText()).startsWith("4 "), `"${await countText()}"`);
});
await check("Búsqueda en el catálogo", async () => {
  await page.goto(BASE + "/plantillas");
  await page.getByPlaceholder("Buscar plantillas").fill("portfolio");
  await page.waitForURL(/q=portfolio/);
  const t = await countText();
  assert(/^\d+ plantillas? para/.test(t) && !t.startsWith("0"), t);
});
await check("Orden por menor precio", async () => {
  await page.goto(BASE + "/plantillas?orden=price-asc&plataforma=framer", { waitUntil: "networkidle" });
  const first = await page.locator("article").first().innerText();
  assert(first.includes("Gratis"), "la primera debería ser la gratuita");
});
await check("Estado vacío del catálogo", async () => {
  await page.goto(BASE + "/plantillas?q=zzzxxyy");
  await page.getByText("No hay plantillas con estos filtros.").waitFor();
});

/* ───────── Carrito ───────── */
await check("Agregar con licencia Estudio abre el carrito con el precio correcto", async () => {
  await page.goto(BASE + "/plantillas/web-para-restaurantes");
  await page.locator("label", { hasText: "Estudio" }).first().click();
  await page.getByRole("button", { name: /Agregar al carrito/ }).click();
  const drawer = page.getByRole("dialog", { name: "Carrito de compras" });
  await drawer.getByText("Web para Restaurantes").first().waitFor();
  const text = (await drawer.innerText()).replace(/\s/g, " ");
  assert(/\$\s229\.000/.test(text), "no aparece $ 229.000");
});
await check("El carrito persiste y suma dos productos", async () => {
  await page.goto(BASE + "/plantillas/web-para-agencias");
  await page.getByRole("button", { name: /Agregar al carrito/ }).click();
  await page.goto(BASE + "/carrito");
  await page.getByText("Resumen").waitFor();
  const summary = (await page.locator("aside").innerText()).replace(/\s/g, " ");
  assert(/\$\s358\.000/.test(summary), `total esperado $ 358.000 (229.000 + 129.000): ${summary}`);
  assert((await page.getByRole("button", { name: /Abrir carrito, 2 productos/ }).count()) === 1, "el contador debería ser 2");
});
await check("Cambiar licencia y quitar productos actualiza el carrito", async () => {
  await page.goto(BASE + "/carrito");
  await page.locator("main").getByLabel("Licencia para Web para Restaurantes").selectOption("standard");
  await page.locator("aside").getByText(/228\.000/).waitFor();
  await page.locator("main").getByRole("button", { name: "Quitar Web para Agencias" }).click();
  await page.locator("aside").getByText(/99\.000/).first().waitFor();
});
await check("Los productos 'Próximamente' no se pueden agregar", async () => {
  await page.goto(BASE + "/plantillas/tienda-de-ropa");
  assert(await page.getByRole("button", { name: "Próximamente" }).isDisabled(), "el botón debería estar deshabilitado");
});

/* ───────── Checkout (sin pagos simulados) ───────── */
await check("El checkout muestra 'pagos no habilitados' y el botón deshabilitado", async () => {
  await page.goto(BASE + "/checkout");
  await page.getByText("Los pagos todavía no están habilitados").first().waitFor();
  assert(await page.getByRole("button", { name: /Pagos todavía no habilitados|Pagar/ }).isDisabled(), "sin credenciales el botón debe estar deshabilitado");
});
const post = (path, data, headers = {}) => page.request.post(BASE + path, { data, headers });
await check("API de checkout: 503 sin credenciales de Mercado Pago (no se cobra nada)", async () => {
  const res = await post("/api/checkout", { items: [{ slug: "web-para-agencias", license: "studio" }], acceptTerms: true });
  const body = await res.json();
  assert(res.status() === 503 && body.code === "PAYMENTS_NOT_CONFIGURED", `${res.status()} ${JSON.stringify(body)}`);
  assert(body.order.total === 299000 && body.order.currency === "ARS", `total del servidor: ${JSON.stringify(body.order)}`);
});
await check("API de checkout: rechaza productos o licencias inválidas (422)", async () => {
  const res = await post("/api/checkout", { items: [{ slug: "tienda-de-ropa", license: "studio" }], acceptTerms: true });
  assert(res.status() === 422, `status ${res.status()}`);
});
await check("API de checkout: exige aceptar los términos (400)", async () => {
  const res = await post("/api/checkout", { items: [{ slug: "web-para-agencias", license: "standard" }] });
  assert(res.status() === 400, `status ${res.status()}`);
});
await check("API de checkout: ignora precios enviados por el navegador", async () => {
  const res = await post("/api/checkout", { items: [{ slug: "web-para-agencias", license: "standard", price: 1 }], acceptTerms: true });
  const body = await res.json();
  assert(body.order?.total === 129000, `el total debería ser 129000: ${JSON.stringify(body)}`);
});
await check("API de checkout: plantilla gratis sin entregas configuradas responde 503", async () => {
  const res = await post("/api/checkout", { items: [{ slug: "portfolio-gratis", license: "standard" }], email: "test@example.com", acceptTerms: true });
  const body = await res.json();
  assert(res.status() === 503 && body.code === "DELIVERY_NOT_CONFIGURED", `${res.status()} ${JSON.stringify(body)}`);
});
await check("API de checkout: bloquea pedidos de otros sitios (403)", async () => {
  const res = await post("/api/checkout", { items: [{ slug: "web-para-agencias", license: "standard" }], acceptTerms: true }, { Origin: "https://evil.example" });
  assert(res.status() === 403, `status ${res.status()}`);
});
await check("La página de resultado nunca confirma un pago no verificado", async () => {
  await page.goto(BASE + "/checkout/resultado?payment_id=123456789&status=approved&collection_status=approved");
  await page.getByText("No hay ningún pago para confirmar.").waitFor();
});

/* ───────── Contacto y arrepentimiento ───────── */
await check("El formulario de contacto valida los campos", async () => {
  await page.goto(BASE + "/contacto");
  await page.getByRole("button", { name: "Enviar mensaje" }).click();
  await page.getByText("Ingresá tu nombre").waitFor();
});
await check("El formulario de contacto envía (email, registro local en desarrollo o 503 en producción sin proveedor)", async () => {
  const res = await post("/api/contact", { name: "Prueba", email: "test@example.com", topic: "Consulta antes de comprar", message: "Hola, esto es una prueba automática." });
  const body = await res.json();
  assert((res.status() === 200 && body.ok) || (res.status() === 503 && body.code === "CONTACT_NOT_CONFIGURED"), `${res.status()} ${JSON.stringify(body)}`);
});
await check("Botón de arrepentimiento: valida y genera código (o 503 sin proveedor en producción)", async () => {
  const bad = await post("/api/arrepentimiento", { name: "", email: "x" });
  assert(bad.status() === 400, `validación: ${bad.status()}`);
  const res = await post("/api/arrepentimiento", { name: "Prueba Test", email: "test@example.com", orderId: "PL-20261127-ABC123" });
  const body = await res.json();
  assert((res.status() === 200 && /^ARR-\d{8}-[A-Z0-9]{6}$/.test(body.code)) || (res.status() === 503 && body.code === "NOT_CONFIGURED"), `${res.status()} ${JSON.stringify(body)}`);
});

/* ───────── Webhook de Mercado Pago ───────── */
await check("Webhook: rechaza notificaciones sin firma válida", async () => {
  const res = await page.request.post(BASE + "/api/webhooks/mercadopago?type=payment&data.id=123", { data: { type: "payment", data: { id: "123" } }, headers: { "x-signature": "ts=1,v1=abc", "x-request-id": "r1" } });
  assert([401, 503].includes(res.status()), `status ${res.status()}`);
});
if (WEBHOOK_SECRET) {
  await check("Webhook: acepta una notificación firmada correctamente (firma verificada)", async () => {
    const dataId = "123456";
    const requestId = "req-smoke-1";
    const ts = String(Math.floor(Date.now() / 1000));
    const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`;
    const v1 = createHmac("sha256", WEBHOOK_SECRET).update(manifest).digest("hex");
    const res = await page.request.post(`${BASE}/api/webhooks/mercadopago?type=payment&data.id=${dataId}`, {
      data: { type: "payment", data: { id: dataId } },
      headers: { "x-signature": `ts=${ts},v1=${v1}`, "x-request-id": requestId },
    });
    // La firma pasa; sin credenciales de Mercado Pago la consulta del pago falla (502) — nunca 401.
    assert(res.status() !== 401, `la firma debería verificarse, status ${res.status()}`);
  });
}

/* ───────── Demos ───────── */
await check("Demo restaurante (NOIR): carga dentro de la tienda, con su carta y el aviso de compra", async () => {
  const res = await page.goto(BASE + "/demos/web-para-restaurantes/", { waitUntil: "networkidle" });
  assert(res.ok(), `status ${res.status()}`);
  assert(/NOIR/.test(await page.locator("h1").innerText()), "sin el h1 de NOIR");
  await page.getByRole("tab", { name: /Postres/ }).click();
  await page.locator("#menu-panel").getByText("Volcán de chocolate 70%").waitFor();
  const badge = await page.getByRole("link", { name: "Ver plantilla" }).getAttribute("href");
  assert(badge === "/plantillas/web-para-restaurantes", `aviso: ${badge}`);
  const en = await page.goto(BASE + "/demos/web-para-restaurantes/en/", { waitUntil: "networkidle" });
  assert(en.ok() && (await page.locator("html").getAttribute("lang")) === "en-US", "versión en inglés");
  const old = await page.goto(BASE + "/demo/web-para-restaurantes");
  assert(old.url().includes("/demos/web-para-restaurantes"), "el link viejo no redirige");
});
await check("Demo inmobiliaria: los filtros funcionan", async () => {
  await page.goto(BASE + "/demo/web-para-inmobiliarias");
  await page.locator("#listings").getByRole("button", { name: "En alquiler" }).click();
  const t = await page.locator("#listings p[aria-live=polite]").innerText();
  assert(/^4 propiedades/.test(t), t);
});
await check("Demo: los formularios aclaran que son de demostración", async () => {
  await page.goto(BASE + "/demo/web-para-agencias");
  await page.locator("#brief input[name=name]").fill("Ana");
  await page.locator("#brief input[name=email]").fill("ana@example.com");
  await page.locator("#brief").getByRole("button", { name: "Enviar brief" }).click();
  await page.getByText("Formulario de demo: no se envió nada").waitFor();
});

/* ───────── Móvil ───────── */
// ── Entregas alojadas en la tienda (links firmados) ──
const dlToken = (payload) => {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const mac = createHmac("sha256", DOWNLOAD_SECRET).update(data).digest("base64url");
  return `${data}.${mac}`;
};
await check("Entrega: sin link firmado no se descarga nada", async () => {
  const res = await page.request.get(BASE + "/api/descargas?t=abc.def");
  assert([403, 503].includes(res.status()), `status ${res.status()}`);
});
if (DOWNLOAD_SECRET) {
  await check("Entrega: un link firmado descarga el .zip de Web para Restaurantes", async () => {
    const exp = Math.floor(Date.now() / 1000) + 3600;
    const res = await page.request.get(BASE + "/api/descargas?t=" + dlToken({ o: "TEST", s: "web-para-restaurantes", f: "plantilla", e: exp }));
    assert(res.status() === 200, `status ${res.status()}`);
    assert(res.headers()["content-type"] === "application/zip", res.headers()["content-type"]);
    assert(/attachment; filename="web-para-restaurantes-v[\d.]+\.zip"/.test(res.headers()["content-disposition"]), res.headers()["content-disposition"]);
    const body = await res.body();
    assert(body.length > 1_000_000 && body.subarray(0, 2).toString() === "PK", "no es un .zip válido");
  });
  await check("Entrega: los links adulterados o vencidos se rechazan", async () => {
    const good = dlToken({ o: "TEST", s: "web-para-restaurantes", f: "plantilla", e: Math.floor(Date.now() / 1000) + 3600 });
    const tampered = good.replace(/^./, (c) => (c === "e" ? "f" : "e"));
    assert((await page.request.get(BASE + "/api/descargas?t=" + tampered)).status() === 403, "acepta un token adulterado");
    const expired = dlToken({ o: "TEST", s: "web-para-restaurantes", f: "plantilla", e: Math.floor(Date.now() / 1000) - 10 });
    const r = await page.request.get(BASE + "/api/descargas?t=" + expired);
    assert(r.status() === 403 && /venció/.test(await r.text()), "acepta un link vencido");
  });
}

const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const m = await mobile.newPage();
await check("Móvil: el menú abre y no hay scroll horizontal en páginas clave", async () => {
  for (const p of ["/", "/plantillas", "/plantillas/web-para-agencias", "/checkout", "/contacto", "/arrepentimiento", "/demo/tienda-de-ropa"]) {
    await m.goto(BASE + p);
    const overflow = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert(overflow <= 1, `${p} se desborda ${overflow}px`);
  }
  await m.goto(BASE + "/");
  await m.getByRole("button", { name: "Abrir menú" }).click();
  await m.locator("#mobile-menu").getByRole("link", { name: "Preguntas" }).click();
  await m.waitForURL(/\/preguntas-frecuentes$/);
});

await check("Sin errores de JavaScript", async () => {
  const relevant = consoleErrors.filter((e) => !/Failed to load resource: the server responded with a status of (4|5)\d\d/.test(e));
  assert(relevant.length === 0, relevant.slice(0, 3).join(" | "));
});

await browser.close();
console.log(`\nTest E2E contra ${BASE}\n`);
console.log(results.join("\n"));
console.log(`\n${passed} pasaron, ${failed} fallaron`);
process.exit(failed ? 1 : 0);
