import "server-only";
import { getDb, schema as s } from "@/db";

/** Registra acciones sensibles (cambios de staff, accesos a fotos, pagos manuales). */
export async function audit(entry: { tenantId: string; actorId: string | null; action: string; entity: string; entityId?: string | null; meta?: Record<string, unknown> }) {
  const db = await getDb();
  await db.insert(s.auditLog).values({ tenantId: entry.tenantId, actorId: entry.actorId, action: entry.action, entity: entry.entity, entityId: entry.entityId ?? null, meta: entry.meta ?? {} });
}
