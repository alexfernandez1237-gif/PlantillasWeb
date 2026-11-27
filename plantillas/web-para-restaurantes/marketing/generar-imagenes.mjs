/**
 * Genera las 12 imágenes de venta (§10.3 del plan) a partir de la demo compilada.
 *
 *   npm run build && npm start            (demo en http://localhost:4300)
 *   node marketing/generar-imagenes.mjs   → marketing/imagenes/*.jpg
 *
 * Requiere Playwright con Chromium y sharp (ya está en devDependencies).
 */
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "marketing", "imagenes");
const SHOTS = path.join(ROOT, "marketing", ".capturas");
const BASE = process.env.BASE_URL || "http://localhost:4300";
mkdirSync(OUT, { recursive: true });
mkdirSync(SHOTS, { recursive: true });

const font = (p) => `data:font/woff2;base64,${readFileSync(path.join(ROOT, "node_modules", p)).toString("base64")}`;
const FONTS = `
@font-face { font-family: Bodoni; src: url(${font("@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-opsz-normal.woff2")}) format("woff2"); font-weight: 400 900; }
@font-face { font-family: Bodoni; font-style: italic; src: url(${font("@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-opsz-italic.woff2")}) format("woff2"); font-weight: 400 900; }
@font-face { font-family: Jost; src: url(${font("@fontsource-variable/jost/files/jost-latin-wght-normal.woff2")}) format("woff2"); font-weight: 100 900; }
`;
const C = { ink: "#141414", paper: "#F5F1EA", graphite: "#252525", gold: "#B99A64" };
const W = 1600;
const H = 1200;

const browser = await chromium.launch();
const reveal = async (p) =>
  p.evaluate(async () => {
    document.querySelectorAll("[data-reveal]").forEach((e) => e.classList.add("is-in"));
    document.querySelectorAll('img[loading="lazy"]').forEach((i) => (i.loading = "eager"));
    for (let y = 0; y < document.body.scrollHeight; y += 700) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 90));
    }
    window.scrollTo(0, 0);
  });

async function capture(name, url, { width = 1440, height = 900, mobile = false, full = false, scale = 1, setup } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, isMobile: mobile, hasTouch: mobile });
  const p = await ctx.newPage();
  await p.goto(`${BASE}${url}`, { waitUntil: "networkidle" });
  await reveal(p);
  await p.waitForLoadState("networkidle");
  await p.waitForTimeout(2600);
  if (setup) await setup(p);
  const file = path.join(SHOTS, `${name}.png`);
  await p.screenshot({ path: file, fullPage: full });
  await ctx.close();
  return file;
}
const dataUrl = (file) => `data:image/png;base64,${readFileSync(file).toString("base64")}`;

async function render(name, body, css = "") {
  const p = await browser.newPage({ viewport: { width: W, height: H } });
  await p.setContent(
    `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
    *{box-sizing:border-box;margin:0;padding:0} body{width:${W}px;height:${H}px;overflow:hidden;background:${C.ink};color:${C.paper};font-family:Jost,Arial,sans-serif}
    .eyebrow{font-size:15px;letter-spacing:.32em;text-transform:uppercase;color:${C.gold}}
    .display{font-family:Bodoni,Georgia,serif;font-weight:400;line-height:1.02}
    .brand{position:absolute;left:72px;bottom:56px;font-size:14px;letter-spacing:.28em;text-transform:uppercase;color:rgba(245,241,234,.55)}
    .num{position:absolute;right:72px;bottom:56px;font-family:Bodoni,serif;font-style:italic;color:${C.gold};font-size:20px}
    .browser{background:#0d0d0d;border-radius:14px;overflow:hidden;box-shadow:0 40px 90px -30px rgba(0,0,0,.8),0 0 0 1px rgba(255,255,255,.08)}
    .browser .bar{height:38px;display:flex;align-items:center;gap:8px;padding:0 16px;background:#1d1d1d}
    .browser .bar i{width:11px;height:11px;border-radius:50%;background:#3a3a3a;display:block}
    .browser img{display:block;width:100%}
    .phone{border-radius:46px;padding:12px;background:#0b0b0b;box-shadow:0 40px 90px -30px rgba(0,0,0,.85),0 0 0 2px #2b2b2b}
    .phone img{display:block;width:100%;border-radius:34px}
    .tablet{border-radius:34px;padding:16px;background:#0b0b0b;box-shadow:0 40px 90px -30px rgba(0,0,0,.85),0 0 0 2px #2b2b2b}
    .tablet img{display:block;width:100%;border-radius:18px}
    ${css}</style></head><body>${body}</body></html>`,
    { waitUntil: "load" },
  );
  await p.evaluate(() => document.fonts.ready);
  const buf = await p.screenshot();
  await sharp(buf).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(OUT, `${name}.jpg`));
  await p.close();
  console.log(`✓ ${name}.jpg`);
}

/** Recorta una captura larga en una imagen 1600×1200 con la página reducida en columnas. */
async function fullPageSheet(name, file, title, subtitle, n) {
  const meta = await sharp(file).metadata();
  const cols = meta.width > 1000 ? 3 : 5;
  const colW = Math.floor((W - 144 - (cols - 1) * 24) / cols);
  const scale = colW / meta.width;
  const colH = H - 300;
  const segH = Math.floor(colH / scale);
  const parts = [];
  for (let i = 0; i < cols; i++) {
    const top = i * segH;
    if (top >= meta.height) break;
    const h = Math.min(segH, meta.height - top);
    const buf = await sharp(file).extract({ left: 0, top, width: meta.width, height: h }).resize({ width: colW }).png().toBuffer();
    parts.push(`data:image/png;base64,${buf.toString("base64")}`);
  }
  await render(
    name,
    `<div style="padding:64px 72px 0"><p class="eyebrow">${subtitle}</p><h1 class="display" style="font-size:54px;margin-top:14px">${title}</h1></div>
     <div style="position:absolute;left:72px;right:72px;top:220px;display:flex;gap:24px">${parts.map((src) => `<img src="${src}" style="width:${colW}px;border-radius:6px;box-shadow:0 0 0 1px rgba(255,255,255,.08)">`).join("")}</div>
     <p class="brand">Web para Restaurantes · Plinto</p><p class="num">${n}</p>`,
  );
}

// ── Capturas base ──────────────────────────────────────────────────────────
const homeDesktop = await capture("home-desktop", "/", { full: true });
const homeMobile = await capture("home-mobile", "/", { width: 390, height: 844, mobile: true, full: true });
const menuMobile = await capture("menu-mobile", "/menu/", { width: 390, height: 844, mobile: true, full: true });
const homeEn = await capture("home-en", "/en/", { full: true });
const heroDesktop = await capture("hero-desktop", "/", { scale: 1 });
const heroMobile = await capture("hero-mobile", "/", { width: 390, height: 844, mobile: true, scale: 2 });
const heroTablet = await capture("hero-tablet", "/", { width: 820, height: 1180, scale: 1.4 });
const menuDetail = await capture("menu-detail", "/", {
  scale: 1.5,
  setup: async (p) => {
    await p.locator("#carta").scrollIntoViewIfNeeded();
    await p.getByRole("tab", { name: /Principales/ }).click();
    await p.locator("#plato-ojo-de-bife").getByRole("button", { name: /Agregar/ }).click();
    await p.locator("#plato-salmon").getByRole("button", { name: /Agregar/ }).click();
    await p.evaluate(() => {
      const top = document.getElementById("menu-panel").getBoundingClientRect().top + window.scrollY - 190;
      window.scrollTo({ top, behavior: "instant" });
    });
    await p.locator("#plato-ojo-de-bife").hover();
    await p.waitForTimeout(900);
  },
});
const reservationDetail = await capture("reservation-detail", "/", {
  scale: 1.5,
  setup: async (p) => {
    const form = p.locator("#reservas form");
    const d = new Date();
    d.setDate(d.getDate() + 3);
    while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
    await form.locator("input[type=date]").fill(d.toISOString().slice(0, 10));
    await form.getByLabel("Nombre y apellido").fill("Ana Pérez");
    await form.getByLabel("Email").fill("ana@example.com");
    await form.getByLabel("Teléfono").fill("+54 11 5555-5555");
    await form.locator("select").first().selectOption("21:30");
    await form.locator("select").nth(1).selectOption("4");
    await form.getByRole("button", { name: /Enviar solicitud/ }).click();
    await p.waitForTimeout(600);
    await p.locator("#reservas [role=status]").evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 160, behavior: "instant" }));
    await p.mouse.move(10, 10);
    await p.waitForTimeout(500);
  },
});

// ── 01 Portada ─────────────────────────────────────────────────────────────
await render(
  "01-portada",
  `<div style="position:absolute;inset:0;background:radial-gradient(90% 70% at 80% 10%,#2a2622,${C.ink} 70%)"></div>
   <div style="position:absolute;left:72px;top:96px;width:560px">
     <p class="eyebrow">Plantilla premium · Next.js</p>
     <h1 class="display" style="font-size:104px;margin-top:26px">Web para<br><em>Restaurantes</em></h1>
     <p style="margin-top:30px;font-size:22px;line-height:1.55;color:rgba(245,241,234,.75)">Carta interactiva, reservas con horarios reales y carta QR para las mesas. En español e inglés.</p>
     <div style="margin-top:42px;display:flex;gap:14px;flex-wrap:wrap">${["Abierto ahora", "Tu selección", "Maridajes", "Carta QR"].map((t) => `<span style="border:1px solid rgba(185,154,100,.6);color:${C.gold};padding:10px 18px;font-size:15px;letter-spacing:.08em">${t}</span>`).join("")}</div>
   </div>
   <div class="browser" style="position:absolute;left:690px;top:150px;width:860px"><div class="bar"><i></i><i></i><i></i></div><img src="${dataUrl(heroDesktop)}"></div>
   <div class="phone" style="position:absolute;left:1210px;top:520px;width:300px"><img src="${dataUrl(heroMobile)}"></div>
   <p class="brand">Plinto · Demo: NOIR Restaurant (ficticio)</p>`,
);

// ── 02–05 Páginas completas ────────────────────────────────────────────────
await fullPageSheet("02-pagina-completa-escritorio", homeDesktop, "Una página que se recorre como una película.", "Inicio · escritorio", "02");
await fullPageSheet("03-pagina-completa-celular", homeMobile, "Una composición propia para el celular.", "Inicio · celular", "03");
await fullPageSheet("04-carta-digital-qr", menuMobile, "La carta del QR de las mesas, siempre al día.", "Carta digital · /menu/", "04");
await fullPageSheet("05-version-en-ingles", homeEn, "Bilingual out of the box.", "Versión en inglés · /en/", "05");

// ── 06–08 Mockups ──────────────────────────────────────────────────────────
await render(
  "06-mockup-escritorio",
  `<div style="position:absolute;inset:0;background:linear-gradient(160deg,#2b2621,${C.ink} 60%)"></div>
   <div style="position:absolute;left:72px;top:64px"><p class="eyebrow">Escritorio</p><h1 class="display" style="font-size:48px;margin-top:12px">Hero cinematográfico, tipografía editorial.</h1></div>
   <div class="browser" style="position:absolute;left:150px;top:210px;width:1300px"><div class="bar"><i></i><i></i><i></i></div><img src="${dataUrl(heroDesktop)}"></div>
   <p class="num">06</p>`,
);
await render(
  "07-mockup-tablet",
  `<div style="position:absolute;inset:0;background:${C.paper}"></div>
   <div style="position:absolute;left:72px;top:96px;width:560px;color:${C.ink}"><p class="eyebrow" style="color:#7a6440">Tablet</p><h1 class="display" style="font-size:64px;margin-top:20px">Se reorganiza en cada pantalla.</h1><p style="margin-top:24px;font-size:20px;line-height:1.6;color:rgba(20,20,20,.7)">Probada en 390, 810, 1200 y 1440 px, y en monitores grandes.</p></div>
   <div class="tablet" style="position:absolute;left:760px;top:70px;width:740px"><img src="${dataUrl(heroTablet)}"></div>
   <p class="num">07</p>`,
);
await render(
  "08-mockup-celular",
  `<div style="position:absolute;inset:0;background:radial-gradient(70% 60% at 30% 30%,#2a2622,${C.ink})"></div>
   <div class="phone" style="position:absolute;left:180px;top:90px;width:340px;transform:rotate(-4deg)"><img src="${dataUrl(heroMobile)}"></div>
   <div style="position:absolute;left:640px;top:220px;width:820px"><p class="eyebrow">Celular</p><h1 class="display" style="font-size:72px;margin-top:20px">Reservar, llamar o escribir: <em>a un toque.</em></h1><p style="margin-top:28px;font-size:22px;line-height:1.6;color:rgba(245,241,234,.75)">Barra fija de reserva, menú a pantalla completa, galería deslizable y foto del hero pensada para pantalla vertical.</p></div>
   <p class="num">08</p>`,
);

// ── 09–10 Detalles de componentes ──────────────────────────────────────────
await render(
  "09-detalle-carta",
  `<div style="position:absolute;left:72px;top:64px"><p class="eyebrow">Carta interactiva</p><h1 class="display" style="font-size:48px;margin-top:12px">Filtros por dieta, maridajes y “Tu selección”.</h1></div>
   <div class="browser" style="position:absolute;left:72px;right:72px;top:200px"><div class="bar"><i></i><i></i><i></i></div><img src="${dataUrl(menuDetail)}"></div>
   <p class="num">09</p>`,
);
await render(
  "10-detalle-reservas",
  `<div style="position:absolute;inset:0;background:${C.paper}"></div>
   <div style="position:absolute;left:72px;top:64px;color:${C.ink}"><p class="eyebrow" style="color:#7a6440">Reservas</p><h1 class="display" style="font-size:48px;margin-top:12px">Solo horarios reales. Nunca una reserva simulada.</h1></div>
   <div class="browser" style="position:absolute;left:72px;right:72px;top:200px"><div class="bar"><i></i><i></i><i></i></div><img src="${dataUrl(reservationDetail)}"></div>
   <p class="num">10</p>`,
);

// ── 11 Qué incluye ─────────────────────────────────────────────────────────
const items = [
  ["Sitio completo", "Inicio con 9 secciones, carta QR, tarjetas QR, privacidad y 404"],
  ["Bilingüe", "Español e inglés, con hreflang. También funciona con un solo idioma"],
  ["Un archivo de configuración", "Marca, colores, fotos, horarios, carta, precios y textos"],
  ["Reservas", "WhatsApp, email o webhook (Formspree, Google Sheets, Make, Zapier)"],
  ["SEO", "schema.org/Restaurant, sitemap, Open Graph y favicon automáticos"],
  ["Rendimiento", "Exportación estática, WebP responsive, Lighthouse 97 en escritorio"],
  ["Accesibilidad", "Teclado, foco visible, contraste AA, movimiento reducido"],
  ["Documentación", "Guía de personalización (MD + PDF) y kit para el cliente"],
  ["Calidad", "38 pruebas automáticas de punta a punta"],
];
await render(
  "11-que-incluye",
  `<div style="position:absolute;left:72px;top:72px"><p class="eyebrow">Qué incluye</p><h1 class="display" style="font-size:60px;margin-top:14px">Todo para publicar en un día.</h1></div>
   <div style="position:absolute;left:72px;right:72px;top:250px;display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid rgba(245,241,234,.14)">
   ${items.map(([t, d], i) => `<div style="padding:34px 30px 34px 0;border-bottom:1px solid rgba(245,241,234,.14)"><p style="font-family:Bodoni,serif;font-style:italic;color:${C.gold};font-size:22px">${String(i + 1).padStart(2, "0")}</p><p class="display" style="font-size:30px;margin-top:10px">${t}</p><p style="margin-top:10px;font-size:17px;line-height:1.55;color:rgba(245,241,234,.7)">${d}</p></div>`).join("")}
   </div><p class="num">11</p>`,
);

// ── 12 Comparativa de licencias ────────────────────────────────────────────
const prices = (() => {
  try {
    const src = readFileSync(path.resolve(ROOT, "../../web/src/data/prices.ts"), "utf8");
    const m = src.match(/"web-para-restaurantes":\s*\{\s*standard:\s*(\d+),\s*studio:\s*(\d+)/);
    return m ? [Number(m[1]), Number(m[2])] : null;
  } catch {
    return null;
  }
})();
const ars = (n) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n);
const rows = [
  ["Sitios web", "1 (tuyo o de un cliente)", "Ilimitados para clientes"],
  ["Personas del equipo", "1", "Hasta 5"],
  ["Uso comercial y cambios", "✓", "✓"],
  ["Actualizaciones", "Gratis", "Gratis"],
  ["Kit de entrega al cliente", "✓", "✓ para cada cliente"],
];
await render(
  "12-licencias",
  `<div style="position:absolute;inset:0;background:${C.paper};color:${C.ink}"></div>
   <div style="position:absolute;left:72px;top:72px;color:${C.ink}"><p class="eyebrow" style="color:#7a6440">Licencias</p><h1 class="display" style="font-size:60px;margin-top:14px">Elegí cómo la vas a usar.</h1></div>
   <table style="position:absolute;left:72px;right:72px;top:260px;width:calc(100% - 144px);border-collapse:collapse;color:${C.ink};font-size:21px">
     <tr><th></th>${["Estándar", "Estudio"].map((n, i) => `<th style="text-align:left;padding:0 0 26px"><span class="display" style="font-size:40px">${n}</span>${prices ? `<br><span style="font-family:Bodoni,serif;font-size:30px;color:#7a6440">${ars(prices[i])}</span>` : ""}</th>`).join("")}</tr>
     ${rows.map((r) => `<tr>${r.map((c, i) => `<td style="padding:20px 0;border-top:1px solid rgba(20,20,20,.15);${i === 0 ? "color:rgba(20,20,20,.65)" : ""}">${c}</td>`).join("")}</tr>`).join("")}
   </table>
   <p style="position:absolute;left:72px;bottom:56px;font-size:15px;color:rgba(20,20,20,.6)">Precios finales en pesos argentinos. Pago único.</p><p class="num">12</p>`,
);

await browser.close();
writeFileSync(path.join(OUT, "LEEME.txt"), "Imágenes de venta generadas con marketing/generar-imagenes.mjs a partir de la demo (NOIR Restaurant, ficticio).\n");
