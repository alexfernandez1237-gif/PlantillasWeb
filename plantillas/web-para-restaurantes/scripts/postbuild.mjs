/**
 * Después de `next build`:
 *  - usa la página 404 con la marca del sitio como out/404.html (la que muestran los hostings);
 *  - borra rutas internas que no tienen que publicarse.
 */
import { copyFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const out = path.resolve(import.meta.dirname, "..", "out");
const branded = path.join(out, "not-found-page", "index.html");
if (existsSync(branded)) {
  await copyFile(branded, path.join(out, "404.html"));
  if (existsSync(path.join(out, "404"))) await copyFile(branded, path.join(out, "404", "index.html"));
}
for (const dir of ["__unused", "_not-found", "not-found-page"]) {
  const target = path.join(out, dir);
  if (existsSync(target)) await rm(target, { recursive: true, force: true });
}
console.log("Sitio listo en /out");
