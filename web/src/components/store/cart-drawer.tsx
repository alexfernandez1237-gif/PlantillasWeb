"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { site } from "@/data/site";
import { cn, formatPrice } from "@/lib/format";
import { buttonClass } from "../ui/button";
import { IconBag, IconClose } from "../ui/icons";
import { useCart } from "./cart-context";
import { CartLine } from "./cart-line";

export function CartDrawer() {
  const { isOpen, close, lines, total, count } = useCart();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), select, input, [tabindex]:not([tabindex="-1"])');
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [isOpen, close]);

  return (
    <div className={cn("fixed inset-0 z-[60]", isOpen ? "pointer-events-auto" : "pointer-events-none")} inert={!isOpen}>
      <div
        onClick={close}
        className={cn("absolute inset-0 bg-ink/30 backdrop-blur-[2px] transition-opacity duration-500", isOpen ? "opacity-100" : "opacity-0")}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        className={cn(
          "absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-paper shadow-2xl transition-transform duration-500 ease-[var(--ease-out-expo)]",
          isOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <p className="font-medium">
            Carrito <span className="text-muted">({count})</span>
          </p>
          <button ref={closeRef} type="button" onClick={close} className="grid size-9 place-items-center rounded-full hover:bg-ink/5" aria-label="Cerrar carrito">
            <IconClose />
          </button>
        </div>
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-mist">
              <IconBag size={22} />
            </span>
            <p className="text-lg font-medium">Tu carrito está vacío</p>
            <p className="text-sm text-muted">Recorré el catálogo y sumá una plantilla para empezar.</p>
            <Link href="/plantillas" onClick={close} className={buttonClass("primary", "md")}>
              Ver plantillas
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {lines.map((l) => (
                <CartLine key={l.slug} line={l} onNavigate={close} />
              ))}
            </ul>
            <div className="border-t border-line px-6 py-6">
              <div className="flex items-baseline justify-between">
                <span className="text-muted">Total</span>
                <span className="text-xl font-medium tabular-nums">{formatPrice(total)}</span>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                Precios finales en pesos. Pagás con {site.paymentProvider}: tarjeta, cuotas o dinero en cuenta.
              </p>
              <div className="mt-5 grid gap-2">
                <Link href="/checkout" onClick={close} className={buttonClass("primary", "lg", "w-full")}>
                  Finalizar compra
                </Link>
                <Link href="/carrito" onClick={close} className={buttonClass("secondary", "lg", "w-full")}>
                  Ver carrito
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
