import type { Metadata } from "next";
import { CheckoutView } from "@/components/store/checkout-view";
import { getPaymentProvider } from "@/lib/payments";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
// Reads server configuration (whether payments are connected) at request time.
export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  const provider = getPaymentProvider();
  return <CheckoutView paymentsEnabled={provider.isConfigured()} providerName={provider.name} />;
}
