import type { Viewport } from "next";
import { notFound } from "next/navigation";
import { RootShell } from "@/components/root-shell";
import { config, isLocale, prefixedLocales } from "@/lib/site";

export const viewport: Viewport = { themeColor: config.theme.colors.ink, colorScheme: "dark" };
export const dynamicParams = false;

/**
 * Idiomas adicionales: /en/, /en/menu/, /en/privacy/ …
 * Si el sitio tiene un solo idioma, se genera una ruta de relleno ("__unused")
 * que scripts/postbuild.mjs borra al terminar el build.
 */
export function generateStaticParams() {
  return prefixedLocales.length ? prefixedLocales.map((locale) => ({ locale })) : [{ locale: "__unused" }];
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <RootShell locale={locale}>{children}</RootShell>;
}
