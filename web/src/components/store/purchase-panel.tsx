"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { licenses, type LicenseId } from "@/data/licenses";
import { site } from "@/data/site";
import { cn, formatPrice } from "@/lib/format";
import { buttonClass } from "../ui/button";
import { IconArrowUpRight, IconBolt, IconCheck, IconRefresh, IconShield } from "../ui/icons";
import { useCart } from "./cart-context";

export function PurchasePanel({
  slug,
  name,
  status,
  options,
  demoHref,
  deliveryNote,
}: {
  slug: string;
  name: string;
  status: "available" | "coming-soon";
  options: { license: LicenseId; price: number }[];
  /** URL de la demo en vivo (null si no tiene). */
  demoHref: string | null;
  /** Cómo se entrega (según la plataforma). */
  deliveryNote: string;
}) {
  const router = useRouter();
  const { add, has, ready, open } = useCart();
  const inCart = ready ? has(slug) : undefined;
  const [license, setLicense] = useState<LicenseId>(inCart?.license ?? options[0]!.license);
  const selected = options.find((o) => o.license === license) ?? options[0]!;
  const comingSoon = status === "coming-soon";
  const isFree = selected.price === 0;
  const isUpdate = inCart && inCart.license !== license;

  return (
    <div>
      {options.length > 1 ? (
        <fieldset>
          <legend className="eyebrow text-muted">Elegí la licencia</legend>
          <div className="mt-3 grid gap-2">
            {options.map((o) => {
              const info = licenses[o.license];
              const active = o.license === license;
              return (
                <label
                  key={o.license}
                  className={cn(
                    "flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition-colors",
                    active ? "border-ink bg-white shadow-sm" : "border-line-strong hover:border-ink/40",
                  )}
                >
                  <input type="radio" name="license" value={o.license} checked={active} onChange={() => setLicense(o.license)} className="sr-only" />
                  <span className={cn("mt-1 grid size-4 shrink-0 place-items-center rounded-full border", active ? "border-ink" : "border-line-strong")} aria-hidden>
                    {active && <span className="size-2 rounded-full bg-ink" />}
                  </span>
                  <span className="flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-medium">{info.name}</span>
                      <span className="text-lg font-medium tabular-nums">{formatPrice(o.price)}</span>
                    </span>
                    <span className="mt-1 block text-[13.5px] leading-snug text-muted">{info.description}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ) : (
        <div className="flex items-baseline justify-between gap-4 border-y border-line py-5">
          <span className="text-muted">Licencia {licenses[selected.license].name} · {licenses[selected.license].short}</span>
          <span className="text-3xl font-semibold tracking-[-0.03em] tabular-nums">{comingSoon ? "—" : formatPrice(selected.price)}</span>
        </div>
      )}

      <div className="mt-5 grid gap-2">
        {comingSoon ? (
          <>
            <button type="button" disabled className={buttonClass("primary", "lg", "w-full")}>
              Próximamente
            </button>
            <Link href={`/contacto?tema=aviso&plantilla=${encodeURIComponent(name)}`} className={buttonClass("secondary", "lg", "w-full")}>
              Avisame cuando salga
            </Link>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => (inCart && !isUpdate ? open() : add({ slug, license }))}
              className={buttonClass("primary", "lg", "w-full")}
            >
              {inCart && !isUpdate ? "Ya está en tu carrito — ver" : isUpdate ? "Cambiar licencia en el carrito" : isFree ? "Agregar al carrito — gratis" : `Agregar al carrito — ${formatPrice(selected.price)}`}
            </button>
            <button
              type="button"
              onClick={() => {
                add({ slug, license }, { openDrawer: false });
                router.push("/checkout");
              }}
              className={buttonClass("secondary", "lg", "w-full")}
            >
              {isFree ? "Obtener ahora" : "Comprar ahora"}
            </button>
          </>
        )}
        {demoHref && (
          <a href={demoHref} target="_blank" rel="noopener" className={buttonClass("ghost", "lg", "w-full")}>
            Ver demo en vivo <IconArrowUpRight size={16} />
          </a>
        )}
      </div>

      <ul className="mt-6 space-y-2.5 border-t border-line pt-6 text-[13.5px] text-muted">
        <li className="flex gap-3"><IconBolt size={16} className="mt-0.5 shrink-0 text-ink" /> {deliveryNote}</li>
        <li className="flex gap-3"><IconShield size={16} className="mt-0.5 shrink-0 text-ink" /> Pago seguro con {site.paymentProvider}: tarjeta, cuotas o dinero en cuenta</li>
        <li className="flex gap-3"><IconRefresh size={16} className="mt-0.5 shrink-0 text-ink" /> Actualizaciones gratis · soporte {site.supportResponse}</li>
        <li className="flex gap-3"><IconCheck size={16} className="mt-0.5 shrink-0 text-ink" /> <span>Uso comercial — <Link href="/licencia" className="underline underline-offset-4 hover:text-ink">leé la licencia</Link></span></li>
      </ul>
      {site.previewMode && (
        <p className="mt-5 rounded-xl bg-ink/[0.04] px-4 py-3 text-[12.5px] leading-relaxed text-muted">
          Tienda en vista previa: podés sumar plantillas al carrito y recorrer el checkout. Los pagos todavía no están habilitados.
        </p>
      )}
    </div>
  );
}
