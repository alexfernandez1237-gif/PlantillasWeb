export type CategoryId = "ecommerce" | "landing-pages" | "business" | "portfolios" | "professional-services";

export interface Category {
  id: CategoryId;
  name: string;
  title: string;
  description: string;
  intro: string;
}

export const categories: Category[] = [
  {
    id: "ecommerce",
    name: "Ecommerce",
    title: "Ecommerce website templates",
    description: "Storefronts built around real catalogs — drops, variants, routines and bundles.",
    intro:
      "Shopify themes designed for brands that sell on story as much as on product. Lookbooks, drop countdowns, ingredient panels and fast product pages — without an app for every section.",
  },
  {
    id: "landing-pages",
    name: "Landing pages",
    title: "Landing page templates",
    description: "Single-purpose pages engineered to convert: launches, cohorts and waitlists.",
    intro:
      "One page, one job. Long-form sales pages and launch sites with the structure, copy framework and checkout blocks already in place, so you can focus on the offer.",
  },
  {
    id: "business",
    name: "Business",
    title: "Website templates for local businesses",
    description: "Restaurants, barbershops and gyms — with menus, bookings and schedules built in.",
    intro:
      "Local businesses need more than a pretty homepage. These templates ship with the operational pieces — menus with dietary tags, booking flows, class schedules — that owners can update themselves.",
  },
  {
    id: "portfolios",
    name: "Portfolios",
    title: "Portfolio website templates",
    description: "For designers, photographers and freelancers who are judged by their craft.",
    intro:
      "Case studies that read like stories, galleries that load fast, and an inquiry flow that qualifies leads. Built for people whose website is their first impression.",
  },
  {
    id: "professional-services",
    name: "Professional services",
    title: "Templates for agencies and professional firms",
    description: "Agencies, studios, firms and real estate — sites that sell expertise.",
    intro:
      "Service businesses win on trust. These templates combine credentials, productized offers and qualifying contact flows into websites that turn visitors into briefs.",
  },
];

export const categoryById = Object.fromEntries(categories.map((c) => [c.id, c])) as Record<CategoryId, Category>;
