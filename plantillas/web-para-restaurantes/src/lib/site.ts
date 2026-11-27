import config from "@config";
import { SUPPORTED_LOCALES, type Locale, type Text } from "./types";

export { config };

/** Prefijo de la ruta si el sitio se publica en una subcarpeta (ver next.config.ts). */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** URL pública. Se puede sobrescribir con la variable NEXT_PUBLIC_SITE_URL al compilar. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || config.site.url).replace(/\/$/, "");

/**
 * Solo para la demo comercial: si está definida, se muestra un aviso discreto
 * con un enlace a la ficha de la plantilla en la tienda. El proyecto master no la usa.
 */
export const storeUrl = process.env.NEXT_PUBLIC_STORE_URL ?? "";

export const defaultLocale: Locale = config.site.defaultLocale;

export const locales: Locale[] = Array.from(
  new Set([defaultLocale, ...config.site.locales.filter((l): l is Locale => (SUPPORTED_LOCALES as readonly string[]).includes(l))]),
);

/** Idiomas que tienen su propia carpeta en la URL (todos menos el principal). */
export const prefixedLocales = locales.filter((l) => l !== defaultLocale);

export function isLocale(value: string): value is Locale {
  return (locales as string[]).includes(value);
}

/** Devuelve el texto en el idioma pedido, con respaldo en el idioma principal. */
export function tx(text: Text | undefined, locale: Locale): string {
  if (text == null) return "";
  if (typeof text === "string") return text;
  return text[locale] ?? text[defaultLocale] ?? Object.values(text)[0] ?? "";
}

/** Ruta interna con el prefijo de idioma. path empieza con "/" (ej. "/privacy/"). */
export function localePath(locale: Locale, path = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return locale === defaultLocale ? clean : `/${locale}${clean === "/" ? "/" : clean}`;
}

/** Enlace interno listo para usar en <a href>: incluye el prefijo de ruta (basePath). */
export function linkTo(locale: Locale, path = "/"): string {
  return `${basePath}${localePath(locale, path)}`;
}

/** URL de un archivo de /public, con el prefijo de ruta si existe. */
export function asset(path: string): string {
  return `${basePath}${path.startsWith("/") ? path : `/${path}`}`;
}

export function absoluteUrl(path = "/"): string {
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

export function htmlLang(locale: Locale): string {
  return config.currency.formatLocale[locale] ?? locale;
}
