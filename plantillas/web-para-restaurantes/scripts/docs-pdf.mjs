/**
 * (Mantenimiento) Genera los PDF de la documentación a partir de los .md.
 *   node scripts/docs-pdf.mjs
 * Requiere conexión a npm (usa `marked` vía npx) y Playwright con Chromium.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const root = path.resolve(import.meta.dirname, "..");
const docs = [
  ["docs/PERSONALIZACION.md", "docs/Guia-de-personalizacion.pdf"],
  ["docs/KIT-CLIENTE.md", "docs/Kit-para-el-cliente.pdf"],
];

const css = `
@page { size: A4; margin: 18mm 16mm; }
body { font-family: "Helvetica Neue", Arial, sans-serif; color: #141414; font-size: 10.5pt; line-height: 1.55; }
h1 { font-family: Georgia, serif; font-weight: 400; font-size: 26pt; border-bottom: 2px solid #B99A64; padding-bottom: 8pt; margin-top: 0; }
h2 { font-family: Georgia, serif; font-weight: 400; font-size: 16pt; margin-top: 22pt; color: #141414; page-break-after: avoid; }
h3 { font-size: 11.5pt; margin-top: 14pt; page-break-after: avoid; }
code { background: #f1ede5; padding: 1px 4px; border-radius: 3px; font-size: 9pt; }
pre { background: #141414; color: #F5F1EA; padding: 10pt 12pt; border-radius: 4px; font-size: 8.5pt; line-height: 1.45; white-space: pre-wrap; page-break-inside: avoid; }
pre code { background: none; padding: 0; color: inherit; }
table { border-collapse: collapse; width: 100%; margin: 8pt 0; font-size: 9.5pt; page-break-inside: avoid; }
th, td { border-bottom: 1px solid #ddd6c8; padding: 5pt 6pt; text-align: left; vertical-align: top; }
th { background: #F5F1EA; }
blockquote { border-left: 3px solid #B99A64; margin: 10pt 0; padding: 2pt 12pt; color: #3a3a3a; background: #faf8f4; }
a { color: #6f5a35; }
hr { border: 0; border-top: 1px solid #ddd6c8; margin: 18pt 0; }
`;

const tmp = mkdtempSync(path.join(os.tmpdir(), "docs-"));
const browser = await chromium.launch();
for (const [src, out] of docs) {
  const md = readFileSync(path.join(root, src), "utf8");
  const mdFile = path.join(tmp, "in.md");
  writeFileSync(mdFile, md);
  const html = execFileSync("npx", ["--yes", "marked@14.1.4", "--gfm", "-i", mdFile], { encoding: "utf8" });
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><html lang="es"><head><meta charset="utf-8"><style>${css}</style></head><body>${html}</body></html>`, { waitUntil: "load" });
  await page.pdf({ path: path.join(root, out), format: "A4", printBackground: true, displayHeaderFooter: true, headerTemplate: "<span></span>", footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888">Web para Restaurantes · <span class="pageNumber"></span>/<span class="totalPages"></span></div>', margin: { top: "18mm", bottom: "18mm", left: "16mm", right: "16mm" } });
  await page.close();
  console.log(`✓ ${out}`);
}
await browser.close();
