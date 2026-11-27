import "server-only";

/** Server-side environment access. Empty strings count as "not set". */
function get(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim() !== "" ? v.trim() : undefined;
}

export const env = {
  polarAccessToken: () => get("POLAR_ACCESS_TOKEN"),
  polarEnvironment: (): "production" | "sandbox" => (get("POLAR_ENVIRONMENT") === "production" ? "production" : "sandbox"),
  polarOrderProductId: () => get("POLAR_ORDER_PRODUCT_ID"),
  polarWebhookSecret: () => get("POLAR_WEBHOOK_SECRET"),
  deliveryAssets: () => get("DELIVERY_ASSETS"),
  resendApiKey: () => get("RESEND_API_KEY"),
  emailFrom: () => get("EMAIL_FROM"),
  contactInbox: () => get("CONTACT_INBOX"),
  isProduction: () => process.env.NODE_ENV === "production",
};
