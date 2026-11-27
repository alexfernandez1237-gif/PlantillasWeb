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
import { mkdir, readFile, writeFile } from "node:fs/promises";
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
const targets = onlySlugs.length ? slugs.filter((s) => onlySlugs.includes(s)) : slugs;

const manifest = JSON.parse(await readFile(manifestPath, "utf8").catch(() => "{}"));
const browser = await chromium.launch();

async function prepare(page, url) {
  await page.goto(url, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "*,*::before,*::after{animation-play-state:paused!important;transition:none!important;caret-color:transparent!important}" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
}

async function save(buffer, slug, name, width) {
  const dir = path.join(root, "public/previews", slug);
  await mkdir(dir, { recursive: true });
  const file = path.join(dir, `${name}.webp`);
  const img = sharp(buffer).resize({ width, withoutEnlargement: true }).webp({ quality: 80, effort: 5 });
  const info = await img.toFile(file);
  return { src: `/previews/${slug}/${name}.webp`, width: info.width, height: info.height };
}

for (const slug of targets) {
  const url = `${BASE}/demo/${slug}?capture=1`;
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

    manifest[slug] = {
      desktop: { ...hero, label: "Inicio — computadora" },
      mobile: { ...mobile, label: "Inicio — celular" },
      gallery,
    };
    console.log("ok");
  } catch (err) {
    console.log("failed:", err.message);
  }
}

await browser.close();
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
console.log(`\nManifest updated: ${path.relative(root, manifestPath)} (${Object.keys(manifest).length} products)`);
