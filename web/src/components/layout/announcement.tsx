import Link from "next/link";
import { site } from "@/data/site";

/**
 * Barra superior. Incluye el "Botón de arrepentimiento" en la primera pantalla,
 * como pide la Res. SCI 424/2020 (acceso fácil y directo desde la página de inicio).
 */
export function AnnouncementBar() {
  return (
    <div className="bg-ink text-paper">
      <div className="container-x flex h-9 items-center justify-between gap-4 text-[12.5px]">
        <p className="flex min-w-0 items-center gap-2.5">
          <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-lime" aria-hidden />
          {site.previewMode ? (
            <span className="truncate">
              <span className="font-medium">Tienda en vista previa.</span>
              <span className="hidden text-paper/70 sm:inline"> Catálogo de demostración: los pagos se habilitan en el lanzamiento.</span>
            </span>
          ) : (
            <span className="truncate">
              <span className="font-medium">Pagás en pesos con Mercado Pago</span>
              <span className="hidden text-paper/70 sm:inline"> · Entrega inmediata por email</span>
            </span>
          )}
        </p>
        <Link
          href="/arrepentimiento"
          className="shrink-0 rounded-full border border-paper/30 px-3 py-1 font-medium transition-colors hover:border-paper hover:bg-paper hover:text-ink"
        >
          Botón de arrepentimiento
        </Link>
      </div>
    </div>
  );
}
