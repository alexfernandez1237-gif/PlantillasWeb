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
      <h1 className="text-headline font-semibold">Cart</h1>
      {!ready ? (
        <p className="mt-10 text-muted">Loading your cart…</p>
      ) : lines.length === 0 ? (
        <div className="mt-12 rounded-[20px] border border-dashed border-line-strong px-6 py-20 text-center">
          <p className="text-xl font-medium">Your cart is empty.</p>
          <p className="mt-2 text-muted">Find a template built for your next project.</p>
          <Link href="/templates" className={buttonClass("primary", "lg", "mt-8")}>Browse templates</Link>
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
              Empty cart
            </button>
          </div>
          <aside className="lg:col-span-4 lg:col-start-9">
            <div className="rounded-[20px] bg-paper-2 p-7 ring-1 ring-line lg:sticky lg:top-24">
              <h2 className="font-medium">Order summary</h2>
              <dl className="mt-6 space-y-3 text-[15px]">
                {lines.map((l) => (
                  <div key={l.slug} className="flex justify-between gap-4">
                    <dt className="text-muted">{l.name}</dt>
                    <dd className="tabular-nums">{formatPrice(l.unitPrice)}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-4 border-t border-line pt-4 text-lg font-medium">
                  <dt>Subtotal</dt>
                  <dd className="tabular-nums">{formatPrice(total)}</dd>
                </div>
              </dl>
              <p className="mt-3 text-[13px] leading-relaxed text-muted">Prices in {site.currency}. Sales tax / VAT is added at checkout depending on your country.</p>
              <Link href="/checkout" className={buttonClass("primary", "lg", "mt-6 w-full")}>Continue to checkout</Link>
              <Link href="/templates" className={buttonClass("ghost", "md", "mt-2 w-full")}>Keep browsing</Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
