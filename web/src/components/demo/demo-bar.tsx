"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/format";

/** Barra flotante en las demos: volver a la tienda y comprar. Se oculta en modo captura (?capture=1). */
export function DemoBar({ slug, name, number, price }: { slug: string; name: string; number: string; price: number | null }) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("capture")) setHidden(true);
  }, []);
  if (hidden) return null;
  return (
    <div className="fixed inset-x-0 bottom-4 z-[80] flex justify-center px-4" style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}>
      <div className="flex items-center gap-1 rounded-full bg-[#0e0e11]/95 p-1.5 pl-2 text-[13px] text-[#f5f4f0] shadow-2xl ring-1 ring-white/10 backdrop-blur">
        <Link href={`/plantillas/${slug}`} className="flex items-center gap-2 rounded-full px-3 py-2 hover:bg-white/10">
          <span aria-hidden>←</span>
          <span className="hidden sm:inline">Plinto</span>
        </Link>
        <span className="hidden h-5 w-px bg-white/15 sm:block" />
        <span className="px-3">
          <span className="font-mono text-[11px] text-white/50">N.º {number}</span> <span className="font-medium">{name}</span>
          <span className="hidden text-white/50 md:inline"> · Demo en vivo, contenido de ejemplo</span>
        </span>
        <Link href={`/plantillas/${slug}`} className="shrink-0 whitespace-nowrap rounded-full bg-[#ff4d1c] px-4 py-2 font-medium text-[#0e0e11] hover:bg-[#ff6a40]">
          {price === null ? "Ver detalles" : price === 0 ? "Obtenerla gratis" : `Comprar · ${formatPrice(price)}`}
        </Link>
        <button type="button" onClick={() => setHidden(true)} className="grid size-8 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white" aria-label="Ocultar barra de la demo">
          ×
        </button>
      </div>
    </div>
  );
}
