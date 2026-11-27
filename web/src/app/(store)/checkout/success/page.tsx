import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { site } from "@/data/site";
import { getPaymentProvider } from "@/lib/payments";
import { decodeItems } from "@/lib/payments/types";
import { getProduct } from "@/data/products";
import { ClearCartOnSuccess } from "@/components/store/clear-cart";

export const metadata: Metadata = { title: "Order status", robots: { index: false } };
export const dynamic = "force-dynamic";

/**
 * Landing page after the hosted checkout. The order is confirmed ONLY if the payment provider
 * reports the checkout as succeeded — the URL alone proves nothing.
 */
export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ checkout_id?: string }> }) {
  const { checkout_id } = await searchParams;
  const provider = getPaymentProvider();
  let status: "succeeded" | "pending" | "failed" | "unavailable" = "unavailable";
  let email: string | null = null;
  let items: { slug: string; license: string }[] = [];

  if (checkout_id && /^[A-Za-z0-9_-]{6,80}$/.test(checkout_id) && provider.isConfigured()) {
    try {
      const c = await provider.getCheckout(checkout_id);
      email = c.email;
      items = decodeItems(c.items);
      status = c.status === "succeeded" ? "succeeded" : c.status === "failed" || c.status === "expired" ? "failed" : "pending";
    } catch {
      status = "unavailable";
    }
  }

  return (
    <div className="container-x pt-20 md:pt-28">
      <div className="mx-auto max-w-2xl text-center">
        {status === "succeeded" ? (
          <>
            <ClearCartOnSuccess />
            <p className="eyebrow text-muted">Payment confirmed</p>
            <h1 className="mt-5 text-headline font-semibold">Thank you. <span className="serif-accent">Your templates are on the way.</span></h1>
            <p className="mt-6 text-[17px] leading-relaxed text-muted">
              We’re sending your access links{email ? ` to ${email}` : ""}. It usually takes less than a minute. Your receipt comes from {site.merchantOfRecord}.
            </p>
            {items.length > 0 && (
              <ul className="mx-auto mt-8 max-w-sm divide-y divide-line rounded-2xl text-left ring-1 ring-line">
                {items.map((i) => (
                  <li key={i.slug} className="flex justify-between px-5 py-3 text-[15px]">
                    <span>{getProduct(i.slug)?.name ?? i.slug}</span>
                    <span className="capitalize text-muted">{i.license}</span>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : status === "pending" ? (
          <>
            <p className="eyebrow text-muted">Processing</p>
            <h1 className="mt-5 text-headline font-semibold">Your payment is being processed.</h1>
            <p className="mt-6 text-[17px] leading-relaxed text-muted">As soon as it’s confirmed, your access links will arrive by email. You can safely close this page.</p>
          </>
        ) : status === "failed" ? (
          <>
            <p className="eyebrow text-muted">Not completed</p>
            <h1 className="mt-5 text-headline font-semibold">The payment didn’t go through.</h1>
            <p className="mt-6 text-[17px] leading-relaxed text-muted">No charge was made. Your cart is still saved — you can try again.</p>
          </>
        ) : (
          <>
            <p className="eyebrow text-muted">Order status</p>
            <h1 className="mt-5 text-headline font-semibold">There’s no payment to confirm.</h1>
            <p className="mt-6 text-[17px] leading-relaxed text-muted">
              This page confirms orders only after the payment provider reports them as paid. If you just paid and see this message, check your email or contact us.
            </p>
          </>
        )}
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/templates" className={buttonClass("primary", "lg")}>Back to templates</Link>
          <Link href="/contact" className={buttonClass("secondary", "lg")}>Contact support</Link>
        </div>
      </div>
    </div>
  );
}
