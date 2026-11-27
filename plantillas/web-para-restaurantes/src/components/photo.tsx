import Image from "next/image";
import manifest from "@/generated/images.json";
import { tx } from "@/lib/site";
import type { Locale, Photo as PhotoType, PhotoName, Text } from "@/lib/types";
import { cn } from "@/lib/format";

type Entry = { width: number; height: number };
const images = manifest as Record<string, Entry>;

export function photoSize(name: PhotoName): { width: number; height: number } | null {
  const e = images[name];
  return e ? { width: e.width, height: e.height } : null;
}

interface Props {
  photo: PhotoType | { src: PhotoName; alt: Text; focus?: string };
  locale: Locale;
  sizes: string;
  /** Ocupa todo el contenedor (que debe tener position relative y alto). */
  fill?: boolean;
  /** Imagen principal de la página (LCP): se carga con prioridad. */
  priority?: boolean;
  className?: string;
  decorative?: boolean;
}

/** Imagen optimizada a partir de una foto de /photos. */
export function Photo({ photo, locale, sizes, fill = true, priority, className, decorative }: Props) {
  const entry = images[photo.src];
  if (!entry) {
    return <span className={cn("block bg-graphite", className)} aria-hidden data-missing-photo={photo.src} />;
  }
  const alt = decorative ? "" : tx(photo.alt, locale);
  const common = {
    src: `/${photo.src}`,
    alt,
    sizes,
    className: cn("bg-graphite object-cover", className),
    style: photo.focus ? { objectPosition: photo.focus } : undefined,
    ...(priority ? { preload: true, fetchPriority: "high" as const } : {}),
  };
  return fill ? <Image {...common} fill /> : <Image {...common} width={entry.width} height={entry.height} />;
}
