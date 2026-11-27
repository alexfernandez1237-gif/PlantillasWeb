/**
 * Loader de imágenes para la exportación estática: elige la variante WebP
 * pre-generada por `npm run images` más cercana al ancho que pide el navegador.
 */
import manifest from "@/generated/images.json";

type Entry = { widths: number[] };
const images = manifest as Record<string, Entry>;

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  const name = src.replace(/^\//, "");
  const entry = images[name];
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  if (!entry) return src;
  const w = entry.widths.find((x) => x >= width) ?? entry.widths[entry.widths.length - 1];
  return `${base}/images/${name}-${w}.webp`;
}
