import type { MetadataRoute } from "next";
import { getTenant } from "@/server/tenant";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const tenant = await getTenant();
  const b = tenant.settings.brand;
  return {
    name: b.name,
    short_name: b.logoText || b.name,
    description: b.tagline,
    start_url: "/app",
    scope: "/",
    display: "standalone",
    background_color: tenant.settings.theme.bg,
    theme_color: tenant.settings.theme.bg,
    lang: tenant.settings.locale,
    icons: [
      { src: "/api/icono?s=192", sizes: "192x192", type: "image/png" },
      { src: "/api/icono?s=512", sizes: "512x512", type: "image/png" },
      { src: "/api/icono?s=512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
