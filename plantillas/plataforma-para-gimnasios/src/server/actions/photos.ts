"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import sharp, { type OutputInfo } from "sharp";
import { z } from "zod";
import { getDb, schema as s } from "@/db";
import { requireMember } from "@/server/access";
import { storage } from "@/lib/storage";
import { todayIn } from "@/lib/dates";
import { rateLimit } from "@/server/rate-limit";
import type { ActionState } from "@/components/ui/form";

const MAX_BYTES = 8 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function uploadPhotoAction(_p: ActionState, fd: FormData): Promise<ActionState> {
  const { user, tenant } = await requireMember();
  if (!tenant.features.progressPhotos) return { ok: false, error: "Función no habilitada." };
  const parsed = z.object({ pose: z.enum(["front", "side", "back"]), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).safeParse({ pose: fd.get("pose"), date: fd.get("date") });
  if (!parsed.success) return { ok: false, error: "Elegí la pose y la fecha." };
  if (parsed.data.date > todayIn(tenant.settings.timezone)) return { ok: false, error: "La fecha no puede ser futura." };
  const file = fd.get("photo");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Elegí una foto." };
  if (file.size > MAX_BYTES) return { ok: false, error: "La foto supera los 8 MB." };
  if (!TYPES.includes(file.type)) return { ok: false, error: "Formato no admitido. Usá JPG, PNG o WebP." };
  if (!rateLimit(`photo:${user.id}`, 30, 60 * 60_000).ok) return { ok: false, error: "Subiste muchas fotos seguidas. Probá más tarde." };

  let out: { data: Buffer; info: OutputInfo };
  try {
    // rotate() aplica la orientación EXIF; sharp NO copia metadatos (ubicación, cámara) a la salida.
    out = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 })
      .rotate()
      .resize({ width: 1200, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    return { ok: false, error: "No pudimos leer la imagen. Probá con otra foto." };
  }
  const key = `${tenant.id}/private/photos/${user.id}/${randomUUID()}.webp`;
  await storage().put(key, out.data, "image/webp");
  const db = await getDb();
  await db.insert(s.progressPhotos).values({ tenantId: tenant.id, userId: user.id, date: parsed.data.date, pose: parsed.data.pose, storageKey: key, width: out.info.width, height: out.info.height, sizeBytes: out.data.length });
  revalidatePath("/app/fotos");
  return { ok: true, message: "Foto guardada de forma privada." };
}

export async function deletePhotoAction(fd: FormData) {
  const { user, tenant } = await requireMember();
  const id = z.string().uuid().parse(fd.get("id"));
  const db = await getDb();
  const [p] = await db.select().from(s.progressPhotos).where(and(eq(s.progressPhotos.id, id), eq(s.progressPhotos.tenantId, tenant.id), eq(s.progressPhotos.userId, user.id)));
  if (!p) return;
  await storage().remove(p.storageKey).catch(() => undefined);
  await db.delete(s.progressPhotos).where(eq(s.progressPhotos.id, p.id));
  revalidatePath("/app/fotos");
}
