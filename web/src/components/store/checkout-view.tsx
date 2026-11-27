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
  | { kind: "redirecting" }
  | { kind: "delivered"; email: string };

export function CheckoutView({ paymentsEnabled, deliveryEnabled }: { paymentsEnabled: boolean; deliveryEnabled: boolean }) {
  const { lines, total, ready, items, clear } = useCart();
  const [email, setEmail] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [state, setState] = useState<State>({ kind: "idle" });
  const isFreeOrder = ready && lines.length > 0 && total === 0;
  const canSubmit = isFreeOrder ? deliveryEnabled : paymentsEnabled;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!acceptTerms) {
      setState({ kind: "error", message: "Para continuar, aceptá los Términos y condiciones y la Licencia de uso." });
      return;
    }
    if (isFreeOrder && !/^\S+@\S+\.\S+$/.test(email)) {
      setState({ kind: "error", message: "Ingresá un email válido para recibir la plantilla." });
      return;
    }
    setState({ kind: "submitting" });
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, email: email || undefined, acceptTerms: true }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string; code?: string; delivered?: boolean };
      if (res.ok && data.delivered) {
        clear();
        setState({ kind: "delivered", email });
        return;
      }
      if (res.ok && data.url) {
        setState({ kind: "redirecting" });
        window.location.assign(data.url);
        return;
      }
      if (data.code === "PAYMENTS_NOT_CONFIGURED" || data.code === "DELIVERY_NOT_CONFIGURED") {
        setState({ kind: "not-configured", message: data.error ?? "Los pagos todavía no están habilitados." });
        return;
      }
      setState({ kind: "error", message: data.error ?? "Algo salió mal. Probá de nuevo." });
    } catch {
      setState({ kind: "error", message: "Error de conexión. Revisá tu internet y probá de nuevo." });
    }
  }

  if (state.kind === "delivered") {
    return (
      <div className="container-x pt-20 md:pt-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow text-muted">Listo</p>
          <h1 className="mt-5 text-headline font-semibold">Te la enviamos a <span className="serif-accent">{state.email}.</span></h1>
          <p className="mt-6 text-[17px] leading-relaxed text-muted">Revisá tu bandeja de entrada (y la carpeta de spam). Ahí está el link para duplicar la plantilla en tu cuenta.</p>
          <Link href="/plantillas" className={buttonClass("primary", "lg", "mt-10")}>Ver más plantillas</Link>
        </div>
      </div>
    );
  }

  if (ready && lines.length === 0) {
    return (
      <div className="container-x pt-14 md:pt-20">
        <h1 className="text-headline font-semibold">Finalizar compra</h1>
        <div className="mt-12 rounded-[20px] border border-dashed border-line-strong px-6 py-20 text-center">
          <p className="text-xl font-medium">Todavía no agregaste ninguna plantilla.</p>
          <Link href="/plantillas" className={buttonClass("primary", "lg", "mt-8")}>Ver plantillas</Link>
        </div>
      </div>
    );
  }

  const buttonLabel =
    state.kind === "submitting"
      ? isFreeOrder ? "Enviando…" : "Preparando el pago…"
      : state.kind === "redirecting"
        ? "Te llevamos a Mercado Pago…"
        : !canSubmit
          ? isFreeOrder ? "Entregas todavía no habilitadas" : "Pagos todavía no habilitados"
          : isFreeOrder
            ? "Recibir gratis por email"
            : `Pagar ${formatPrice(total)} con Mercado Pago`;

  return (
    <div className="container-x pt-14 md:pt-20">
      <h1 className="text-headline font-semibold">Finalizar compra</h1>
      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        <form onSubmit={onSubmit} className="lg:col-span-7" noValidate>
          {!canSubmit && ready && (
            <div role="status" className="mb-8 rounded-[18px] border border-dashed border-line-strong bg-paper-2 p-6">
              <p className="font-medium">{isFreeOrder ? "Las entregas todavía no están habilitadas" : "Los pagos todavía no están habilitados"}</p>
              <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
                Esta es una tienda en vista previa. El checkout está completo —los precios se validan en el servidor y el pago se hace con {site.paymentProvider}—,
                pero todavía no hay credenciales configuradas, así que no se puede crear ningún pedido y no se cobra nada.
              </p>
            </div>
          )}
          <fieldset className="space-y-6">
            <legend className="eyebrow text-muted">1 · Tu email</legend>
            <label className="block">
              <span className="mb-2 block text-[14px]">
                Email para recibir la plantilla {!isFreeOrder && <span className="text-muted">(si no lo ponés, usamos el de tu cuenta de Mercado Pago)</span>}
              </span>
              <input
                type="email"
                autoComplete="email"
                required={isFreeOrder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vos@tuestudio.com.ar"
                className="h-12 w-full rounded-xl border border-line-strong bg-paper px-4 text-[15px] outline-none focus:border-ink"
              />
            </label>
          </fieldset>
          <fieldset className="mt-10 space-y-4">
            <legend className="eyebrow text-muted">2 · Confirmación</legend>
            <label className="flex gap-3 text-[14.5px] leading-relaxed">
              <input type="checkbox" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} className="mt-1 size-4 shrink-0 accent-[#0e0e11]" />
              <span>
                Acepto los <Link href="/terminos" target="_blank" className="underline underline-offset-4">Términos y condiciones</Link> y la{" "}
                <Link href="/licencia" target="_blank" className="underline underline-offset-4">Licencia de uso</Link>.
              </span>
            </label>
            <p className="text-[13.5px] leading-relaxed text-muted">
              Tenés 10 días corridos para arrepentirte de la compra desde el{" "}
              <Link href="/arrepentimiento" className="underline underline-offset-4">botón de arrepentimiento</Link>. Más información en la{" "}
              <Link href="/reembolsos" className="underline underline-offset-4">política de reembolsos</Link>.
            </p>
          </fieldset>

          <div className="mt-10">
            <button type="submit" disabled={!ready || !canSubmit || state.kind === "submitting" || state.kind === "redirecting"} className={buttonClass("primary", "lg", "w-full sm:w-auto")}>
              {buttonLabel}
            </button>
            {!isFreeOrder && (
              <p className="mt-4 flex items-start gap-2 text-[13px] leading-relaxed text-muted">
                <IconShield size={16} className="mt-0.5 shrink-0" />
                Vas a pagar en la página segura de {site.paymentProvider}: tarjeta de crédito o débito, cuotas según tu tarjeta, o dinero en cuenta. Nosotros nunca vemos los datos de tu tarjeta.
              </p>
            )}
            {state.kind === "error" && <p role="alert" className="mt-4 rounded-xl bg-vermilion/10 px-4 py-3 text-[14px] text-vermilion-deep">{state.message}</p>}
            {state.kind === "not-configured" && <p role="alert" className="mt-4 rounded-xl bg-ink/[0.05] px-4 py-3 text-[14px]">{state.message}</p>}
          </div>
        </form>

        <aside className="lg:col-span-4 lg:col-start-9">
          <div className="rounded-[20px] bg-paper-2 p-7 ring-1 ring-line lg:sticky lg:top-24">
            <h2 className="font-medium">Tu pedido</h2>
            <ul className="mt-2 divide-y divide-line">
              {lines.map((l) => (
                <CartLine key={l.slug} line={l} />
              ))}
            </ul>
            <dl className="mt-2 space-y-2 border-t border-line pt-4 text-[15px]">
              <div className="flex justify-between border-t-0 pt-0 text-lg font-medium">
                <dt>Total</dt>
                <dd className="whitespace-nowrap tabular-nums">{formatPrice(total)}</dd>
              </div>
              <p className="text-[13px] text-muted">Precio final en pesos argentinos.</p>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
