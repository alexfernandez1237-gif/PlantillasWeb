import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { existsSync } from "node:fs";
import path from "node:path";
import deliverables from "@/data/deliverables.json";
import { site } from "@/data/site";
import { env } from "./env";

/**
 * Entregas alojadas en la propia tienda (plantillas de código).
 *
 * Los archivos viven en web/private/entregas/<slug>/ (fuera de /public: nadie los puede
 * bajar con una URL directa). Se publican con `npm run package` desde la plantilla, que
 * también actualiza src/data/deliverables.json.
 *
 * Después de un pago APROBADO se generan links firmados (HMAC con DOWNLOAD_SIGNING_SECRET)
 * que vencen a los DOWNLOAD_LINK_DAYS días (30 por defecto).
 */

export interface DeliverableFile {
  id: string;
  label: string;
  file: string;
  contentType: string;
  bytes?: number;
}

interface Deliverable {
  version: string;
  updatedAt: string;
  files: DeliverableFile[];
}

const manifest = deliverables as Record<string, Deliverable>;
export const ENTREGAS_DIR = path.join(process.cwd(), "private", "entregas");

export function localDeliverable(slug: string): Deliverable | null {
  const entry = manifest[slug];
  if (!entry?.files?.length) return null;
  return entry.files.every((f) => existsSync(filePath(f))) ? entry : null;
}

export function filePath(f: DeliverableFile): string {
  const resolved = path.resolve(ENTREGAS_DIR, f.file);
  if (!resolved.startsWith(ENTREGAS_DIR + path.sep)) throw new Error("Ruta de entrega inválida");
  return resolved;
}

export function downloadsConfigured(): boolean {
  return !!env.downloadSecret();
}

interface TokenPayload {
  /** Pedido */
  o: string;
  /** Plantilla */
  s: string;
  /** Archivo (id) */
  f: string;
  /** Vencimiento (segundos UNIX) */
  e: number;
}

const b64 = (buf: Buffer | string) => Buffer.from(buf).toString("base64url");

function sign(data: string, secret: string): string {
  return b64(createHmac("sha256", secret).update(data).digest());
}

export function signDownload(payload: TokenPayload): string {
  const secret = env.downloadSecret();
  if (!secret) throw new Error("Falta DOWNLOAD_SIGNING_SECRET");
  const data = b64(JSON.stringify(payload));
  return `${data}.${sign(data, secret)}`;
}

export type VerifyResult = { ok: true; payload: TokenPayload } | { ok: false; reason: "invalid" | "expired" | "unconfigured" };

export function verifyDownload(token: string): VerifyResult {
  const secret = env.downloadSecret();
  if (!secret) return { ok: false, reason: "unconfigured" };
  const [data, mac] = token.split(".");
  if (!data || !mac || data.length > 600) return { ok: false, reason: "invalid" };
  const expected = Buffer.from(sign(data, secret));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return { ok: false, reason: "invalid" };
  let payload: TokenPayload;
  try {
    payload = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
  } catch {
    return { ok: false, reason: "invalid" };
  }
  if (typeof payload?.e !== "number" || typeof payload.s !== "string" || typeof payload.f !== "string") return { ok: false, reason: "invalid" };
  if (payload.e < Math.floor(Date.now() / 1000)) return { ok: false, reason: "expired" };
  return { ok: true, payload };
}

export function linkDays(): number {
  const n = Number(env.downloadLinkDays());
  return Number.isFinite(n) && n >= 1 && n <= 365 ? n : 30;
}

/** Links firmados para los archivos de una plantilla (null si no tiene entrega local). */
export function downloadLinks(orderId: string, slug: string): { label: string; url: string; bytes?: number; id: string }[] | null {
  const entry = localDeliverable(slug);
  if (!entry || !downloadsConfigured()) return null;
  const exp = Math.floor(Date.now() / 1000) + linkDays() * 86_400;
  return entry.files.map((f) => ({
    id: f.id,
    label: f.label,
    bytes: f.bytes,
    url: `${site.url}/api/descargas?t=${signDownload({ o: orderId, s: slug, f: f.id, e: exp })}`,
  }));
}

export function formatBytes(n?: number): string {
  if (!n) return "";
  return n > 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(".", ",")} MB` : `${Math.round(n / 1000)} KB`;
}
