import "server-only";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";

// Mensajes de validación en español para todo el servidor.
z.config(z.locales.es());

/** Error con un mensaje apto para mostrar al usuario (en producción Next oculta los demás). */
export class UserError extends Error {}

export type Result<T> = { ok: true; data: T } | { ok: false; error: string };

/** Ejecuta una acción y devuelve el error como dato (sin exponer errores internos). */
export async function safe<T>(fn: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (err) {
    unstable_rethrow(err);
    if (err instanceof UserError) return { ok: false, error: err.message };
    if (err instanceof z.ZodError) return { ok: false, error: err.issues[0]?.message ?? "Revisá los datos." };
    console.error("[accion]", err);
    return { ok: false, error: "Ocurrió un error inesperado. Probá de nuevo." };
  }
}
