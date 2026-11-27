/**
 * (Mantenimiento) Arma el paquete que recibe el comprador:
 *   npm run package   →  dist/web-para-restaurantes-v<versión>.zip
 *
 * Es el proyecto "master": código fuente, fotos de la demo y documentación.
 * No incluye node_modules, compilaciones, material de venta ni la configuración
 * de la demo comercial (NEXT_PUBLIC_STORE_URL solo se usa al publicar la demo).
 */
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, statSync } from "node:fs";
import os from "node:os";
import { execFileSync } from "node:child_process";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const { name, version } = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
const folder = `${name}-v${version}`;
const dist = path.join(root, "dist");
const staging = mkdtempSync(path.join(os.tmpdir(), "pkg-"));
const target = path.join(staging, folder);

const exclude = new Set(["node_modules", ".next", "out", "dist", "marketing", ".git", "next-env.d.ts", "tsconfig.tsbuildinfo"]);
const excludePaths = ["public/images", "src/generated", "scripts/package.mjs", "scripts/docs-pdf.mjs", "scripts/build-demo.mjs"];

mkdirSync(dist, { recursive: true });

cpSync(root, target, {
  recursive: true,
  filter: (src) => {
    const rel = path.relative(root, src);
    if (!rel) return true;
    if (rel.split(path.sep).some((p) => exclude.has(p))) return false;
    if (excludePaths.some((p) => rel === p || rel.startsWith(p + path.sep))) return false;
    if (/^\.env/.test(path.basename(rel)) || path.basename(rel) === ".DS_Store") return false;
    return true;
  },
});

// Controles del paquete
const config = readFileSync(path.join(target, "restaurant.config.ts"), "utf8");
if (!/demo:\s*true/.test(config)) throw new Error("El master debe salir con demo: true (contenido de ejemplo).");
for (const f of ["README.md", "LICENCIA.md", "LICENCIAS-DE-TERCEROS.md", "CHANGELOG.md", "docs/PERSONALIZACION.md", "docs/KIT-CLIENTE.md"]) {
  if (!existsSync(path.join(target, f))) throw new Error(`Falta ${f} en el paquete.`);
}

const zip = path.join(dist, `${folder}.zip`);
rmSync(zip, { force: true });
execFileSync("zip", ["-r", "-q", "-X", `${folder}.zip`, folder], { cwd: staging });
renameSync(path.join(staging, `${folder}.zip`), zip);
rmSync(staging, { recursive: true, force: true });
console.log(`✓ ${path.relative(root, zip)} (${(statSync(zip).size / 1024 / 1024).toFixed(1)} MB)`);
