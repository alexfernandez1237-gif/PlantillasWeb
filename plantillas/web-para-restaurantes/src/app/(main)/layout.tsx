import type { Viewport } from "next";
import { RootShell } from "@/components/root-shell";
import { config, defaultLocale } from "@/lib/site";

export const viewport: Viewport = { themeColor: config.theme.colors.ink, colorScheme: "dark" };

/** Layout del idioma principal (rutas sin prefijo: /, /menu/, /privacy/). */
export default function MainLayout({ children }: { children: React.ReactNode }) {
  return <RootShell locale={defaultLocale}>{children}</RootShell>;
}
