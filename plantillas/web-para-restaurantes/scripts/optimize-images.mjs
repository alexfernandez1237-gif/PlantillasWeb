/**
 * Optimiza las fotos de /photos y las deja listas para la web.
 *
 *   npm run images          → procesa solo las fotos nuevas o modificadas
 *   npm run images -- --all → vuelve a procesar todas
 *
 * Para cada foto genera WebP en varios anchos (public/images/<nombre>-<ancho>.webp)
 * y escribe src/generated/images.json (medidas) e images-blur.json (placeholder borroso del hero).
 * Se ejecuta solo antes de `npm run build` y de `npm run dev`.
 */
import { readdir, mkdir, stat, writeFile, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "photos");
const OUT = path.join(ROOT, "public", "images");
const MANIFEST = path.join(ROOT, "src", "generated", "images.json");
const BLUR_MANIFEST = path.join(ROOT, "src", "generated", "images-blur.json");

/** Anchos generados. Deben coincidir con images.deviceSizes + images.imageSizes de next.config.ts. */
export const WIDTHS = process.env.IMAGE_WIDTHS
  ? process.env.IMAGE_WIDTHS.split(",").map(Number).filter(Boolean)
  : [320, 480, 640, 960, 1280, 1600, 1920, 2400];
const QUALITY = 72;
const force = process.argv.includes("--all");

const files = (await readdir(SRC)).filter((f) => /\.(jpe?g|png|webp|avif|tiff?)$/i.test(f)).sort();
await mkdir(OUT, { recursive: true });
await mkdir(path.dirname(MANIFEST), { recursive: true });

let previous = {};
if (existsSync(MANIFEST) && existsSync(BLUR_MANIFEST)) {
  try {
    const dims = JSON.parse(await readFile(MANIFEST, "utf8"));
    const blurs = JSON.parse(await readFile(BLUR_MANIFEST, "utf8"));
    for (const [k, v] of Object.entries(dims)) previous[k] = { ...v, blur: blurs[k] };
  } catch {
    previous = {};
  }
}

const manifest = {};
let processed = 0;

for (const file of files) {
  const name = file.replace(/\.[^.]+$/, "").toLowerCase();
  if (!/^[a-z0-9-]+$/.test(name)) {
    console.warn(`  ! "${file}": usá solo minúsculas, números y guiones en el nombre. Se omite.`);
    continue;
  }
  const input = path.join(SRC, file);
  const { mtimeMs } = await stat(input);
  const prev = previous[name];
  const upToDate =
    !force &&
    prev &&
    prev.mtime === Math.round(mtimeMs) &&
    prev.widths.every((w) => WIDTHS.includes(w) || w === Math.max(...prev.widths)) &&
    prev.widths.every((w) => existsSync(path.join(OUT, `${name}-${w}.webp`)));

  if (upToDate) {
    manifest[name] = prev;
    continue;
  }

  const image = sharp(input).rotate();
  const meta = await image.metadata();
  const srcWidth = meta.autoOrient?.width ?? meta.width;
  const srcHeight = meta.autoOrient?.height ?? meta.height;
  const widths = WIDTHS.filter((w) => w <= srcWidth);
  if (!widths.length || widths[widths.length - 1] < srcWidth) widths.push(Math.min(srcWidth, 2400));
  const unique = [...new Set(widths)].sort((a, b) => a - b);

  for (const w of unique) {
    await sharp(input)
      .rotate()
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 5 })
      .toFile(path.join(OUT, `${name}-${w}.webp`));
  }
  const blur = await sharp(input).rotate().resize({ width: 16 }).blur(1.2).webp({ quality: 40 }).toBuffer();

  manifest[name] = {
    width: srcWidth,
    height: srcHeight,
    widths: unique,
    blur: `data:image/webp;base64,${blur.toString("base64")}`,
    mtime: Math.round(mtimeMs),
  };
  processed++;
  console.log(`  ✓ ${name} (${srcWidth}×${srcHeight}) → ${unique.join(", ")}`);
}

const dims = Object.fromEntries(Object.entries(manifest).map(([k, { blur, ...rest }]) => [k, rest]));
const blurs = Object.fromEntries(Object.entries(manifest).map(([k, v]) => [k, v.blur]));
await writeFile(MANIFEST, JSON.stringify(dims, null, 2) + "\n");
await writeFile(BLUR_MANIFEST, JSON.stringify(blurs, null, 2) + "\n");
console.log(`Imágenes: ${processed} procesadas, ${files.length - processed} sin cambios. Manifiesto: src/generated/images.json`);
