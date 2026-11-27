import { notFound } from "next/navigation";
import { isLocale } from "@/lib/site";
import type { Locale } from "@/lib/types";

/** Devuelve el idioma de la ruta o muestra 404 si no está configurado. */
export async function resolveLocale(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}
