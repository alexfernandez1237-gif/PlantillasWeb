import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import { getSession, isAdmin } from "@/server/auth";
import { storage } from "@/lib/storage";
import { audit } from "@/server/audit";

/**
 * Sirve una foto de progreso. Nunca hay URL pública: cada pedido verifica la sesión.
 *  - El socio dueño de la foto: siempre.
 *  - Administración del mismo gimnasio: solo si el socio activó el permiso, y cada acceso queda auditado.
 */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const session = await getSession();
  if (!session) return new NextResponse("No autorizado", { status: 401 });
  if (!/^[0-9a-f-]{36}$/.test(id)) return new NextResponse("No encontrada", { status: 404 });
  const db = await getDb();
  const [row] = await db
    .select({ photo: s.progressPhotos, owner: s.users })
    .from(s.progressPhotos)
    .innerJoin(s.users, eq(s.users.id, s.progressPhotos.userId))
    .where(and(eq(s.progressPhotos.id, id), eq(s.progressPhotos.tenantId, session.tenant.id)));
  // Misma respuesta si no existe o si no hay permiso: no se revela qué fotos existen.
  if (!row) return new NextResponse("No encontrada", { status: 404 });
  const own = row.photo.userId === session.user.id;
  const staffAllowed = isAdmin(session.user.role) && row.owner.sharePhotosWithStaff;
  if (!own && !staffAllowed) return new NextResponse("No encontrada", { status: 404 });
  if (!own) await audit({ tenantId: session.tenant.id, actorId: session.user.id, action: "photo.viewed", entity: "progress_photo", entityId: row.photo.id, meta: { ownerId: row.owner.id } });
  const file = await storage().get(row.photo.storageKey);
  if (!file) return new NextResponse("No encontrada", { status: 404 });
  return new NextResponse(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.contentType,
      "Cache-Control": "private, no-store, max-age=0",
      "Content-Disposition": "inline",
      "X-Content-Type-Options": "nosniff",
      "Cross-Origin-Resource-Policy": "same-origin",
    },
  });
}
