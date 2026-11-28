import "server-only";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

let cached: string | null = null;

/**
 * Secreto de la aplicación (firma de credenciales QR). En producción se define APP_SECRET.
 * En desarrollo, si falta, se genera uno aleatorio y se guarda en .data/app-secret (nunca en el código).
 */
export function appSecret(): string {
  if (cached) return cached;
  if (process.env.APP_SECRET && process.env.APP_SECRET.length >= 32) return (cached = process.env.APP_SECRET);
  if (process.env.NODE_ENV === "production" && !process.env.ALLOW_LOCAL_SECRET) throw new Error("Falta APP_SECRET (mínimo 32 caracteres). Generalo con: openssl rand -base64 48");
  const file = path.join(process.cwd(), ".data", "app-secret");
  if (!existsSync(file)) {
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, randomBytes(48).toString("base64url"), { mode: 0o600 });
  }
  return (cached = readFileSync(file, "utf8").trim());
}
