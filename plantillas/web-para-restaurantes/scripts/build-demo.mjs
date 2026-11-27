/**
 * (Mantenimiento) Compila la DEMO COMERCIAL y la copia a la tienda (web/public/demos/…).
 *   node scripts/build-demo.mjs
 *
 * La demo se diferencia del proyecto master en que:
 *  - se publica en /demos/web-para-restaurantes (basePath);
 *  - muestra el aviso "Ver plantilla" con el link a la ficha (NEXT_PUBLIC_STORE_URL);
 *  - usa menos tamaños de imagen para pesar menos.
 * Al terminar, regenera las imágenes completas del master.
 */
import { execSync } from "node:child_process";
import { cpSync, rmSync, existsSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const slug = "web-para-restaurantes";
const basePath = `/demos/${slug}`;
const storeSite = (process.env.STORE_SITE_URL || "https://plinto.com.ar").replace(/\/$/, "");
const target = path.resolve(root, "../../web/public/demos", slug);
const run = (cmd, env = {}) => execSync(cmd, { cwd: root, stdio: "inherit", env: { ...process.env, ...env } });

rmSync(path.join(root, "public/images"), { recursive: true, force: true });
run("node scripts/optimize-images.mjs --all", { IMAGE_WIDTHS: "480,960,1600,2400" });
run("npx next build", {
  NEXT_PUBLIC_BASE_PATH: basePath,
  NEXT_PUBLIC_SITE_URL: `${storeSite}${basePath}`,
  NEXT_PUBLIC_STORE_URL: `/plantillas/${slug}`,
});
run("node scripts/postbuild.mjs");

rmSync(target, { recursive: true, force: true });
cpSync(path.join(root, "out"), target, { recursive: true });
console.log(`✓ Demo copiada a ${path.relative(root, target)}`);

// Restaurar el master
rmSync(path.join(root, "public/images"), { recursive: true, force: true });
run("node scripts/optimize-images.mjs --all");
if (existsSync(path.join(root, "out"))) rmSync(path.join(root, "out"), { recursive: true, force: true });
console.log("✓ Imágenes del master restauradas. Corré `npm run build` para volver a compilar el master.");
