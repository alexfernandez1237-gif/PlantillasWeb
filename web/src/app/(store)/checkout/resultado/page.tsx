import type { Metadata } from "next";
import Link from "next/link";
import { ClearCartOnSuccess } from "@/components/store/clear-cart";
import { buttonClass } from "@/components/ui/button";
import { licenses, type LicenseId } from "@/data/licenses";
import { getProduct } from "@/data/products";
import { site } from "@/data/site";
import { deliveryFor, type DeliveryLink } from "@/lib/fulfillment";
import { linkDays } from "@/lib/downloads";
import { getPaymentProvider } from "@/lib/payments";
import { decodeItems } from "@/lib/payments/types";

export const metadata: Metadata = { title: "Estado del pedido", robots: { index: false } };
export const dynamic = "force-dynamic";

/**
 * Página de vuelta desde Mercado Pago. El pago se confirma SOLO si la API de Mercado Pago
 * lo informa como aprobado: los parámetros de la URL por sí solos no prueban nada.
 */
export default async function ResultadoPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const paymentId = params.payment_id ?? params.collection_id;
  const provider = getPaymentProvider();
  let status: "approved" | "pending" | "rejected" | "unavailable" = "unavailable";
  let email: string | null = null;
  let orderId: string | null = null;
  let items: { slug: string; license: string }[] = [];

  if (paymentId && /^\d{4,30}$/.test(paymentId) && provider.isConfigured()) {
    try {
      const p = await provider.getPayment(paymentId);
      email = p.email;
      orderId = p.orderId;
      items = decodeItems(p.items);
      status = p.status === "approved" ? "approved" : p.status === "rejected" ? "rejected" : p.status === "pending" ? "pending" : "unavailable";
    } catch {
      status = "unavailable";
    }
  }

  // Con el pago aprobado (verificado con la API de Mercado Pago) se muestran las descargas acá mismo.
  const deliveries: { slug: string; links: DeliveryLink[] | null }[] =
    status === "approved" ? items.map((i) => ({ slug: i.slug, links: deliveryFor(i.slug, orderId ?? paymentId ?? "pedido") })) : [];
  const hasHosted = deliveries.some((d) => d.links?.some((l) => l.url.includes("/api/descargas?")));

  return (
    <div className="container-x pt-20 md:pt-28">
      <div className="mx-auto max-w-2xl text-center">
        {status === "approved" ? (
          <>
            <ClearCartOnSuccess />
            <p className="eyebrow text-muted">Pago aprobado{orderId ? ` · Pedido ${orderId}` : ""}</p>
            <h1 className="mt-5 text-headline font-semibold">¡Gracias! <span className="serif-accent">Tus plantillas van en camino.</span></h1>
            <p className="mt-6 text-[17px] leading-relaxed text-muted">
              Te estamos enviando los links de acceso{email ? ` a ${email}` : ""}. Suele tardar menos de un minuto. El comprobante de pago te llega de {site.paymentProvider}.
            </p>
            {items.length > 0 && (
              <ul className="mx-auto mt-8 max-w-lg divide-y divide-line rounded-2xl text-left ring-1 ring-line">
                {items.map((i) => {
                  const links = deliveries.find((d) => d.slug === i.slug)?.links;
                  return (
                    <li key={i.slug} className="px-5 py-4 text-[15px]">
                      <div className="flex justify-between gap-4">
                        <span className="font-medium">{getProduct(i.slug)?.name ?? i.slug}</span>
                        <span className="text-muted">Licencia {licenses[i.license as LicenseId]?.name ?? i.license}</span>
                      </div>
                      {links && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {links.map((l) => (
                            <a key={l.url} href={l.url} className={buttonClass(l.primary ? "primary" : "secondary", "sm")} rel="nofollow">
                              {l.label}
                            </a>
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
            {hasHosted && (
              <p className="mx-auto mt-4 max-w-lg text-[13px] text-muted">
                Los links de descarga son personales y vencen en {linkDays()} días: guardá los archivos en tu computadora. También te los mandamos por email.
              </p>
            )}
          </>
        ) : status === "pending" ? (
          <>
            <p className="eyebrow text-muted">En proceso</p>
            <h1 className="mt-5 text-headline font-semibold">Tu pago se está procesando.</h1>
            <p className="mt-6 text-[17px] leading-relaxed text-muted">Apenas Mercado Pago lo acredite, te llegan los links por email. Podés cerrar esta página tranquilo.</p>
          </>
        ) : status === "rejected" ? (
          <>
            <p className="eyebrow text-muted">No se completó</p>
            <h1 className="mt-5 text-headline font-semibold">El pago no se pudo realizar.</h1>
            <p className="mt-6 text-[17px] leading-relaxed text-muted">No se hizo ningún cobro. Tu carrito sigue guardado: podés intentar de nuevo con otro medio de pago.</p>
          </>
        ) : (
          <>
            <p className="eyebrow text-muted">Estado del pedido</p>
            <h1 className="mt-5 text-headline font-semibold">No hay ningún pago para confirmar.</h1>
            <p className="mt-6 text-[17px] leading-relaxed text-muted">
              Esta página confirma un pedido solo cuando Mercado Pago informa que el pago fue aprobado. Si acabás de pagar y ves este mensaje, revisá tu email o escribinos.
            </p>
          </>
        )}
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {status === "rejected" ? (
            <Link href="/checkout" className={buttonClass("primary", "lg")}>Intentar de nuevo</Link>
          ) : (
            <Link href="/plantillas" className={buttonClass("primary", "lg")}>Ver plantillas</Link>
          )}
          <Link href="/contacto" className={buttonClass("secondary", "lg")}>Contactar soporte</Link>
        </div>
      </div>
    </div>
  );
}
