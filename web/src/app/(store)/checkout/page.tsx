import type { Metadata } from "next";
import { CheckoutView } from "@/components/store/checkout-view";
import { fulfillmentReady } from "@/lib/fulfillment";
import { getPaymentProvider } from "@/lib/payments";

export const metadata: Metadata = { title: "Finalizar compra", robots: { index: false } };
// Lee la configuración del servidor (si los pagos están habilitados) en cada pedido.
export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  return <CheckoutView paymentsEnabled={getPaymentProvider().isConfigured()} deliveryEnabled={fulfillmentReady().ok} />;
}
