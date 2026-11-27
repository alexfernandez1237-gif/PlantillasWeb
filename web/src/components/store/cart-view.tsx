"use client";

import Link from "next/link";
import { site } from "@/data/site";
import { formatPrice } from "@/lib/format";
import { buttonClass } from "../ui/button";
import { useCart } from "./cart-context";
import { CartLine } from "./cart-line";

export function CartView() {
  const { lines, total, ready, clear } = useCart();
  return (
    <div className="container-x pt-14 md:pt-20">
      <h1 className="text-headline font-semibold">Carrito</h1>
      {!ready ? (
        <p className="mt-10 text-muted">Cargando tu carrito…</p>
      ) : lines.length === 0 ? (
        <div className="mt-12 rounded-[20px] border border-dashed border-line-strong px-6 py-20 text-center">
          <p className="text-xl font-medium">Tu carrito está vacío.</p>
          <p className="mt-2 text-muted">Encontrá la plantilla para tu próximo proyecto.</p>
          <Link href="/plantillas" className={buttonClass("primary", "lg", "mt-8")}>Ver plantillas</Link>
        </div>
      ) : (
        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ul className="divide-y divide-line border-y border-line">
              {lines.map((l) => (
                <CartLine key={l.slug} line={l} />
              ))}
            </ul>
            <button type="button" onClick={clear} className="mt-4 text-[13px] text-muted underline underline-offset-4 hover:text-ink">
              Vaciar carrito
            </button>
          </div>
          <aside className="lg:col-span-4 lg:col-start-9">
            <div className="rounded-[20px] bg-paper-2 p-7 ring-1 ring-line lg:sticky lg:top-24">
              <h2 className="font-medium">Resumen</h2>
              <dl className="mt-6 space-y-3 text-[15px]">
                {lines.map((l) => (
                  <div key={l.slug} className="flex justify-between gap-4">
                    <dt className="text-muted">{l.name}</dt>
                    <dd className="whitespace-nowrap tabular-nums">{formatPrice(l.unitPrice)}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-4 border-t border-line pt-4 text-lg font-medium">
                  <dt>Total</dt>
                  <dd className="whitespace-nowrap tabular-nums">{formatPrice(total)}</dd>
                </div>
              </dl>
              <p className="mt-3 text-[13px] leading-relaxed text-muted">Precio final en pesos argentinos. Pagás con {site.paymentProvider}.</p>
              <Link href="/checkout" className={buttonClass("primary", "lg", "mt-6 w-full")}>Finalizar compra</Link>
              <Link href="/plantillas" className={buttonClass("ghost", "md", "mt-2 w-full")}>Seguir mirando</Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
