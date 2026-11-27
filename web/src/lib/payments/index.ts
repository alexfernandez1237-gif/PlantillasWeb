import "server-only";
import { mercadoPagoProvider } from "./mercadopago";
import type { PaymentProvider } from "./types";

/**
 * Proveedor de pagos activo. Para cambiarlo, implementá PaymentProvider
 * en un archivo nuevo y devolvelo acá.
 */
export function getPaymentProvider(): PaymentProvider {
  return mercadoPagoProvider;
}

export function paymentsEnabled(): boolean {
  return getPaymentProvider().isConfigured();
}
