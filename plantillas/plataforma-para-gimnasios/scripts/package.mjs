/**
 * (Mantenimiento) Arma el paquete que recibe el comprador:
 *   npm run package   →  dist/plataforma-para-gimnasios-v<versión>.zip
 *
 * Si la tienda está en el mismo repositorio (../../web), además publica la entrega:
 * copia el .zip y la guía a web/private/entregas/<slug>/ y actualiza web/src/data/deliverables.json.
 *
 * Es el proyecto "master": código, fotos de la demo, migraciones y documentación.
 * No incluye node_modules, compilaciones, la base local (.data), material de venta ni variables de entorno.
 */
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import { execFileSync } from "node:child_process";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const { name, version } = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
const folder = `${name}-v${version}`;
const dist = path.join(root, "dist");
const staging = mkdtempSync(path.join(os.tmpdir(), "pkg-"));
const target = path.join(staging, folder);
const exclude = new Set(["node_modules", ".next", ".data", ".lab", "dist", "marketing", ".git", "next-env.d.ts", "tsconfig.tsbuildinfo", "AGENTS.md", "CLAUDE.md"]);
const excludePaths = ["scripts/package.mjs"];

mkdirSync(dist, { recursive: true });
cpSync(root, target, {
  recursive: true,
  filter: (src) => {
    const rel = path.relative(root, src);
    if (!rel) return true;
    if (rel.split(path.sep).some((p) => exclude.has(p))) return false;
    if (excludePaths.includes(rel)) return false;
    const base = path.basename(rel);
    if ((/^\.env/.test(base) && base !== ".env.example") || base === ".DS_Store") return false;
    return true;
  },
});

// Controles del paquete
for (const f of ["README.md", "LICENCIA.md", "LICENCIAS-DE-TERCEROS.md", "CHANGELOG.md", "docs/PERSONALIZACION.md", "docs/KIT-CLIENTE.md", ".env.example", "drizzle/0000_init.sql"]) {
  if (!existsSync(path.join(target, f))) throw new Error(`Falta ${f} en el paquete.`);
}
const envExample = readFileSync(path.join(target, ".env.example"), "utf8");
if (/=(?!\s*$)(?!http:\/\/localhost|apex|on|auto|mailto:)[^\n]*(TOKEN|SECRET|KEY)/i.test(envExample)) throw new Error(".env.example no puede tener valores secretos.");
if (!readFileSync(path.join(target, "CHANGELOG.md"), "utf8").includes(`[${version}]`)) throw new Error(`El CHANGELOG no tiene la versión ${version}.`);

const zip = path.join(dist, `${folder}.zip`);
rmSync(zip, { force: true });
execFileSync("zip", ["-r", "-q", "-X", `${folder}.zip`, folder], { cwd: staging });
renameSync(path.join(staging, `${folder}.zip`), zip);
rmSync(staging, { recursive: true, force: true });
console.log(`✓ ${path.relative(root, zip)} (${(statSync(zip).size / 1024 / 1024).toFixed(1)} MB)`);

// ── Publicar la entrega en la tienda ───────────────────────────────────────
const store = path.resolve(root, "../../web");
if (existsSync(path.join(store, "package.json"))) {
  const slug = name;
  const dir = path.join(store, "private", "entregas", slug);
  mkdirSync(dir, { recursive: true });
  for (const old of readdirSync(dir)) rmSync(path.join(dir, old));
  const zipName = `${folder}.zip`;
  copyFileSync(zip, path.join(dir, zipName));
  const files = [{ id: "plantilla", label: "Descargar la plataforma (.zip)", file: `${slug}/${zipName}`, contentType: "application/zip", bytes: statSync(zip).size }];
  const guide = path.join(root, "docs", "Guia-de-personalizacion.pdf");
  if (existsSync(guide)) {
    copyFileSync(guide, path.join(dir, "Guia-de-personalizacion.pdf"));
    files.push({ id: "guia", label: "Guía de personalización (PDF)", file: `${slug}/Guia-de-personalizacion.pdf`, contentType: "application/pdf", bytes: statSync(guide).size });
  }
  const manifestPath = path.join(store, "src", "data", "deliverables.json");
  const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : {};
  manifest[slug] = { version, updatedAt: new Date().toISOString().slice(0, 10), files };
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`✓ Entrega publicada en la tienda: web/private/entregas/${slug}/ (v${version})`);
}
