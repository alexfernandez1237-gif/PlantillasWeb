/**
 * Prueba de punta a punta de la plantilla (sobre la versión compilada).
 *
 *   npm run build
 *   npm start                           (o cualquier servidor estático)
 *   BASE_URL=http://localhost:4300 npm run test:e2e
 *
 * Requiere Playwright (npm i -D playwright && npx playwright install chromium).
 * Las pruebas de reservas asumen el modo demo (demo: true en restaurant.config.ts).
 */
import { createRequire } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  console.error("Falta Playwright: npm i -D playwright && npx playwright install chromium");
  process.exit(1);
}

const BASE = (process.env.BASE_URL || "http://localhost:4300").replace(/\/$/, "");
const OUT = path.resolve(import.meta.dirname, "..", "out");
const results = [];
const errors = [];

async function check(name, fn) {
  try {
    await fn();
    results.push([true, name]);
    console.log(`  ✓ ${name}`);
  } catch (e) {
    results.push([false, name]);
    console.log(`  ✗ ${name}\n      ${String(e.message || e).split("\n")[0]}`);
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

/** Próxima fecha (AAAA-MM-DD) para un día de la semana (0=domingo), con al menos `min` días de anticipación. */
function nextWeekday(day, min = 2) {
  const d = new Date();
  d.setDate(d.getDate() + min);
  while (d.getDay() !== day) d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

const browser = await chromium.launch();

async function page(width = 1440, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, ...opts });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(`${p.url()} → ${e.message}`));
  p.on("console", (m) => {
    if (m.type() === "error" && !/maps\.google|google\.com/.test(m.text())) errors.push(`${p.url()} → ${m.text()}`);
  });
  return p;
}

console.log(`\nPlantilla Web para Restaurantes — pruebas sobre ${BASE}\n`);

// ── Inicio y navegación ─────────────────────────────────────────────────────
const p = await page();
await p.goto(`${BASE}/`, { waitUntil: "networkidle" });

await check("La página de inicio carga con el nombre del restaurante", async () => {
  assert((await p.title()).includes("NOIR"), "título sin NOIR");
  const h1 = await p.locator("h1").innerText();
  assert(/NOIR/.test(h1), "h1 sin el nombre");
  assert((await p.locator("html").getAttribute("lang")) === "es-AR", "lang incorrecto");
});

await check("El hero muestra frase, subtítulo y los dos botones", async () => {
  await p.getByText("Una experiencia más allá del sabor.").first().waitFor();
  assert(await p.locator("#inicio a[href='#reservas']").isVisible(), "falta Reservar");
  assert(await p.locator("#inicio a[href='#carta']").isVisible(), "falta Descubrí la carta");
});

await check("La navegación lleva a cada sección (scroll suave)", async () => {
  for (const id of ["carta", "nosotros", "galeria", "contacto"]) {
    await p.locator(`header nav ul a[href='#${id}']`).click();
    let top = 9999;
    for (let i = 0; i < 30 && Math.abs(top) >= 140; i++) {
      await p.waitForTimeout(150);
      top = await p.locator(`#${id}`).evaluate((el) => el.getBoundingClientRect().top);
    }
    assert(Math.abs(top) < 140, `#${id} no quedó arriba (top=${Math.round(top)})`);
  }
});

await check("El estado 'Abierto/Cerrado' se calcula y se muestra", async () => {
  const txt = await p.locator("#inicio").innerText();
  assert(/abierto ahora|cerrado/i.test(txt), "no hay estado");
});

// ── Carta ───────────────────────────────────────────────────────────────────
await p.locator("#carta").scrollIntoViewIfNeeded();
await check("Las categorías de la carta cambian los platos", async () => {
  await p.getByRole("tab", { name: /Postres/ }).click();
  await p.locator("#menu-panel").getByText("Volcán de chocolate 70%").waitFor();
  assert(!(await p.locator("#menu-panel").getByText("Ojo de bife").count()), "quedaron platos de otra categoría");
  await p.getByRole("tab", { name: /Principales/ }).click();
  await p.locator("#menu-panel").getByText("Ojo de bife madurado 45 días").waitFor();
});

await check("Los tabs se manejan con el teclado (flechas)", async () => {
  await p.getByRole("tab", { name: /Principales/ }).focus();
  await p.keyboard.press("ArrowRight");
  assert((await p.getByRole("tab", { name: /Postres/ }).getAttribute("aria-selected")) === "true", "la flecha no cambió de tab");
  await p.getByRole("tab", { name: /Principales/ }).click();
});

await check("El filtro 'Vegetariano' deja solo platos vegetarianos", async () => {
  await p.getByRole("button", { name: "Vegetariano", exact: true }).click();
  const names = await p.locator("#menu-panel h3").allInnerTexts();
  assert(names.length === 1 && /Risotto/.test(names[0]), `quedaron: ${names.join(", ")}`);
  await p.getByRole("button", { name: "Vegetariano", exact: true }).click();
});

await check("Sin resultados muestra un mensaje y permite quitar filtros", async () => {
  await p.getByRole("tab", { name: /Bebidas/ }).click();
  await p.getByRole("button", { name: "Vegetariano", exact: true }).click();
  await p.getByText("No hay platos con esos filtros").waitFor();
  await p.getByRole("button", { name: "Quitar filtros" }).click();
  await p.locator("#menu-panel").getByText("Negroni ahumado").waitFor();
});

await check("El maridaje sugerido lleva al vino en la carta", async () => {
  await p.getByRole("tab", { name: /Principales/ }).click();
  await p.locator("#plato-ojo-de-bife").getByRole("button", { name: /Maridaje/ }).click();
  await p.locator("#plato-malbec").waitFor();
  assert((await p.getByRole("tab", { name: /Bebidas/ }).getAttribute("aria-selected")) === "true", "no cambió a Bebidas");
});

// ── Tu selección ────────────────────────────────────────────────────────────
await check("'Tu selección': se agregan platos y se calcula el total estimado", async () => {
  await p.locator("#plato-malbec").getByRole("button", { name: /Agregar a tu selección/ }).click();
  await p.getByRole("tab", { name: /Principales/ }).click();
  await p.locator("#plato-ojo-de-bife").getByRole("button", { name: /Agregar a tu selección/ }).click();
  const fab = p.getByRole("button", { name: /Tu selección · 2/ });
  await fab.waitFor();
  await fab.click();
  const dlg = p.locator("dialog[open]");
  await dlg.getByText("Ojo de bife madurado 45 días").waitFor();
  const total = await dlg.getByText(/\$\s?57\.500/).count();
  assert(total === 1, "el total no es $ 57.500");
});

await check("'Sumar a mi reserva' incluye la selección en el formulario", async () => {
  await p.locator("dialog[open]").getByRole("button", { name: "Sumar a mi reserva" }).click();
  await p.getByText("Se incluyen 2 platos de tu selección").waitFor();
});

await check("La selección se guarda al recargar la página", async () => {
  await p.reload({ waitUntil: "networkidle" });
  await p.getByRole("button", { name: /Tu selección · 2/ }).waitFor();
});

await check("Un enlace compartido (?seleccion=) abre la selección", async () => {
  const q = await page();
  await q.goto(`${BASE}/?seleccion=volcan,negroni`, { waitUntil: "networkidle" });
  const dlg = q.locator("dialog[open]");
  await dlg.getByText("Te compartieron esta selección").waitFor();
  await dlg.getByText("Volcán de chocolate 70%").waitFor();
  assert(!q.url().includes("seleccion="), "el parámetro no se limpió de la URL");
  await q.context().close();
});

// ── Galería ─────────────────────────────────────────────────────────────────
await check("La galería se amplía, navega con el teclado y se cierra", async () => {
  await p.locator("#galeria").scrollIntoViewIfNeeded();
  await p.locator("#galeria li button").first().click();
  const dlg = p.locator("dialog[open]");
  await dlg.getByText("1 de 14").waitFor();
  await p.keyboard.press("ArrowRight");
  await dlg.getByText("2 de 14").waitFor();
  await p.keyboard.press("ArrowLeft");
  await p.keyboard.press("ArrowLeft");
  await dlg.getByText("14 de 14").waitFor();
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  assert(!(await p.locator("dialog[open]").count()), "no se cerró");
});

await check("Los filtros de la galería funcionan", async () => {
  await p.locator("#galeria").getByRole("button", { name: "Bebidas", exact: true }).click();
  await p.waitForTimeout(200);
  assert((await p.locator("#galeria li").count()) === 3, "no quedaron 3 bebidas");
  await p.locator("#galeria").getByRole("button", { name: "Todo", exact: true }).click();
});

// ── Reservas ────────────────────────────────────────────────────────────────
const form = p.locator("#reservas form");
await check("El formulario marca los errores al enviarlo vacío", async () => {
  await form.scrollIntoViewIfNeeded();
  await form.getByRole("button", { name: /Enviar solicitud/ }).click();
  await form.getByText("Revisá los campos marcados.").waitFor();
  assert((await form.locator("[aria-invalid='true']").count()) >= 3, "no se marcaron los campos");
});

await check("Un lunes (cerrado) no ofrece horarios", async () => {
  await form.locator("input[type=date]").fill(nextWeekday(1));
  await form.getByText("Ese día el restaurante está cerrado.").waitFor();
  assert(await form.locator("select").first().isDisabled(), "el horario no se deshabilitó");
});

await check("Un viernes ofrece turnos de almuerzo y cena", async () => {
  await form.locator("input[type=date]").fill(nextWeekday(5));
  const opts = await form.locator("select").first().locator("option").allInnerTexts();
  assert(opts.includes("12:30") && opts.includes("20:00"), `horarios: ${opts.join(" ")}`);
  assert(!opts.includes("01:00"), "ofrece horario pasada la última reserva");
});

await check("Valida email y teléfono", async () => {
  await form.getByLabel("Email").fill("mal@email");
  await form.getByLabel("Teléfono").fill("123");
  await form.getByLabel("Teléfono").blur();
  await form.getByText("Revisá el email").waitFor();
  await form.getByText("Escribí un teléfono con código de área.").waitFor();
});

await check("Con datos válidos muestra la confirmación visual (sin simular la reserva)", async () => {
  await p.locator("#galeria").scrollIntoViewIfNeeded();
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: /Tu selección · 2/ }).click();
  await p.locator("dialog[open]").getByRole("button", { name: "Sumar a mi reserva" }).click();
  await form.getByText("Se incluyen 2 platos de tu selección").waitFor();
  await form.getByLabel("Nombre y apellido").fill("Ana Pérez");
  await form.getByLabel("Email").fill("ana@example.com");
  await form.getByLabel("Teléfono").fill("+54 11 5555-5555");
  await form.locator("select").first().selectOption("21:00");
  await form.locator("select").nth(1).selectOption("4");
  await form.locator("textarea").fill("Aniversario");
  await form.getByRole("button", { name: /Enviar solicitud/ }).click();
  const box = p.locator("#reservas [role=status]");
  await box.getByText("Pendiente de confirmación").waitFor();
  await box.getByText("Esta es una demo").waitFor();
  const pre = await box.locator("pre").innerText();
  assert(/Ana Pérez/.test(pre) && /21:00/.test(pre) && /4 personas/.test(pre) && /Ojo de bife/.test(pre), `el mensaje no tiene los datos:\n${pre}`);
  await box.getByRole("button", { name: "Hacer otra solicitud" }).click();
});

await check("'Consultar disponibilidad por WhatsApp' arma el mensaje (vista previa en demo)", async () => {
  const btn = p.locator("#reservas").getByRole("button", { name: /Consultar disponibilidad/ });
  await btn.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await btn.click();
  const dlg = p.locator("dialog[open]");
  await dlg.getByText("Hola, quería consultar disponibilidad").waitFor();
  await dlg.getByRole("button", { name: "Entendido" }).click();
});

await check("'Reservar degustación' completa el comentario del formulario", async () => {
  await p.locator("#carta").getByRole("button", { name: "Reservar degustación" }).click();
  await p.waitForTimeout(800);
  assert((await form.locator("textarea").inputValue()).includes("menú degustación"), "no se completó");
});

// ── Enlaces de contacto ─────────────────────────────────────────────────────
await check("Los enlaces de WhatsApp, teléfono y mapa están bien armados", async () => {
  const wa = await p.locator("#contacto a[href^='https://wa.me/']").first().getAttribute("href");
  assert(/^https:\/\/wa\.me\/5491100000000\?text=/.test(wa), `WhatsApp: ${wa}`);
  const tel = await p.locator("#contacto a[href^='tel:']").first().getAttribute("href");
  assert(tel === "tel:+541100000000", `tel: ${tel}`);
  const dir = await p.locator("#contacto a[href*='google.com/maps/dir']").getAttribute("href");
  assert(dir.includes("destination="), "sin destino");
});

await check("El mapa se carga recién al tocar el botón", async () => {
  assert(!(await p.locator("#contacto iframe").count()), "el mapa cargó antes");
  await p.getByRole("button", { name: "Ver mapa interactivo" }).click();
  const src = await p.locator("#contacto iframe").getAttribute("src");
  assert(src.startsWith("https://www.google.com/maps"), "src del mapa");
});

await check("Las reseñas se recorren con los controles", async () => {
  await p.locator("#resenas").getByRole("button", { name: "Reseña siguiente" }).click();
  await p.locator("#resenas").getByText("02 / 03").waitFor();
  await p.locator("#resenas").getByText("Reseñas de ejemplo").waitFor();
});

await check("Datos estructurados schema.org/Restaurant válidos", async () => {
  const json = JSON.parse(await p.locator("script[type='application/ld+json']").innerText());
  assert(json["@type"] === "Restaurant" && json.openingHoursSpecification.length >= 6 && json.hasMenu.hasMenuSection.length === 4, "JSON-LD incompleto");
});

await check("SEO: descripción, canonical, hreflang, Open Graph y noindex en la demo", async () => {
  const head = await p.evaluate(() => ({
    desc: document.querySelector("meta[name=description]")?.content,
    canonical: document.querySelector("link[rel=canonical]")?.href,
    alt: [...document.querySelectorAll("link[rel=alternate][hreflang]")].map((l) => l.hreflang),
    og: document.querySelector("meta[property='og:image']")?.content,
    robots: document.querySelector("meta[name=robots]")?.content,
  }));
  assert(head.desc && head.canonical && head.og, "faltan metadatos");
  assert(head.alt.includes("en-US") && head.alt.includes("x-default"), "faltan hreflang");
  assert(/noindex/.test(head.robots ?? ""), "la demo debería ser noindex");
});
await p.context().close();

// ── Celular ─────────────────────────────────────────────────────────────────
await check("Celular: el menú hamburguesa abre, navega y se cierra con Escape", async () => {
  const m = await page(390, { isMobile: true, hasTouch: true });
  await m.goto(`${BASE}/`, { waitUntil: "networkidle" });
  const toggle = m.getByRole("button", { name: "Abrir menú" });
  await toggle.click();
  assert((await m.locator("#mobile-nav").isVisible()) === true, "no abrió");
  await m.keyboard.press("Escape");
  await m.waitForTimeout(200);
  assert(!(await m.locator("#mobile-nav").isVisible()), "no cerró con Escape");
  await toggle.click();
  await m.locator("#mobile-nav").getByRole("link", { name: /Galería/ }).click();
  await m.waitForTimeout(900);
  assert(!(await m.locator("#mobile-nav").isVisible()), "no cerró al navegar");
  await m.context().close();
});

await check("Celular: aparece la barra fija de reserva después del hero", async () => {
  const m = await page(390, { isMobile: true, hasTouch: true });
  await m.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await m.evaluate(() => window.scrollTo(0, window.innerHeight * 1.6));
  await m.waitForTimeout(800);
  const box = await m.locator("[data-book-bar] a[href='#reservas']").boundingBox();
  assert(box && box.y > 700 && box.y < 844, "la barra no está visible");
  await m.context().close();
});

await check("Sin desborde horizontal en 360, 390, 768, 1024, 1440 y 1920 px", async () => {
  const bad = [];
  for (const w of [360, 390, 768, 1024, 1440, 1920]) {
    const q = await page(w);
    for (const u of ["/", "/en/", "/menu/", "/privacy/", "/qr/"]) {
      await q.goto(`${BASE}${u}`, { waitUntil: "load" });
      const sw = await q.evaluate(() => document.documentElement.scrollWidth);
      if (sw > w + 1) bad.push(`${w}px ${u} (${sw})`);
    }
    await q.context().close();
  }
  assert(!bad.length, bad.join(", "));
});

// ── Otras páginas ───────────────────────────────────────────────────────────
await check("Versión en inglés: textos, idioma y precios", async () => {
  const q = await page();
  await q.goto(`${BASE}/en/`, { waitUntil: "networkidle" });
  assert((await q.locator("html").getAttribute("lang")) === "en-US", "lang");
  await q.getByText("An experience beyond taste.").first().waitFor();
  await q.getByRole("tab", { name: /Main Courses/ }).waitFor();
  await q.locator("#menu-panel").getByText(/\$19,500/).first().waitFor();
  await q.context().close();
});

await check("Carta digital para QR: categorías, filtro e impresión", async () => {
  const q = await page(390, { isMobile: true });
  await q.goto(`${BASE}/menu/`, { waitUntil: "networkidle" });
  assert((await q.locator("section[id^='cat-']").count()) === 4, "faltan categorías");
  await q.getByRole("button", { name: "Sin TACC" }).click();
  assert(!(await q.getByText("Tagliatelle de ragú de ossobuco").count()), "el filtro no funcionó");
  await q.getByRole("button", { name: /Imprimir carta/ }).waitFor();
  await q.context().close();
});

await check("Tarjetas QR imprimibles con el enlace a la carta", async () => {
  const q = await page();
  await q.goto(`${BASE}/qr/`, { waitUntil: "networkidle" });
  assert((await q.locator("svg path").count()) >= 6, "no hay QR");
  await q.getByText(/\/menu\//).first().waitFor();
  await q.context().close();
});

await check("Política de privacidad", async () => {
  const q = await page();
  const r = await q.goto(`${BASE}/privacy/`, { waitUntil: "networkidle" });
  assert(r.ok(), "no carga");
  await q.getByRole("heading", { name: "Política de privacidad" }).waitFor();
  await q.context().close();
});

await check("Todos los enlaces internos e imágenes existen (sin enlaces rotos)", async () => {
  const q = await page();
  const toVisit = ["/", "/en/", "/menu/", "/en/menu/", "/privacy/", "/en/privacy/", "/qr/"];
  const urls = new Set();
  for (const u of toVisit) {
    await q.goto(`${BASE}${u}`, { waitUntil: "load" });
    const found = await q.evaluate(() => [
      ...[...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")),
      ...[...document.querySelectorAll("img[src], source[srcset], img[srcset]")].flatMap((i) =>
        [i.getAttribute("src"), ...(i.getAttribute("srcset") || "").split(",").map((s) => s.trim().split(" ")[0])].filter(Boolean),
      ),
      ...[...document.querySelectorAll("link[rel=icon], meta[property='og:image']")].map((l) => l.getAttribute("href") || l.getAttribute("content")),
    ]);
    for (const h of found) {
      if (!h || h.startsWith("#") || h.startsWith("mailto:") || h.startsWith("tel:") || h.startsWith("data:")) continue;
      const abs = new URL(h, `${BASE}${u}`);
      if (abs.origin !== new URL(BASE).origin && !abs.href.startsWith(BASE)) continue;
      abs.hash = "";
      urls.add(abs.pathname + abs.search);
    }
  }
  const broken = [];
  for (const u of urls) {
    const res = await q.request.get(new URL(u.replace(/\?.*$/, ""), BASE).href);
    if (!res.ok()) broken.push(`${u} (${res.status()})`);
  }
  assert(!broken.length, `rotos: ${broken.join(", ")}`);
  await q.context().close();
});

await check("Página 404 con la marca del sitio", async () => {
  const ctx = await browser.newContext();
  const q = await ctx.newPage();
  const r = await q.goto(`${BASE}/esta-pagina-no-existe/`, { waitUntil: "networkidle" });
  assert(r.status() === 404, `status ${r.status()}`);
  await q.getByRole("heading", { name: "Esta mesa no existe." }).waitFor();
  await ctx.close();
});

await check("Archivos estáticos: 404, sitemap, robots, favicon y OG", async () => {
  for (const f of ["404.html", "sitemap.xml", "robots.txt", "icon.png", "og.png"]) assert(existsSync(path.join(OUT, f)), `falta out/${f}`);
  const sitemap = readFileSync(path.join(OUT, "sitemap.xml"), "utf8");
  assert(sitemap.includes("/en/menu/"), "el sitemap no incluye las páginas en inglés");
});

await check("Sin errores de JavaScript en consola", async () => {
  assert(!errors.length, errors.slice(0, 3).join(" | "));
});

await browser.close();
const failed = results.filter(([ok]) => !ok).length;
console.log(`\n${results.length - failed} pasaron, ${failed} fallaron\n`);
process.exit(failed ? 1 : 0);
