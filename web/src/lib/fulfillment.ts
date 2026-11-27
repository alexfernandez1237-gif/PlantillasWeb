import "server-only";
import { z } from "zod";
import { licenses, type LicenseId } from "@/data/licenses";
import { getProduct } from "@/data/products";
import { site } from "@/data/site";
import { downloadLinks, formatBytes, linkDays } from "./downloads";
import { emailConfigured, escapeHtml, sendEmail } from "./email";
import { env } from "./env";

/**
 * Entrega digital. Cada plantilla se entrega de una de estas dos formas:
 *  1. Links externos privados (remix de Framer, descargas en otro servidor) en la variable
 *     DELIVERY_ASSETS (JSON), que solo lee el servidor. Nunca se guardan en el código.
 *  2. Archivos alojados en la tienda (web/private/entregas, ver lib/downloads.ts), con links
 *     firmados que vencen. Es como se entregan las plantillas de código (ej. Web para Restaurantes).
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

export interface DeliveryLink {
  label: string;
  url: string;
  primary: boolean;
}

/** Links de entrega de una plantilla para un pedido, o null si no hay entrega configurada. */
export function deliveryFor(slug: string, orderId: string): DeliveryLink[] | null {
  const external = loadDeliveryAssets()?.[slug];
  if (external && (external.remixUrl || external.downloadUrl)) {
    const links: DeliveryLink[] = [
      { label: external.remixUrl ? "Duplicar en Framer" : "Descargar los archivos", url: (external.remixUrl ?? external.downloadUrl)!, primary: true },
    ];
    if (external.guideUrl) links.push({ label: "Abrir la guía", url: external.guideUrl, primary: false });
    return links;
  }
  const local = downloadLinks(orderId, slug);
  if (local) {
    return local.map((l, i) => ({ label: `${l.label}${l.bytes ? ` · ${formatBytes(l.bytes)}` : ""}`, url: l.url, primary: i === 0 }));
  }
  return null;
}

/** ¿Se pueden entregar todas estas plantillas? (sin email también se pueden descargar desde la página del pedido) */
export function deliveryReadyFor(slugs: string[]): { ok: boolean; missing: string[] } {
  const missing = slugs.filter((s) => !deliveryFor(s, "check"));
  return { ok: missing.length === 0, missing };
}

export function fulfillmentReady(): { ok: boolean; missing: string[] } {
  const missing: string[] = [];
  const anyDelivery = !!loadDeliveryAssets() || !!env.downloadSecret();
  if (!anyDelivery) missing.push("DELIVERY_ASSETS o DOWNLOAD_SIGNING_SECRET");
  if (!emailConfigured()) missing.push("RESEND_API_KEY / EMAIL_FROM");
  return { ok: missing.length === 0, missing };
}

/** Evita mandar dos veces el mismo email si el webhook se reintenta (por instancia; en producción usá una base o KV). */
const delivered = new Set<string>();

export class FulfillmentError extends Error {}

export async function deliverOrder(order: { id: string; email: string; items: { slug: string; license: string }[] }) {
  if (delivered.has(order.id)) return { status: "duplicate" as const };
  if (!emailConfigured()) throw new FulfillmentError("Falta configurar el envío de emails");

  const rows = order.items.map(({ slug, license }) => {
    const product = getProduct(slug);
    const links = deliveryFor(slug, order.id);
    if (!product || !links) throw new FulfillmentError(`No hay archivo de entrega configurado para "${slug}"`);
    const lic = licenses[license as LicenseId]?.name ?? license;
    return { name: product.name, license: lic, links };
  });
  const expires = rows.some((r) => r.links.some((l) => l.url.includes("/api/descargas?")));

  const text = [
    `¡Gracias por tu compra en ${site.name}!`,
    `Pedido: ${order.id}`,
    "",
    ...rows.flatMap((r) => [`${r.name} (licencia ${r.license})`, ...r.links.map((l) => `${l.label}: ${l.url}`), ""]),
    ...(expires ? [`Los links de descarga vencen en ${linkDays()} días: guardá los archivos en tu computadora.`] : []),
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
        <p style="margin:12px 0 0">${r.links
          .map((l) =>
            l.primary
              ? `<a href="${escapeHtml(l.url)}" style="display:inline-block;background:#0e0e11;color:#f5f4f0;padding:10px 16px;border-radius:999px;text-decoration:none;margin:0 8px 8px 0">${escapeHtml(l.label)}</a>`
              : `<a href="${escapeHtml(l.url)}" style="display:inline-block;color:#0e0e11;margin:0 8px 8px 0">${escapeHtml(l.label)}</a>`,
          )
          .join("")}</p>
      </div>`,
      )
      .join("")}
    ${expires ? `<p style="color:#5c5b63;font-size:13px;margin:16px 0 0">Los links de descarga vencen en ${linkDays()} días: guardá los archivos en tu computadora.</p>` : ""}
    <p style="color:#5c5b63;font-size:13px;margin:24px 0 0">Estos links son personales: no los compartas. <a href="${site.url}/licencia" style="color:#0e0e11">Licencia de uso</a> · ¿Dudas? Respondé este email.</p>
  </div>`;

  await sendEmail({ to: order.email, subject: `Tus plantillas de ${site.name} — pedido ${order.id}`, html, text, replyTo: site.email });
  delivered.add(order.id);
  return { status: "sent" as const, count: rows.length };
}
