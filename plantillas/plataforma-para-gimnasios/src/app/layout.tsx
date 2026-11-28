import type { Metadata, Viewport } from "next";
import "./globals.css";
import { archivo, geistMono, geistSans } from "./fonts";
import { getTenant } from "@/server/tenant";
import { themeStyle } from "@/lib/theme";

export async function generateMetadata(): Promise<Metadata> {
  const tenant = await getTenant();
  const b = tenant.settings.brand;
  return {
    title: { default: `${b.name} — ${b.tagline}`, template: `%s · ${b.name}` },
    description: tenant.settings.content.hero.subtitle,
    applicationName: b.name,
    robots: tenant.isDemo ? { index: false, follow: false } : undefined,
    manifest: "/manifest.webmanifest",
    icons: { icon: [{ url: "/api/icono?s=32", sizes: "32x32", type: "image/png" }], apple: "/api/icono?s=180" },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const tenant = await getTenant();
  return { themeColor: tenant.settings.theme.bg, colorScheme: "dark", width: "device-width", initialScale: 1, viewportFit: "cover" };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const tenant = await getTenant();
  return (
    <html lang={tenant.settings.locale} style={themeStyle(tenant.settings)} className={`${archivo.variable} ${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
