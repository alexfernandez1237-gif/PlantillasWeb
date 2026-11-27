/**
 * Tipografías del sitio. Se sirven desde el propio dominio (sin Google Fonts) y se precargan.
 *
 * Para cambiarlas:
 *   1. Instalá la fuente de Fontsource:  npm i @fontsource-variable/<nombre>
 *   2. Cambiá las rutas `path` de abajo por los archivos .woff2 "latin" del paquete
 *      (están en node_modules/@fontsource-variable/<nombre>/files/).
 *   3. Si cambiás el tipo de letra (serif ↔ sans), ajustá `adjustFontFallback`.
 * Catálogo: https://fontsource.org (fuentes con licencia OFL, aptas para uso comercial).
 */
import localFont from "next/font/local";

export const displayFont = localFont({
  src: [
    { path: "../../node_modules/@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-opsz-normal.woff2", style: "normal", weight: "400 900" },
    { path: "../../node_modules/@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-opsz-italic.woff2", style: "italic", weight: "400 900" },
  ],
  variable: "--font-display",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const bodyFont = localFont({
  src: [{ path: "../../node_modules/@fontsource-variable/jost/files/jost-latin-wght-normal.woff2", style: "normal", weight: "100 900" }],
  variable: "--font-body",
  display: "swap",
  adjustFontFallback: "Arial",
});
