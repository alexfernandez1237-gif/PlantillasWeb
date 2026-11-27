export type LicenseId = "standard" | "studio" | "store";

export interface LicenseInfo {
  id: LicenseId;
  name: string;
  short: string;
  description: string;
  points: string[];
}

export const licenses: Record<LicenseId, LicenseInfo> = {
  standard: {
    id: "standard",
    name: "Standard",
    short: "1 website",
    description: "Use the template for one website — your own or a single client's.",
    points: [
      "One end website (personal or for one client)",
      "Commercial use and unlimited edits",
      "Free updates for the life of the product",
    ],
  },
  studio: {
    id: "studio",
    name: "Studio",
    short: "Unlimited client sites",
    description: "Build unlimited client websites from the template, for one studio of up to 5 people.",
    points: [
      "Unlimited client websites for your studio",
      "Up to 5 team members",
      "Client handoff kit for every project",
    ],
  },
  store: {
    id: "store",
    name: "Single store",
    short: "1 Shopify store",
    description: "Install the theme on one Shopify store. Includes 12 months of updates and support.",
    points: [
      "One Shopify store",
      "12 months of theme updates",
      "Email support",
    ],
  },
};
