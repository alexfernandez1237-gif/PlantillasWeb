/**
 * Global store configuration.
 * Everything brand-level (name, contact, currency, notices) is edited here.
 */
export const site = {
  name: "Plinto",
  legalName: "Plinto (provisional brand) — [Owner legal name], Argentina",
  tagline: "Launch-ready websites, by industry.",
  description:
    "Premium, industry-specific website templates with real functionality, a client handoff kit and a clear commercial license. One-time price, instant delivery.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  /** Placeholder until the brand domain is registered (see docs/plan-de-negocios.md §8). */
  email: "hello@plinto.studio",
  supportResponse: "within 2 business days",
  location: "Buenos Aires, Argentina",
  currency: "USD" as const,
  merchantOfRecord: "Polar",
  /**
   * Preview mode: shows a slim notice that the catalog is demo content and that
   * checkout is not open yet. Set to false at launch.
   */
  previewMode: true,
  /** Shown at the top of legal pages until reviewed by counsel. */
  legalDraft: true,
  legalLastUpdated: "2026-11-27",
  /** Fill in when the brand accounts exist. Empty values are not rendered. */
  social: {
    x: "",
    instagram: "",
    dribbble: "",
    linkedin: "",
  },
} as const;

export type Site = typeof site;
