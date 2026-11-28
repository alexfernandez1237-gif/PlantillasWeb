/**
 * Genera las 12 imágenes de venta (§10.3 del plan) a partir de la app levantada con la demo.
 *
 *   npm run build && npm start          (o npm run dev)
 *   BASE_URL=http://localhost:3000 node marketing/generar-imagenes.mjs   → marketing/imagenes/*.jpg
 *
 * Requiere Playwright con Chromium. Usa sharp (dependencia del proyecto).
 */
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "marketing", "imagenes");
const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
mkdirSync(OUT, { recursive: true });

const font = (p) => `data:font/woff2;base64,${readFileSync(path.join(ROOT, "node_modules", p)).toString("base64")}`;
const CSS = `
@font-face { font-family: Archivo; src: url(${font("@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2")}) format("woff2"); font-weight: 100 900; font-stretch: 62% 125%; }
* { box-sizing: border-box; margin: 0; }
body { width: 1600px; height: 1200px; background: #111; color: #f5f5f5; font-family: Archivo, sans-serif; overflow: hidden; }
.d { font-weight: 800; font-stretch: 125%; letter-spacing: -0.02em; line-height: .95; }
.e { font-size: 15px; letter-spacing: .14em; text-transform: uppercase; color: #c6ff3d; font-family: monospace; }
.a { color: #c6ff3d; }
.shot { border-radius: 18px; box-shadow: 0 40px 120px -30px rgba(198,255,61,.35), 0 0 0 1px rgba(255,255,255,.08); display: block; }
.phone { border-radius: 44px; padding: 12px; background: #050505; box-shadow: 0 0 0 2px #2a2a2a, 0 40px 100px -20px rgba(0,0,0,.8); }
.phone img { border-radius: 34px; display: block; }
.grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px); background-size: 56px 56px; mask-image: radial-gradient(ellipse at center, black, transparent 75%); }
`;
const b64 = (buf) => `data:image/png;base64,${buf.toString("base64")}`;

const browser = await chromium.launch();
async function shoot(ctx, url, { w = 1440, h = 900, full = false, before } = {}) {
  const page = await ctx.newPage();
  await page.setViewportSize({ width: w, height: h });
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  if (before) await before(page);
  await page.addStyleTag({ content: "nextjs-portal{display:none!important} *{transition:none!important}" });
  await page.waitForTimeout(700);
  const buf = await page.screenshot({ fullPage: full });
  await page.close();
  return buf;
}
async function compose(name, html) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1200 } });
  await page.setContent(`<!doctype html><html><head><style>${CSS}</style></head><body>${html}</body></html>`, { waitUntil: "load" });
  await page.waitForTimeout(300);
  const buf = await page.screenshot();
  await page.close();
  await sharp(buf).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(OUT, name));
  console.log("✓", name);
}
async function demoLogin(role) {
  const ctx = await browser.newContext({ deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto(BASE + "/demo");
  await page.getByRole("button", { name: `Entrar como ${role}` }).click();
  await page.waitForURL(/\/(app|admin)/, { timeout: 60000 });
  await page.close();
  return ctx;
}

const pub = await browser.newContext({ deviceScaleFactor: 2 });
const member = await demoLogin("socio");
const admin = await demoLogin("administrador");

const home = await shoot(pub, "/");
const homeFull = await shoot(pub, "/", { full: true, before: async (p) => { for (let y = 0; y < 14000; y += 800) { await p.evaluate((t) => scrollTo(0, t), y); await p.waitForTimeout(60); } await p.evaluate(() => scrollTo(0, 0)); } });
const plans = await shoot(pub, "/membresias", { w: 820, h: 1180 });
const appHome = await shoot(member, "/app", { w: 390, h: 844 });
const appProgress = await shoot(member, "/app/progreso", { w: 390, h: 844 });
const appWeight = await shoot(member, "/app/peso", { w: 390, h: 844 });
const progressDesk = await shoot(member, "/app/progreso");
const exercise = await shoot(member, "/app/ejercicios", { before: async (p) => { await p.getByText("Sentadilla con barra").first().click(); await p.waitForURL(/ejercicios\/.+/); await p.waitForLoadState("networkidle"); } });
const workout = await shoot(member, "/app/entrenar", {
  w: 390,
  h: 844,
  before: async (p) => {
    if (!/entrenar\/[0-9a-f-]{36}/.test(p.url())) {
      await p.getByRole("button", { name: "Empezar" }).first().click();
      await p.waitForURL(/entrenar\/[0-9a-f-]{36}$/);
    }
    await p.getByLabel("Repeticiones serie 1").first().fill("8");
    await p.getByRole("button", { name: "Completar serie 1" }).first().click();
    await p.waitForTimeout(2500);
  },
});
const adminDash = await shoot(admin, "/admin");
const brand = await shoot(admin, "/admin/marca", { before: async (p) => { await p.getByRole("button", { name: "Ember" }).click(); } });
const full = await sharp(homeFull).resize({ width: 1600 }).toBuffer();

await compose("01-portada.jpg", `<div class="grid"></div>
  <div style="position:absolute;left:90px;top:110px;width:620px">
    <p class="e">Plantilla de código · Next.js + PostgreSQL</p>
    <h1 class="d" style="font-size:96px;margin-top:26px">Plataforma para <span class="a">Gimnasios</span></h1>
    <p style="font-size:26px;margin-top:28px;color:#bbb;line-height:1.4">Sitio, membresías con Mercado Pago, app del socio con rutinas y progreso, y panel de gestión. Todo en uno.</p>
  </div>
  <img class="shot" src="${b64(home)}" style="position:absolute;right:-180px;top:150px;width:1000px">
  <div class="phone" style="position:absolute;right:120px;top:430px;width:300px"><img src="${b64(appHome)}" style="width:276px"></div>
  <p style="position:absolute;left:90px;bottom:80px;color:#888;font-size:18px">Demo con datos ficticios: APEX FITNESS</p>`);
await compose("02-pagina-completa-escritorio.jpg", `<div style="padding:60px 0 0 200px"><img class="shot" src="${b64(await sharp(full).extract({ left: 0, top: 0, width: 1600, height: Math.min(4200, (await sharp(full).metadata()).height) }).resize({ width: 1200 }).toBuffer())}" style="width:1200px"></div>`);
await compose("03-app-del-socio-celular.jpg", `<div class="grid"></div><p class="e" style="position:absolute;left:90px;top:70px">App del socio · celular primero</p>
  ${[appHome, appWeight, appProgress].map((b, i) => `<div class="phone" style="position:absolute;left:${120 + i * 470}px;top:${170 + (i === 1 ? -30 : 20)}px;width:400px"><img src="${b64(b)}" style="width:376px"></div>`).join("")}`);
await compose("04-panel-de-gestion.jpg", `<p class="e" style="position:absolute;left:90px;top:70px">Panel de gestión</p><img class="shot" src="${b64(adminDash)}" style="position:absolute;left:90px;top:130px;width:1420px">`);
await compose("05-mapa-muscular.jpg", `<p class="e" style="position:absolute;left:90px;top:70px">Qué músculos trabaja cada ejercicio</p><img class="shot" src="${b64(exercise)}" style="position:absolute;left:90px;top:130px;width:1420px">`);
await compose("06-mockup-escritorio.jpg", `<div class="grid"></div><div style="position:absolute;left:150px;top:160px;width:1300px;padding:22px 22px 0;background:#2b2b2b;border-radius:28px 28px 0 0"><img src="${b64(home)}" style="width:100%;display:block;border-radius:8px 8px 0 0"></div><div style="position:absolute;left:70px;top:974px;width:1460px;height:34px;background:linear-gradient(#3a3a3a,#1d1d1d);border-radius:0 0 30px 30px"></div>`);
await compose("07-mockup-tablet.jpg", `<div class="grid"></div><div style="position:absolute;left:470px;top:70px;width:660px;padding:20px;background:#0a0a0a;border-radius:42px;box-shadow:0 0 0 2px #2a2a2a"><img src="${b64(plans)}" style="width:100%;display:block;border-radius:24px;max-height:1020px;object-fit:cover;object-position:top"></div>`);
await compose("08-mockup-celular.jpg", `<div class="grid"></div><div class="phone" style="position:absolute;left:590px;top:80px;width:420px"><img src="${b64(appHome)}" style="width:396px"></div>`);
await compose("09-modo-entrenamiento.jpg", `<div class="grid"></div><div style="position:absolute;left:110px;top:200px;width:620px"><p class="e">Modo entrenamiento</p><h2 class="d" style="font-size:64px;margin-top:20px">Cada serie, <span class="a">medida.</span></h2><p style="font-size:24px;margin-top:24px;color:#bbb;line-height:1.45">Temporizador de descanso, lo que hiciste la última vez, 1RM estimado y calculadora de discos. Cada serie se guarda al instante.</p></div><div class="phone" style="position:absolute;left:900px;top:90px;width:420px"><img src="${b64(workout)}" style="width:396px"></div>`);
await compose("10-progreso.jpg", `<p class="e" style="position:absolute;left:90px;top:70px">Progreso, récords y constancia</p><img class="shot" src="${b64(progressDesk)}" style="position:absolute;left:90px;top:130px;width:1420px">`);
const items = ["Sitio comercial editable sin código", "Membresías mensual, trimestral y anual", "Cobro con Mercado Pago (webhook firmado)", "App del socio instalable", "61 ejercicios con mapa muscular y animación", "Asistente y constructor de rutinas", "Modo entrenamiento con temporizador", "Peso, medidas, composición y objetivos", "Fotos de progreso privadas", "Reservas de clases con cupo real", "Turnos con entrenadores", "Check-in con credencial QR", "Panel con métricas comerciales", "Multi-gimnasio con datos aislados", "Pruebas automatizadas y documentación"];
await compose("11-que-incluye.jpg", `<div style="padding:90px"><p class="e">Qué incluye</p><h2 class="d" style="font-size:72px;margin-top:22px">Todo lo que un gimnasio <span class="a">necesita.</span></h2>
  <ul style="list-style:none;padding:0;margin-top:56px;columns:2;column-gap:60px;font-size:27px;line-height:1.9">${items.map((i) => `<li><span class="a">✓</span> ${i}</li>`).join("")}</ul></div>`);
await compose("12-licencias.jpg", `<div style="padding:90px"><p class="e">Licencias</p><h2 class="d" style="font-size:72px;margin-top:22px">Elegí cómo la vas a usar.</h2>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:60px">
  ${[["Estándar", "Para tu gimnasio o el de un cliente", ["1 gimnasio en producción", "Varias sedes con la misma marca", "Código completo y editable", "Actualizaciones gratis", "Kit de entrega al cliente"]], ["Estudio", "Para agencias y desarrolladores", ["Gimnasios ilimitados (tus clientes)", "Modo multi-gimnasio", "Hasta 5 personas del equipo", "Actualizaciones gratis", "Kit de entrega para cada cliente"]]].map(([t, s, l], i) => `<div style="border-radius:28px;padding:48px;background:#1c1c1c;border:2px solid ${i ? "#c6ff3d" : "#2c2c2c"}"><p class="d" style="font-size:52px">${t}</p><p style="color:#999;font-size:22px;margin-top:12px">${s}</p><ul style="list-style:none;padding:0;margin-top:34px;font-size:25px;line-height:1.9">${l.map((x) => `<li><span class="a">✓</span> ${x}</li>`).join("")}</ul></div>`).join("")}
  </div></div>`);
await sharp(brand).resize({ width: 1600 }).jpeg({ quality: 84 }).toFile(path.join(OUT, "extra-rebrand.jpg"));
writeFileSync(path.join(OUT, "LEEME.txt"), "Imágenes de venta generadas con marketing/generar-imagenes.mjs a partir de la demo (datos ficticios).\nLas fotos de fondo de la demo son de Unsplash: ver LICENCIAS-DE-TERCEROS.md.\n");
await browser.close();
