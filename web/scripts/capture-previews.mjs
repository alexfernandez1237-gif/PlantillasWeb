#!/usr/bin/env node
/**
 * Generates product screenshots from the live demos.
 *
 *   1. Start the store:   npm run dev   (or npm run build && npm start)
 *   2. Run:               npm run previews            # all products with a demo
 *                         npm run previews -- norte    # only some slugs
 *
 * Output: public/previews/<slug>/*.webp and src/data/previews.json (manifest read by the UI).
 * Env: PREVIEW_BASE_URL (default http://localhost:3000)
 *
 * Requires Playwright with Chromium (`npx playwright install chromium` if missing) and sharp
 * (installed with Next.js).
 */
import { createRequire } from "node:module";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

let chromium, sharp;
try {
  ({ chromium } = require("playwright"));
} catch {
  console.error("Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium");
  process.exit(1);
}
try {
  sharp = require("sharp");
} catch {
  console.error("sharp is not available. Run: npm i -D sharp");
  process.exit(1);
}

const BASE = (process.env.PREVIEW_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const onlySlugs = process.argv.slice(2);
const manifestPath = path.join(root, "src/data/previews.json");

// Discover slugs that have a demo by reading the registry source (keeps this script dependency-free).
const registrySrc = await readFile(path.join(root, "src/components/demo/registry.ts"), "utf8");
const block = registrySrc.slice(registrySrc.indexOf("export const demos"));
const slugs = [...block.matchAll(/^\s+"?([a-z0-9-]+)"?\s*[:,]/gm)].map((m) => m[1]).filter((s) => s !== "Record");
// Plantillas de código con demo propia (demoUrl en data/products.ts, compilada en public/demos/<slug>/).
const productsSrc = await readFile(path.join(root, "src/data/products.ts"), "utf8");
const externalDemos = Object.fromEntries(
  [...productsSrc.matchAll(/slug: "([a-z0-9-]+)",[\s\S]*?(?=\n  \{\n    slug:|\n\];)/g)]
    .map((m) => [m[1], m[0].match(/demoUrl: "([^"]+)"/)?.[1]])
    .filter(([, url]) => url),
);
// Demos publicadas aparte (apps con servidor): PREVIEW_URL_<SLUG>=https://… (ej. PREVIEW_URL_PLATAFORMA_PARA_GIMNASIOS).
for (const [k, v] of Object.entries(process.env)) {
  if (!k.startsWith("PREVIEW_URL_") || !v) continue;
  externalDemos[k.slice(12).toLowerCase().replace(/_/g, "-")] = v;
}
for (const s of Object.keys(externalDemos)) if (!slugs.includes(s)) slugs.push(s);
const targets = onlySlugs.length ? slugs.filter((s) => onlySlugs.includes(s)) : slugs;

const manifest = JSON.parse(await readFile(manifestPath, "utf8").catch(() => "{}"));
const browser = await chromium.launch();

async function prepare(page, url) {
  // Demos de código: sin el aviso de compra, con las animaciones de entrada ya resueltas.
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem("store-badge", "off");
    } catch {}
  });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.querySelectorAll("[data-reveal]").forEach((e) => e.classList.add("is-in")));
  if (await page.locator("#inicio").count()) await page.waitForTimeout(2600);
  await page.addStyleTag({ content: "*,*::before,*::after{animation-play-state:paused!important;transition:none!important;caret-color:transparent!important}" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
}

/** Guarda la captura con un hash en el nombre (evita que el optimizador de imágenes sirva una versión vieja). */
async function save(buffer, slug, name, width) {
  const dir = path.join(root, "public/previews", slug);
  await mkdir(dir, { recursive: true });
  const { data, info } = await sharp(buffer).resize({ width, withoutEnlargement: true }).webp({ quality: 80, effort: 5 }).toBuffer({ resolveWithObject: true });
  const hash = createHash("sha1").update(data).digest("hex").slice(0, 8);
  for (const old of await readdir(dir)) if (old === `${name}.webp` || old.startsWith(`${name}-`)) await rm(path.join(dir, old));
  await writeFile(path.join(dir, `${name}-${hash}.webp`), data);
  return { src: `/previews/${slug}/${name}-${hash}.webp`, width: info.width, height: info.height };
}

for (const slug of targets) {
  const ext = externalDemos[slug];
  const url = ext ? (/^https?:\/\//.test(ext) ? ext : `${BASE}${ext}`) : `${BASE}/demo/${slug}?capture=1`;
  process.stdout.write(`• ${slug} … `);
  try {
    // Desktop
    const desk = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 });
    await prepare(desk, url);
    const hero = await save(await desk.screenshot(), slug, "desktop", 2160);
    const gallery = [{ ...hero, label: "Inicio — computadora" }];
    const total = await desk.evaluate(() => document.documentElement.scrollHeight);
    const stops = [0.33, 0.62].map((f) => Math.round((total - 900) * f));
    for (const [i, y] of stops.entries()) {
      await desk.evaluate((top) => window.scrollTo(0, top), y);
      await desk.waitForTimeout(300);
      const shot = await save(await desk.screenshot(), slug, `section-${i + 1}`, 2160);
      gallery.push({ ...shot, label: `Secciones — computadora (${i + 1})` });
    }
    await desk.close();

    // Mobile
    const mob = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await prepare(mob, url);
    const mobile = await save(await mob.screenshot(), slug, "mobile", 780);
    await mob.close();
    gallery.push({ ...mobile, label: "Inicio — celular" });

    // Imágenes de referencia de la plantilla (plantillas/<slug>/marketing/imagenes), si existen.
    const refDir = path.resolve(root, "..", "plantillas", slug, "marketing", "imagenes");
    // Cada plantilla puede definir sus imágenes de referencia en marketing/imagenes/referencias.json.
    const custom = JSON.parse(await readFile(path.join(refDir, "referencias.json"), "utf8").catch(() => "null"));
    const refs = custom ?? [
      ["09-detalle-carta.jpg", "Carta interactiva"],
      ["10-detalle-reservas.jpg", "Reservas con horarios reales"],
      ["04-carta-digital-qr.jpg", "Carta digital para QR"],
      ["08-mockup-celular.jpg", "Mockup en el teléfono"],
      ["07-mockup-tablet.jpg", "Mockup en tablet"],
      ["11-que-incluye.jpg", "Qué incluye"],
    ];
    for (const [file, label] of refs) {
      const src = path.join(refDir, file);
      const buf = await readFile(src).catch(() => null);
      if (!buf) continue;
      const shot = await save(buf, slug, `ref-${file.slice(0, 2)}`, 1600);
      gallery.push({ ...shot, label, kind: "showcase" });
    }

    manifest[slug] = {
      desktop: { ...hero, label: "Inicio — computadora" },
      mobile: { ...mobile, label: "Inicio — celular", kind: "mobile" },
      gallery: gallery.map((g) => (g.label === "Inicio — celular" ? { ...g, kind: "mobile" } : g)),
    };
    console.log("ok");
  } catch (err) {
    console.log("failed:", err.message);
  }
}

await browser.close();
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
console.log(`\nManifest updated: ${path.relative(root, manifestPath)} (${Object.keys(manifest).length} products)`);
