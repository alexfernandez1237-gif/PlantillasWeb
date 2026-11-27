/**
 * Servidor estático mínimo para ver la versión compilada (/out) en tu computadora.
 *   npm run build && npm start      → http://localhost:4300
 * Para publicar, subí la carpeta /out a tu hosting: no hace falta este servidor.
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..", "out");
const port = Number(process.env.PORT || 4300);
const base = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".svg": "image/svg+xml", ".png": "image/png",
  ".webp": "image/webp", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff",
};

async function resolveFile(urlPath) {
  let p = decodeURIComponent(urlPath.split("?")[0]);
  if (base && p.startsWith(base)) p = p.slice(base.length) || "/";
  const file = path.join(root, p);
  if (!file.startsWith(root)) return null;
  try {
    const s = await stat(file);
    if (s.isDirectory()) {
      const index = path.join(file, "index.html");
      await stat(index);
      return index;
    }
    return file;
  } catch {
    return null;
  }
}

createServer(async (req, res) => {
  const url = req.url || "/";
  const pathname = url.split("?")[0];
  if (!pathname.endsWith("/") && !path.extname(pathname)) {
    const dir = await resolveFile(`${pathname}/`);
    if (dir) {
      res.writeHead(308, { Location: `${pathname}/${url.slice(pathname.length)}` });
      return res.end();
    }
  }
  const file = await resolveFile(url);
  if (!file) {
    res.writeHead(404, { "Content-Type": types[".html"] });
    return res.end(await readFile(path.join(root, "404.html")).catch(() => "404"));
  }
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
  res.end(await readFile(file));
}).listen(port, () => console.log(`Sitio compilado en http://localhost:${port}${base}/`));
