import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { getDb, schema as s } from "@/db";
import { storage } from "@/lib/storage";
import { UserError } from "@/server/errors";

/** Guarda una imagen pública del sitio (logo, fotos de secciones) y devuelve su URL. */
export async function saveMedia(tenantId: string, file: File, opts: { maxWidth?: number; alt?: string; format?: "webp" | "png" } = {}) {
  if (file.size > 8 * 1024 * 1024) throw new UserError("La imagen supera los 8 MB.");
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new UserError("Formato no admitido. Usá JPG, PNG o WebP.");
  let out: Buffer;
  let info: { width: number; height: number };
  try {
    const img = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 60_000_000 }).rotate().resize({ width: opts.maxWidth ?? 2000, withoutEnlargement: true });
    const r = await (opts.format === "png" ? img.png() : img.webp({ quality: 80 })).toBuffer({ resolveWithObject: true });
    out = r.data;
    info = r.info;
  } catch {
    throw new UserError("No se pudo leer la imagen.");
  }
  const type = opts.format === "png" ? "image/png" : "image/webp";
  const key = `${tenantId}/public/media/${randomUUID()}.${opts.format ?? "webp"}`;
  await storage().put(key, out, type);
  const db = await getDb();
  const [m] = await db.insert(s.media).values({ tenantId, storageKey: key, contentType: type, width: info.width, height: info.height, alt: opts.alt ?? "" }).returning();
  return `/api/media/${m.id}`;
}
