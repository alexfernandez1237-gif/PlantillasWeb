/** Tipografías (licencia OFL, servidas desde el propio sitio). */
import localFont from "next/font/local";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";

/** Archivo con ejes de ancho y peso: sirve para la variante expandida y la condensada. */
export const archivo = localFont({
  src: [
    { path: "../../node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2", style: "normal", weight: "100 900" },
    { path: "../../node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-italic.woff2", style: "italic", weight: "100 900" },
  ],
  variable: "--font-archivo",
  display: "swap",
  adjustFontFallback: "Arial",
});

export const geistSans = GeistSans;
export const geistMono = GeistMono;
