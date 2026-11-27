import "server-only";

/** Acceso a variables de entorno del servidor. Un string vacío cuenta como "no configurado". */
function get(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim() !== "" ? v.trim() : undefined;
}

export const env = {
  mpAccessToken: () => get("MERCADOPAGO_ACCESS_TOKEN"),
  mpWebhookSecret: () => get("MERCADOPAGO_WEBHOOK_SECRET"),
  deliveryAssets: () => get("DELIVERY_ASSETS"),
  resendApiKey: () => get("RESEND_API_KEY"),
  emailFrom: () => get("EMAIL_FROM"),
  contactInbox: () => get("CONTACT_INBOX"),
  isProduction: () => process.env.NODE_ENV === "production",
};
