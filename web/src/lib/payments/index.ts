import "server-only";
import { polarProvider } from "./polar";
import type { PaymentProvider } from "./types";

/**
 * Active payment provider. To switch providers (e.g. Paddle), implement PaymentProvider
 * in a new file and return it here.
 */
export function getPaymentProvider(): PaymentProvider {
  return polarProvider;
}

export function paymentsEnabled(): boolean {
  return getPaymentProvider().isConfigured();
}
