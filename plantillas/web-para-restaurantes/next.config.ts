import type { NextConfig } from "next";

/**
 * Exportación estática: `npm run build` genera la carpeta /out, que se puede subir
 * a cualquier hosting (Vercel, Netlify, Cloudflare Pages, GitHub Pages, un hosting con cPanel…).
 *
 * Si el sitio se publica en una subcarpeta (ej. midominio.com/restaurante), definí
 * NEXT_PUBLIC_BASE_PATH=/restaurante al compilar.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: basePath || undefined,
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    // Deben coincidir con los anchos de scripts/optimize-images.mjs
    deviceSizes: [640, 960, 1280, 1600, 1920, 2400],
    imageSizes: [320, 480],
  },
};

export default nextConfig;
