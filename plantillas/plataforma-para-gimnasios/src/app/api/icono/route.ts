import sharp from "sharp";
import { getTenant } from "@/server/tenant";

/** Ícono de la app con los colores del gimnasio (o su logo si hay uno subido). */
export async function GET(req: Request) {
  const size = Math.max(16, Math.min(1024, Number(new URL(req.url).searchParams.get("s")) || 192));
  const tenant = await getTenant();
  const t = tenant.settings.theme;
  const hex = (c: string) => (/^#[0-9a-f]{3,8}$/i.test(c) ? c : "#c6ff3d");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${size}" height="${size}"><rect width="32" height="32" fill="${hex(t.bg)}"/><rect x="3" y="3" width="26" height="26" rx="7" fill="${hex(t.accent)}"/><path d="M8.4 22.4 14.4 10.6h3.2L23.6 22.4h-3.4l-1.3-2.8h-5.8l-1.3 2.8Zm6.1-5.6h3l-1.5-3.3Z" fill="${hex(t.accentText)}"/></svg>`;
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=3600" } });
}
