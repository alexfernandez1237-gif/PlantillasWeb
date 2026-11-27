import "server-only";
import { z } from "zod";
import { licenses, type LicenseId } from "@/data/licenses";
import { getProduct } from "@/data/products";
import { site } from "@/data/site";
import { emailConfigured, escapeHtml, sendEmail } from "./email";
import { env } from "./env";

/**
 * Digital delivery.
 * Private delivery assets (remix links, download URLs) are NEVER stored in the code base:
 * they come from the DELIVERY_ASSETS environment variable (JSON), read only on the server.
 */
const assetSchema = z.record(
  z.string(),
  z.object({
    remixUrl: z.url().optional(),
    downloadUrl: z.url().optional(),
    guideUrl: z.url().optional(),
  }),
);

export type DeliveryAssets = z.infer<typeof assetSchema>;

export function loadDeliveryAssets(): DeliveryAssets | null {
  const raw = env.deliveryAssets();
  if (!raw) return null;
  try {
    return assetSchema.parse(JSON.parse(raw));
  } catch (err) {
    console.error("[entrega] DELIVERY_ASSETS no es un JSON válido con el formato esperado", err);
    return null;
  }
}

export function fulfillmentReady(): { ok: boolean; missing: string[] } {
  const missing: string[] = [];
  if (!loadDeliveryAssets()) missing.push("DELIVERY_ASSETS");
  if (!emailConfigured()) missing.push("RESEND_API_KEY / EMAIL_FROM");
  return { ok: missing.length === 0, missing };
}

/** Evita mandar dos veces el mismo email si el webhook se reintenta (por instancia; en producción usá una base o KV). */
const delivered = new Set<string>();

export class FulfillmentError extends Error {}

export async function deliverOrder(order: { id: string; email: string; items: { slug: string; license: string }[] }) {
  if (delivered.has(order.id)) return { status: "duplicate" as const };
  const assets = loadDeliveryAssets();
  if (!assets) throw new FulfillmentError("Falta configurar DELIVERY_ASSETS");
  if (!emailConfigured()) throw new FulfillmentError("Falta configurar el envío de emails");

  const rows = order.items.map(({ slug, license }) => {
    const product = getProduct(slug);
    const asset = assets[slug];
    if (!product || !asset) throw new FulfillmentError(`No hay archivo de entrega configurado para "${slug}"`);
    const access = asset.remixUrl ?? asset.downloadUrl;
    if (!access) throw new FulfillmentError(`La entrega de "${slug}" no tiene remixUrl ni downloadUrl`);
    const lic = licenses[license as LicenseId]?.name ?? license;
    return { name: product.name, license: lic, access, guide: asset.guideUrl, kind: asset.remixUrl ? "Duplicar en Framer" : "Descargar los archivos" };
  });

  const text = [
    `¡Gracias por tu compra en ${site.name}!`,
    `Pedido: ${order.id}`,
    "",
    ...rows.flatMap((r) => [`${r.name} (licencia ${r.license})`, `${r.kind}: ${r.access}`, ...(r.guide ? [`Guía: ${r.guide}`] : []), ""]),
    "Estos links son personales: no los compartas. Licencia de uso: " + `${site.url}/licencia`,
    `¿Necesitás ayuda? Respondé este email o escribinos a ${site.email}.`,
  ].join("\n");

  const html = `
  <div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:560px;margin:0 auto;color:#0e0e11">
    <p style="font-size:20px;font-weight:600;margin:0 0 16px">Tus plantillas están listas</p>
    <p style="color:#5c5b63;margin:0 0 24px">¡Gracias por tu compra en ${escapeHtml(site.name)}! Pedido <strong>${escapeHtml(order.id)}</strong>. Esto es lo que compraste:</p>
    ${rows
      .map(
        (r) => `<div style="border:1px solid #e7e5df;border-radius:12px;padding:16px;margin:0 0 12px">
        <p style="margin:0;font-weight:600">${escapeHtml(r.name)} <span style="color:#5c5b63;font-weight:400">· licencia ${escapeHtml(r.license)}</span></p>
        <p style="margin:12px 0 0"><a href="${escapeHtml(r.access)}" style="display:inline-block;background:#0e0e11;color:#f5f4f0;padding:10px 16px;border-radius:999px;text-decoration:none">${escapeHtml(r.kind)}</a>
        ${r.guide ? ` <a href="${escapeHtml(r.guide)}" style="margin-left:8px;color:#0e0e11">Abrir la guía</a>` : ""}</p>
      </div>`,
      )
      .join("")}
    <p style="color:#5c5b63;font-size:13px;margin:24px 0 0">Estos links son personales: no los compartas. <a href="${site.url}/licencia" style="color:#0e0e11">Licencia de uso</a> · ¿Dudas? Respondé este email.</p>
  </div>`;

  await sendEmail({ to: order.email, subject: `Tus plantillas de ${site.name} — pedido ${order.id}`, html, text, replyTo: site.email });
  delivered.add(order.id);
  return { status: "sent" as const, count: rows.length };
}
