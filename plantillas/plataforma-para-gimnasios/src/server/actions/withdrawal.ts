"use server";

import { randomBytes } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema as s } from "@/db";
import { getTenant } from "@/server/tenant";
import { getSession } from "@/server/auth";
import { clientIp } from "@/server/request";
import { rateLimit } from "@/server/rate-limit";
import { notify } from "@/server/notify";
import { audit } from "@/server/audit";
import type { ActionState } from "@/components/ui/form";

export type WithdrawalState = (NonNullable<ActionState> & { code?: string }) | null;

export async function withdrawalAction(_prev: ActionState, formData: FormData): Promise<WithdrawalState> {
  const parsed = z
    .object({
      name: z.string().trim().min(2, "Ingresá tu nombre.").max(100),
      email: z.string().trim().toLowerCase().email("Ingresá un email válido.").max(160),
      documentId: z.string().trim().max(20).optional(),
      details: z.string().trim().max(1000).optional(),
    })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Revisá los datos." };
  const tenant = await getTenant();
  if (!rateLimit(`withdrawal:${tenant.id}:${await clientIp()}`, 5, 60 * 60_000).ok) return { ok: false, error: "Demasiadas solicitudes. Probá más tarde." };
  const db = await getDb();
  const session = await getSession();
  const code = `ARR-${randomBytes(3).toString("hex").toUpperCase()}`;
  const [req] = await db
    .insert(s.withdrawalRequests)
    .values({ tenantId: tenant.id, code, userId: session?.user.id ?? null, name: parsed.data.name, email: parsed.data.email, documentId: parsed.data.documentId || null, details: parsed.data.details ?? "" })
    .returning();
  await audit({ tenantId: tenant.id, actorId: session?.user.id ?? null, action: "withdrawal.requested", entity: "withdrawal_request", entityId: req.id, meta: { code } });
  const admins = await db.select({ id: s.users.id }).from(s.users).where(and(eq(s.users.tenantId, tenant.id), inArray(s.users.role, ["owner", "admin"])));
  for (const a of admins) {
    await notify({ tenant, userId: a.id, type: "withdrawal", title: `Solicitud de arrepentimiento ${code}`, body: `${parsed.data.name} (${parsed.data.email}) pidió revocar su contratación.`, link: "/admin/pagos", dedupeKey: `withdrawal:${req.id}` });
  }
  return { ok: true, code, message: `Recibimos tu solicitud. Tu código de trámite es ${code}. Te vamos a contactar dentro de las 24 horas hábiles.` };
}
