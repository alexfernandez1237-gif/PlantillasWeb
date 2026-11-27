import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import deliverables from "@/data/deliverables.json";
import { site } from "@/data/site";
import { filePath, verifyDownload, type DeliverableFile } from "@/lib/downloads";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const text = (body: string, status: number) =>
  new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

/**
 * Descarga de una entrega con link firmado (se genera solo después de un pago aprobado).
 * GET /api/descargas?t=<token>
 */
export async function GET(request: Request) {
  const limit = rateLimit(`descargas:${clientIp(request)}`, 30, 60_000);
  if (!limit.ok) return text("Demasiadas descargas seguidas. Esperá un minuto y probá de nuevo.", 429);

  const token = new URL(request.url).searchParams.get("t") ?? "";
  const check = verifyDownload(token);
  if (!check.ok) {
    if (check.reason === "unconfigured") return text("Las descargas todavía no están habilitadas en esta tienda.", 503);
    if (check.reason === "expired")
      return text(`Este link de descarga venció. Escribinos a ${site.email} con tu número de pedido y te mandamos uno nuevo.`, 403);
    return text("El link de descarga no es válido. Copialo completo desde el email de tu compra.", 403);
  }

  const { s: slug, f: fileId, o: orderId } = check.payload;
  const entry = (deliverables as Record<string, { files: DeliverableFile[] }>)[slug];
  const file = entry?.files.find((x) => x.id === fileId);
  if (!file) return text("El archivo ya no está disponible. Escribinos y te mandamos la versión actual.", 404);

  let full: string;
  let size: number;
  try {
    full = filePath(file);
    size = (await stat(full)).size;
  } catch {
    return text("El archivo ya no está disponible. Escribinos y te mandamos la versión actual.", 404);
  }

  console.info(`[descargas] pedido ${orderId} · ${slug}/${fileId}`);
  const filename = file.file.split("/").pop() ?? "descarga";
  const stream = Readable.toWeb(createReadStream(full)) as ReadableStream;
  return new Response(stream, {
    headers: {
      "Content-Type": file.contentType,
      "Content-Length": String(size),
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
