import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import { getTenant } from "@/server/tenant";
import { storage } from "@/lib/storage";

/** Imágenes públicas del sitio del gimnasio (solo las del propio gimnasio). */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new NextResponse("No encontrada", { status: 404 });
  const tenant = await getTenant();
  const db = await getDb();
  const [m] = await db.select().from(s.media).where(and(eq(s.media.id, id), eq(s.media.tenantId, tenant.id)));
  if (!m || !m.storageKey.includes("/public/")) return new NextResponse("No encontrada", { status: 404 });
  const file = await storage().get(m.storageKey);
  if (!file) return new NextResponse("No encontrada", { status: 404 });
  return new NextResponse(new Uint8Array(file.data), { headers: { "Content-Type": m.contentType, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
}
