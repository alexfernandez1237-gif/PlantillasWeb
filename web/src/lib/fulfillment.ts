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
    console.error("[fulfillment] DELIVERY_ASSETS is not valid JSON for the expected shape", err);
    return null;
  }
}

export function fulfillmentReady(): { ok: boolean; missing: string[] } {
  const missing: string[] = [];
  if (!loadDeliveryAssets()) missing.push("DELIVERY_ASSETS");
  if (!emailConfigured()) missing.push("RESEND_API_KEY / EMAIL_FROM");
  return { ok: missing.length === 0, missing };
}

/** Idempotency guard so retried webhooks don't send duplicate emails (per instance; use a DB/KV in production). */
const delivered = new Set<string>();

export class FulfillmentError extends Error {}

export async function deliverOrder(order: { id: string; email: string; items: { slug: string; license: string }[] }) {
  if (delivered.has(order.id)) return { status: "duplicate" as const };
  const assets = loadDeliveryAssets();
  if (!assets) throw new FulfillmentError("DELIVERY_ASSETS is not configured");
  if (!emailConfigured()) throw new FulfillmentError("Email is not configured");

  const rows = order.items.map(({ slug, license }) => {
    const product = getProduct(slug);
    const asset = assets[slug];
    if (!product || !asset) throw new FulfillmentError(`No delivery asset configured for "${slug}"`);
    const access = asset.remixUrl ?? asset.downloadUrl;
    if (!access) throw new FulfillmentError(`Delivery asset for "${slug}" has no remixUrl or downloadUrl`);
    const lic = licenses[license as LicenseId]?.name ?? license;
    return { name: product.name, license: lic, access, guide: asset.guideUrl, kind: asset.remixUrl ? "Remix in Framer" : "Download theme" };
  });

  const text = [
    `Thanks for your purchase from ${site.name}.`,
    "",
    ...rows.flatMap((r) => [`${r.name} (${r.license} license)`, `${r.kind}: ${r.access}`, ...(r.guide ? [`Guide: ${r.guide}`] : []), ""]),
    "These links are personal — please don't share them. Your license terms: " + `${site.url}/license`,
    `Need help? Reply to this email or write to ${site.email}.`,
  ].join("\n");

  const html = `
  <div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:560px;margin:0 auto;color:#0e0e11">
    <p style="font-size:20px;font-weight:600;margin:0 0 16px">Your templates are ready</p>
    <p style="color:#5c5b63;margin:0 0 24px">Thanks for your purchase from ${escapeHtml(site.name)}. Here is everything you bought:</p>
    ${rows
      .map(
        (r) => `<div style="border:1px solid #e7e5df;border-radius:12px;padding:16px;margin:0 0 12px">
        <p style="margin:0;font-weight:600">${escapeHtml(r.name)} <span style="color:#5c5b63;font-weight:400">· ${escapeHtml(r.license)} license</span></p>
        <p style="margin:12px 0 0"><a href="${escapeHtml(r.access)}" style="display:inline-block;background:#0e0e11;color:#f5f4f0;padding:10px 16px;border-radius:999px;text-decoration:none">${escapeHtml(r.kind)}</a>
        ${r.guide ? ` <a href="${escapeHtml(r.guide)}" style="margin-left:8px;color:#0e0e11">Open the guide</a>` : ""}</p>
      </div>`,
      )
      .join("")}
    <p style="color:#5c5b63;font-size:13px;margin:24px 0 0">These links are personal — please don't share them. <a href="${site.url}/license" style="color:#0e0e11">License terms</a> · Questions? Reply to this email.</p>
  </div>`;

  await sendEmail({ to: order.email, subject: `Your ${site.name} templates — order ${order.id.slice(0, 8)}`, html, text, replyTo: site.email });
  delivered.add(order.id);
  return { status: "sent" as const, count: rows.length };
}
