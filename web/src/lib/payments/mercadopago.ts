import "server-only";
import MercadoPagoConfig, { Payment, Preference } from "mercadopago";
import { env } from "@/lib/env";
import { encodeItems, PaymentsNotConfiguredError, type CheckoutInput, type PaymentInfo, type PaymentProvider, type PaymentStatus } from "./types";

/**
 * Integración con Mercado Pago Checkout Pro (pagos en pesos).
 *
 * Se crea una "preferencia" con un ítem por plantilla (precios recalculados en el servidor).
 * El comprador paga en la página de Mercado Pago y vuelve a /checkout/resultado.
 * Mercado Pago avisa el resultado por webhook (app/api/webhooks/mercadopago), que dispara la entrega.
 */
function config() {
  const accessToken = env.mpAccessToken();
  if (!accessToken) throw new PaymentsNotConfiguredError();
  return new MercadoPagoConfig({ accessToken, options: { timeout: 15000 } });
}

function mapStatus(status: string | undefined): PaymentStatus {
  if (status === "approved") return "approved";
  if (status === "pending" || status === "in_process" || status === "authorized") return "pending";
  if (status === "rejected" || status === "cancelled" || status === "refunded" || status === "charged_back") return "rejected";
  return "unknown";
}

export const mercadoPagoProvider: PaymentProvider = {
  id: "mercadopago",
  name: "Mercado Pago",
  isConfigured() {
    return Boolean(env.mpAccessToken());
  },
  async createCheckout(input: CheckoutInput) {
    const preference = new Preference(config());
    const paid = input.lines.filter((l) => l.unitPrice > 0);
    const res = await preference.create({
      body: {
        items: paid.map((l) => ({
          id: `${l.slug}:${l.license}`,
          title: `${l.name} — licencia ${l.license === "studio" ? "Estudio" : l.license === "store" ? "Tienda" : "Estándar"}`,
          quantity: 1,
          unit_price: l.unitPrice,
          currency_id: "ARS",
          category_id: "services",
        })),
        external_reference: input.orderId,
        metadata: {
          order_id: input.orderId,
          items: encodeItems(input.lines),
          terms_accepted_at: input.acceptedAt,
        },
        payer: input.customerEmail ? { email: input.customerEmail } : undefined,
        back_urls: { success: input.successUrl, failure: input.failureUrl, pending: input.pendingUrl },
        auto_return: "approved",
        notification_url: input.notificationUrl,
        statement_descriptor: "PLINTO",
        binary_mode: false,
      },
      requestOptions: { idempotencyKey: input.orderId },
    });
    const url = res.init_point;
    if (!res.id || !url) throw new Error("Mercado Pago no devolvió el link de pago");
    return { id: res.id, url };
  },
  async getPayment(id: string): Promise<PaymentInfo> {
    const payment = new Payment(config());
    const p = await payment.get({ id });
    const metadata = (p.metadata ?? {}) as Record<string, unknown>;
    return {
      id: String(p.id ?? id),
      status: mapStatus(p.status),
      email: (typeof metadata.email === "string" ? metadata.email : null) ?? p.payer?.email ?? null,
      total: typeof p.transaction_amount === "number" ? p.transaction_amount : null,
      orderId: p.external_reference ?? (typeof metadata.order_id === "string" ? metadata.order_id : null),
      items: typeof metadata.items === "string" ? metadata.items : null,
    };
  },
};
