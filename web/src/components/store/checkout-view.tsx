"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { site } from "@/data/site";
import { formatPrice } from "@/lib/format";
import { buttonClass } from "../ui/button";
import { IconShield } from "../ui/icons";
import { useCart } from "./cart-context";
import { CartLine } from "./cart-line";

type State =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "not-configured"; message: string }
  | { kind: "error"; message: string }
  | { kind: "redirecting" };

export function CheckoutView({ paymentsEnabled, providerName }: { paymentsEnabled: boolean; providerName: string }) {
  const { lines, total, ready, items } = useCart();
  const [email, setEmail] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [waive, setWaive] = useState(false);
  const [state, setState] = useState<State>({ kind: "idle" });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!acceptTerms || !waive) {
      setState({ kind: "error", message: "Please accept the terms and confirm immediate delivery to continue." });
      return;
    }
    setState({ kind: "submitting" });
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, email: email || undefined, acceptTerms: true, waiveWithdrawal: true }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string; code?: string };
      if (res.ok && data.url) {
        setState({ kind: "redirecting" });
        window.location.assign(data.url);
        return;
      }
      if (data.code === "PAYMENTS_NOT_CONFIGURED") {
        setState({ kind: "not-configured", message: data.error ?? "Payments are not connected yet." });
        return;
      }
      setState({ kind: "error", message: data.error ?? "Something went wrong. Please try again." });
    } catch {
      setState({ kind: "error", message: "Network error. Please check your connection and try again." });
    }
  }

  if (ready && lines.length === 0) {
    return (
      <div className="container-x pt-14 md:pt-20">
        <h1 className="text-headline font-semibold">Checkout</h1>
        <div className="mt-12 rounded-[20px] border border-dashed border-line-strong px-6 py-20 text-center">
          <p className="text-xl font-medium">There is nothing to check out yet.</p>
          <Link href="/templates" className={buttonClass("primary", "lg", "mt-8")}>Browse templates</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-x pt-14 md:pt-20">
      <h1 className="text-headline font-semibold">Checkout</h1>
      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        <form onSubmit={onSubmit} className="lg:col-span-7" noValidate>
          {!paymentsEnabled && (
            <div role="status" className="mb-8 rounded-[18px] border border-dashed border-line-strong bg-paper-2 p-6">
              <p className="font-medium">Payments are not connected yet</p>
              <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
                This is a preview store. The checkout is fully prepared — prices are validated on the server and orders will be sent to {providerName}, our
                merchant of record — but no payment provider credentials are configured, so no order can be placed and nothing will be charged.
              </p>
            </div>
          )}
          <fieldset className="space-y-6">
            <legend className="eyebrow text-muted">1 · Your email</legend>
            <label className="block">
              <span className="mb-2 block text-[14px]">Email for delivery <span className="text-muted">(you can also enter it on the payment page)</span></span>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@studio.com"
                className="h-12 w-full rounded-xl border border-line-strong bg-paper px-4 text-[15px] outline-none focus:border-ink"
              />
            </label>
          </fieldset>
          <fieldset className="mt-10 space-y-4">
            <legend className="eyebrow text-muted">2 · Confirm</legend>
            <label className="flex gap-3 text-[14.5px] leading-relaxed">
              <input type="checkbox" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} className="mt-1 size-4 shrink-0 accent-[#0e0e11]" />
              <span>
                I agree to the <Link href="/terms" target="_blank" className="underline underline-offset-4">Terms</Link> and the{" "}
                <Link href="/license" target="_blank" className="underline underline-offset-4">License</Link>.
              </span>
            </label>
            <label className="flex gap-3 text-[14.5px] leading-relaxed">
              <input type="checkbox" checked={waive} onChange={(e) => setWaive(e.target.checked)} className="mt-1 size-4 shrink-0 accent-[#0e0e11]" />
              <span>
                I request immediate access to the digital content and acknowledge that I lose my right of withdrawal once delivery has started (
                <Link href="/refund-policy" target="_blank" className="underline underline-offset-4">refund policy</Link>).
              </span>
            </label>
          </fieldset>

          <div className="mt-10">
            <button type="submit" disabled={!ready || !paymentsEnabled || state.kind === "submitting" || state.kind === "redirecting"} className={buttonClass("primary", "lg", "w-full sm:w-auto")}>
              {state.kind === "submitting" ? "Creating secure checkout…" : state.kind === "redirecting" ? "Redirecting to payment…" : paymentsEnabled ? `Continue to secure payment — ${formatPrice(total)}` : "Payments not connected yet"}
            </button>
            <p className="mt-4 flex items-start gap-2 text-[13px] leading-relaxed text-muted">
              <IconShield size={16} className="mt-0.5 shrink-0" />
              You’ll pay on a secure page hosted by {providerName}, which processes the payment and calculates sales tax or VAT for your country. We never see your card.
            </p>
            {state.kind === "error" && <p role="alert" className="mt-4 rounded-xl bg-vermilion/10 px-4 py-3 text-[14px] text-vermilion-deep">{state.message}</p>}
            {state.kind === "not-configured" && <p role="alert" className="mt-4 rounded-xl bg-ink/[0.05] px-4 py-3 text-[14px]">{state.message}</p>}
          </div>
        </form>

        <aside className="lg:col-span-4 lg:col-start-9">
          <div className="rounded-[20px] bg-paper-2 p-7 ring-1 ring-line lg:sticky lg:top-24">
            <h2 className="font-medium">Your order</h2>
            <ul className="mt-2 divide-y divide-line">
              {lines.map((l) => (
                <CartLine key={l.slug} line={l} />
              ))}
            </ul>
            <dl className="mt-2 space-y-2 border-t border-line pt-4 text-[15px]">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{formatPrice(total)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Tax / VAT</dt><dd className="text-muted">Calculated at payment</dd></div>
              <div className="flex justify-between border-t border-line pt-3 text-lg font-medium"><dt>Total ({site.currency})</dt><dd className="tabular-nums">{formatPrice(total)} + tax</dd></div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
