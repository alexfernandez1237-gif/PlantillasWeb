"use client";

import { useEffect, useState } from "react";
import { IconClose } from "./icons";

/**
 * Solo en la demo comercial (variable NEXT_PUBLIC_STORE_URL): aviso discreto con
 * el enlace a la ficha de la plantilla. El proyecto que recibe el comprador no lo muestra.
 */
export function StoreBadge({ href, label, cta, closeLabel }: { href: string; label: string; cta: string; closeLabel: string }) {
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    try {
      setHidden(sessionStorage.getItem("store-badge") === "off");
    } catch {
      setHidden(false);
    }
  }, []);
  if (!href || hidden) return null;
  return (
    <div className="print-hidden fade-in fixed bottom-24 left-4 z-40 flex max-w-[calc(100vw-2rem)] items-center gap-3 border border-paper/15 bg-ink/90 py-2 pr-2 pl-4 text-[12px] text-paper shadow-2xl backdrop-blur-md md:bottom-8 md:left-8" style={{ ["--d" as string]: "1600ms" }}>
      <span className="text-paper/70">{label}</span>
      <a href={href} className="bg-accent px-3 py-2 font-medium tracking-[0.12em] text-ink uppercase hover:bg-paper">
        {cta}
      </a>
      <button
        type="button"
        aria-label={closeLabel}
        className="grid size-8 place-items-center text-paper/60 hover:text-paper"
        onClick={() => {
          setHidden(true);
          try {
            sessionStorage.setItem("store-badge", "off");
          } catch {
            /* sin almacenamiento */
          }
        }}
      >
        <IconClose size={16} />
      </button>
    </div>
  );
}
