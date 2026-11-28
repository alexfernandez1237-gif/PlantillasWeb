import "server-only";
import { headers } from "next/headers";

/** IP del cliente (detrás de un proxy confiable como Vercel). Solo para límites de intentos. */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "local").trim();
}

/** Valida que un "next" sea una ruta interna (evita redirecciones abiertas). */
export function safeNext(next: unknown, fallback: string): string {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
