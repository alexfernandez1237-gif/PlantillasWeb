import type { PricedLine } from "@/lib/cart";

export interface CheckoutInput {
  orderId: string;
  lines: PricedLine[];
  /** Total en ARS, calculado en el servidor desde la lista de precios central. */
  total: number;
  customerEmail?: string;
  acceptedAt: string;
  successUrl: string;
  failureUrl: string;
  pendingUrl: string;
  notificationUrl: string;
}

export type PaymentStatus = "approved" | "pending" | "rejected" | "unknown";

export interface PaymentInfo {
  id: string;
  status: PaymentStatus;
  email: string | null;
  total: number | null;
  orderId: string | null;
  items: string | null;
}

export interface PaymentProvider {
  id: string;
  name: string;
  isConfigured(): boolean;
  createCheckout(input: CheckoutInput): Promise<{ id: string; url: string }>;
  getPayment(id: string): Promise<PaymentInfo>;
}

export class PaymentsNotConfiguredError extends Error {
  constructor() {
    super("Los pagos no están configurados. Falta MERCADOPAGO_ACCESS_TOKEN.");
    this.name = "PaymentsNotConfiguredError";
  }
}

/** Codificación compacta de los ítems: "web-para-agencias:standard|web-para-restaurantes:studio". */
export function encodeItems(lines: Pick<PricedLine, "slug" | "license">[]): string {
  return lines.map((l) => `${l.slug}:${l.license}`).join("|");
}

export function decodeItems(value: unknown): { slug: string; license: string }[] {
  if (typeof value !== "string" || value.length > 600) return [];
  return value
    .split("|")
    .map((pair) => pair.split(":"))
    .filter((p): p is [string, string] => p.length === 2 && /^[a-z0-9-]+$/.test(p[0]!) && /^[a-z]+$/.test(p[1]!))
    .map(([slug, license]) => ({ slug, license }));
}

/** Número de pedido legible y único: PL-<fecha>-<aleatorio>. */
export function newOrderId(): string {
  const d = new Date();
  const date = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  const rand = crypto.getRandomValues(new Uint32Array(1))[0]!.toString(36).toUpperCase().padStart(6, "0").slice(0, 6);
  return `PL-${date}-${rand}`;
}
