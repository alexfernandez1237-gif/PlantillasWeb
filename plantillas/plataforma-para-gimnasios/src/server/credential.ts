import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { appSecret } from "./secret";

/** Credencial digital: código firmado que vence en pocos minutos (una captura de pantalla no sirve después). */
const TTL_SEC = 5 * 60;

const sign = (payload: string) => createHmac("sha256", appSecret()).update(payload).digest("base64url").slice(0, 22);

export function credentialToken(tenantSlug: string, userId: string, now = Date.now()) {
  const exp = Math.floor(now / 1000) + TTL_SEC;
  const payload = `${tenantSlug}.${userId}.${exp}`;
  return { token: `GYM1.${payload}.${sign(payload)}`, expiresAt: new Date(exp * 1000) };
}

export function verifyCredential(token: string, tenantSlug: string, now = Date.now()): { ok: true; userId: string } | { ok: false; error: string } {
  const parts = token.trim().split(".");
  if (parts.length !== 5 || parts[0] !== "GYM1") return { ok: false, error: "Código inválido." };
  const [, slug, userId, expStr, sig] = parts;
  const expected = sign(`${slug}.${userId}.${expStr}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return { ok: false, error: "Código inválido." };
  if (slug !== tenantSlug) return { ok: false, error: "La credencial es de otro gimnasio." };
  if (Number(expStr) * 1000 < now) return { ok: false, error: "La credencial venció. Pedile al socio que la actualice." };
  return { ok: true, userId };
}
