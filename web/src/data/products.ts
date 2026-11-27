import type { CategoryId } from "./categories";
import type { LicenseId } from "./licenses";
import { prices, type PricedSlug } from "./prices";

/**
 * ─────────────────────────────────────────────────────────────
 *  PRODUCT CATALOG
 *  To add a template: add an entry here, its prices in prices.ts,
 *  (optionally) a live demo in src/components/demo/demos.tsx, then
 *  run `npm run previews` to generate its screenshots.
 *
 *  All products below are DEMO products for the preview store.
 *  `popularity` is a placeholder ranking (no sales data exists yet);
 *  replace it with real sales data after launch.
 * ─────────────────────────────────────────────────────────────
 */

export type PlatformId = "framer" | "shopify";
export type ProductTag = "new" | "featured" | "free";
export type ProductStatus = "available" | "coming-soon";

export interface Product {
  slug: PricedSlug;
  number: string;
  name: string;
  tagline: string;
  summary: string;
  description: string[];
  industry: string;
  categories: CategoryId[];
  platform: PlatformId;
  status: ProductStatus;
  tags: ProductTag[];
  /** Demo ranking 0–100 used by "Most popular". Not based on sales. */
  popularity: number;
  releasedAt: string;
  updatedAt: string;
  version: string;
  highlights: string[];
  pages: string[];
  features: { title: string; text: string }[];
  integrations: string[];
  compatibility: { label: string; value: string }[];
  includes: string[];
  faqs: { q: string; a: string }[];
  changelog: { version: string; date: string; notes: string }[];
  /** Two-tone used by placeholders and card backdrops. */
  swatch: [string, string];
  keywords: string[];
}

export const platforms: Record<PlatformId, { name: string; note: string }> = {
  framer: {
    name: "Framer",
    note: "Delivered as a Framer remix link — the full project is duplicated into your Framer account.",
  },
  shopify: {
    name: "Shopify",
    note: "Delivered as a Shopify Online Store 2.0 theme file (.zip), installed from your Shopify admin.",
  },
};

const framerCompatibility = (extra: { label: string; value: string }[] = []) => [
  { label: "Platform", value: "Framer (visual editor + CMS)" },
  { label: "To publish", value: "A Framer site plan is needed for a custom domain — billed by Framer, check framer.com/pricing" },
  { label: "Responsive", value: "Desktop, tablet and mobile breakpoints" },
  { label: "Languages", value: "English + Spanish copy included" },
  ...extra,
  { label: "Coding required", value: "None" },
];

const shopifyCompatibility = (extra: { label: string; value: string }[] = []) => [
  { label: "Platform", value: "Shopify — Online Store 2.0" },
  { label: "Shopify plan", value: "Any plan that supports custom themes" },
  { label: "Editing", value: "Shopify theme editor: sections & blocks" },
  { label: "Responsive", value: "Desktop, tablet and mobile" },
  ...extra,
  { label: "Coding required", value: "None for setup; Liquid for deep changes" },
];

const framerIncludes = [
  "Remix link — the complete project, duplicated into your Framer account",
  "Customization guide (web + PDF) with content length limits per section",
  "3 video walkthroughs: rebrand in 10 minutes, CMS, publishing",
  "Client handoff kit — a short editing video and guide for your client",
  "English and Spanish copy, written natively",
  "Free updates for the life of the product",
  "Email support, reply within 2 business days",
];

const shopifyIncludes = [
  "Theme file (.zip) for Shopify Online Store 2.0",
  "Style presets and section library",
  "Setup guide and video walkthroughs",
  "12 months of theme updates",
  "Email support, reply within 2 business days",
];

const framerFaqs = [
  {
    q: "Do I need a paid Framer plan?",
    a: "You can edit and preview for free. To publish on your own domain you need a Framer site plan, billed by Framer — it is not included in the template price.",
  },
  {
    q: "How do I receive the template?",
    a: "After payment you receive a remix link by email and on the order page. One click duplicates the full project into your Framer account.",
  },
  {
    q: "Can I use it for a client?",
    a: "The Standard license covers one website, including one client's. For several client projects choose the Studio license.",
  },
];

const shopifyFaqs = [
  {
    q: "Which Shopify plans are compatible?",
    a: "Any Shopify plan that allows custom themes. The theme is built for Online Store 2.0 (sections everywhere).",
  },
  {
    q: "Do I need apps?",
    a: "Core features — drops, lookbooks, size guides, filters — work without apps. Reviews and subscriptions use the app of your choice; integration points are documented.",
  },
];

export const products: Product[] = [
  {
    slug: "norte",
    number: "01",
    name: "Norte",
    tagline: "The agency site that sells your services, not just your portfolio.",
    summary: "Agency & studio template with productized packages, a qualifying brief form and results-led case studies.",
    description: [
      "Norte is built for studios that want their website to bring in qualified work. Instead of a gallery with a contact link, it walks prospects from proof (case studies with outcomes) to offer (packages with clear scope) to action (a brief that qualifies budget and timing).",
      "Every section is driven by variables and CMS collections, so rebranding takes minutes and adding a case study takes one form.",
    ],
    industry: "Agencies & studios",
    categories: ["professional-services", "portfolios"],
    platform: "framer",
    status: "available",
    tags: ["featured"],
    popularity: 96,
    releasedAt: "2026-09-08",
    updatedAt: "2026-11-12",
    version: "1.2",
    highlights: ["Productized packages", "Qualifying brief form", "Case studies CMS", "Light & dark modes"],
    pages: ["Home (2 hero variants)", "Services", "Service detail", "Work", "Case study", "Packages & pricing", "Process", "About", "Careers (CMS)", "Journal (CMS)", "Contact & brief", "404"],
    features: [
      { title: "Packages with scope", text: "Productized offers with price ranges, timelines and deliverables — editable from the CMS." },
      { title: "Brief that qualifies", text: "Budget, timeline and project type fields route serious inquiries to the top of your inbox." },
      { title: "Outcome-led case studies", text: "Each case leads with the result, then the process. Metrics blocks, galleries and credits included." },
      { title: "Book a call", text: "Drop-in slot for Cal.com or Calendly, documented step by step." },
      { title: "Two modes", text: "Light and dark color modes driven by the same variable set." },
      { title: "Reduced-motion ready", text: "Subtle scroll animations with a reduced-motion fallback." },
    ],
    integrations: ["Cal.com", "Calendly", "Framer Forms", "Google Analytics / Plausible"],
    compatibility: framerCompatibility([{ label: "CMS collections", value: "Case studies, Services, Careers, Journal" }]),
    includes: framerIncludes,
    faqs: [
      ...framerFaqs,
      { q: "Can I hide the pricing on packages?", a: "Yes. Each package has a toggle to show a price, a range or “On request”." },
    ],
    changelog: [
      { version: "1.2", date: "2026-11-12", notes: "Dark mode refinements, new case study layout." },
      { version: "1.1", date: "2026-10-03", notes: "Spanish copy, Careers collection." },
      { version: "1.0", date: "2026-09-08", notes: "Initial release." },
    ],
    swatch: ["#e9e6df", "#1b1b1f"],
    keywords: ["agency", "studio", "design studio", "marketing agency", "services", "case studies"],
  },
  {
    slug: "sobremesa",
    number: "02",
    name: "Sobremesa",
    tagline: "A restaurant website your client can update in two minutes.",
    summary: "Restaurant & café template with a CMS menu, dietary tags, reservations and opening hours built in.",
    description: [
      "Sobremesa turns the most-edited part of a restaurant website — the menu — into a CMS the owner can update from a phone. Categories, prices, dietary tags and seasonal specials stay in sync across the menu page and the homepage.",
      "Reservations, opening hours and location are designed as first-class sections, with documented embeds for the booking tools restaurants actually use.",
    ],
    industry: "Restaurants & cafés",
    categories: ["business"],
    platform: "framer",
    status: "available",
    tags: ["featured"],
    popularity: 91,
    releasedAt: "2026-10-01",
    updatedAt: "2026-11-05",
    version: "1.1",
    highlights: ["CMS menu with dietary tags", "Reservations", "Hours & location", "Private events"],
    pages: ["Home", "Menu", "Reservations", "Our story", "Events & private dining", "Gallery", "Visit (hours & map)", "Contact", "404"],
    features: [
      { title: "Menu from the CMS", text: "Categories, prices, descriptions and tags (vegan, vegetarian, gluten-free) — one edit updates everywhere." },
      { title: "Dietary filter", text: "Guests can filter the menu by dietary needs in one tap." },
      { title: "Reservations", text: "Documented embed patterns for the major booking providers, plus a phone fallback." },
      { title: "Hours that make sense", text: "Weekly hours and special closures in one place, with local business structured data." },
      { title: "Events collection", text: "Tastings, live music and private dining as CMS entries." },
      { title: "Printable menu", text: "A print-friendly menu page for the front door or table QR codes." },
    ],
    integrations: ["OpenTable", "TheFork", "Resy", "Google Reserve", "Google Maps"],
    compatibility: framerCompatibility([{ label: "CMS collections", value: "Menu items, Menu categories, Events" }, { label: "Structured data", value: "Restaurant / LocalBusiness" }]),
    includes: framerIncludes,
    faqs: [
      ...framerFaqs,
      { q: "Which reservation systems work?", a: "Any provider that offers an embed or a booking link. Step-by-step patterns are included for the most common ones." },
    ],
    changelog: [
      { version: "1.1", date: "2026-11-05", notes: "Dietary filter and printable menu." },
      { version: "1.0", date: "2026-10-01", notes: "Initial release." },
    ],
    swatch: ["#efe3d0", "#5a2a1b"],
    keywords: ["restaurant", "cafe", "bistro", "menu", "food", "reservations", "bar"],
  },
  {
    slug: "domus",
    number: "03",
    name: "Domus",
    tagline: "Property listings with portal-grade detail pages.",
    summary: "Real estate template with a 20-field property CMS, live filters, agent profiles and valuation requests.",
    description: [
      "Domus gives independent agencies a listings experience that holds its own next to the big portals: filterable search, rich property pages with fact sheets and galleries, and a request flow on every listing.",
      "Properties live in the CMS with more than twenty fields, so agents can publish a new listing without touching the layout.",
    ],
    industry: "Real estate",
    categories: ["professional-services", "business"],
    platform: "framer",
    status: "available",
    tags: ["new", "featured"],
    popularity: 78,
    releasedAt: "2026-11-10",
    updatedAt: "2026-11-10",
    version: "1.0",
    highlights: ["Listings with live filters", "Property fact sheets", "Agent profiles", "Valuation requests"],
    pages: ["Home with search", "Listings", "Property detail", "Agents", "Agent profile", "Sell / valuation", "About", "Contact", "404"],
    features: [
      { title: "Search that filters", text: "Operation, type, price range, bedrooms and area — instant results, no page reloads." },
      { title: "Property pages", text: "Gallery, fact sheet, features list, floor plan slot and a request form on every listing." },
      { title: "20+ CMS fields", text: "Price, status, surfaces, amenities, coordinates — structured for consistency." },
      { title: "Agents", text: "Profiles with their listings, languages and direct contact." },
      { title: "Valuation flow", text: "A dedicated page to capture sellers, the highest-value lead for an agency." },
      { title: "Featured listings", text: "Pin listings to the homepage from the CMS." },
    ],
    integrations: ["Google Maps", "Framer Forms", "WhatsApp click-to-chat"],
    compatibility: framerCompatibility([{ label: "CMS collections", value: "Properties, Agents, Neighborhoods" }, { label: "MLS / IDX", value: "Not included — listings are managed in the CMS" }]),
    includes: framerIncludes,
    faqs: [
      ...framerFaqs,
      { q: "Does it connect to MLS or IDX feeds?", a: "No. Listings are managed in the Framer CMS. This keeps the template simple and fast; MLS integrations require third-party services." },
    ],
    changelog: [{ version: "1.0", date: "2026-11-10", notes: "Initial release." }],
    swatch: ["#e4e2da", "#23302b"],
    keywords: ["real estate", "realtor", "property", "listings", "agency", "homes", "apartments"],
  },
  {
    slug: "folio-pro",
    number: "04",
    name: "Folio Pro",
    tagline: "Case studies that read like stories.",
    summary: "Portfolio for designers and freelancers with filterable work, long-form case studies and an availability status.",
    description: [
      "Folio Pro is a portfolio for people who are hired for their thinking, not just their visuals. Case studies follow a narrative structure — context, problem, approach, outcome — with flexible media blocks.",
      "An availability badge, a services page and a short inquiry form turn admirers into clients.",
    ],
    industry: "Designers & freelancers",
    categories: ["portfolios"],
    platform: "framer",
    status: "available",
    tags: [],
    popularity: 88,
    releasedAt: "2026-08-20",
    updatedAt: "2026-10-28",
    version: "1.3",
    highlights: ["Filterable work", "Narrative case studies", "Availability status", "Downloadable CV"],
    pages: ["Home", "Work", "Case study", "About", "Services", "Notes (CMS)", "Contact", "404"],
    features: [
      { title: "Work, filtered", text: "Filter projects by discipline; each card previews the outcome." },
      { title: "Narrative structure", text: "Case study blocks guide you through context, problem, approach and outcome." },
      { title: "Availability badge", text: "Show “Available from March” or “Booked” from a single setting." },
      { title: "Notes", text: "A lightweight writing section to show how you think." },
      { title: "CV download", text: "Attach a PDF résumé from the CMS." },
      { title: "Fast media", text: "Optimized images and video blocks that keep pages light." },
    ],
    integrations: ["Framer Forms", "Cal.com", "Read.cv-style CV link"],
    compatibility: framerCompatibility([{ label: "CMS collections", value: "Projects, Notes" }]),
    includes: framerIncludes,
    faqs: [
      ...framerFaqs,
      { q: "What is the difference with Folio Lite?", a: "Folio Lite is a free one-page portfolio. Folio Pro adds case study pages, filters, notes, services and the availability system." },
    ],
    changelog: [
      { version: "1.3", date: "2026-10-28", notes: "Availability badge and CV download." },
      { version: "1.0", date: "2026-08-20", notes: "Initial release." },
    ],
    swatch: ["#ecebe6", "#1a1a1a"],
    keywords: ["portfolio", "designer", "freelancer", "case study", "ux", "product designer"],
  },
  {
    slug: "folio-lite",
    number: "05",
    name: "Folio Lite",
    tagline: "A one-page portfolio. Free, and still crafted.",
    summary: "A free single-page portfolio with projects, about and contact — the lighter sibling of Folio Pro.",
    description: [
      "Folio Lite is a complete one-page portfolio you can publish today: an introduction, selected projects, a short about section and a contact block.",
      "It shares the design system of Folio Pro, so upgrading later keeps your content and your look.",
    ],
    industry: "Designers & students",
    categories: ["portfolios"],
    platform: "framer",
    status: "available",
    tags: ["free"],
    popularity: 90,
    releasedAt: "2026-08-20",
    updatedAt: "2026-10-28",
    version: "1.1",
    highlights: ["One page", "Projects grid", "Contact block", "Free"],
    pages: ["Home (single page)", "404"],
    features: [
      { title: "Ready in an afternoon", text: "Swap the text, drop in your images, publish." },
      { title: "Same system as Pro", text: "Variables and components match Folio Pro for an easy upgrade." },
      { title: "Light and fast", text: "No CMS overhead, minimal motion." },
    ],
    integrations: ["Framer Forms"],
    compatibility: framerCompatibility(),
    includes: [
      "Remix link — the complete project, duplicated into your Framer account",
      "Quick-start guide",
      "English and Spanish copy",
      "Free updates",
    ],
    faqs: [
      { q: "Is it really free?", a: "Yes. You get the full project via checkout at $0 so we can send you the remix link and future updates." },
      { q: "Can I use it commercially?", a: "Yes, under the Standard license: one website, personal or for one client." },
    ],
    changelog: [{ version: "1.1", date: "2026-10-28", notes: "Spanish copy." }],
    swatch: ["#f1efe9", "#2a2a2a"],
    keywords: ["free", "portfolio", "one page", "student", "designer"],
  },
  {
    slug: "aperture",
    number: "06",
    name: "Aperture",
    tagline: "Galleries that load fast and sell the shoot.",
    summary: "Photographer & filmmaker template with fast galleries, packages and an event inquiry form.",
    description: [
      "Aperture is built for photographers who sell experiences: weddings, editorial, brands. Galleries are optimized for heavy imagery, and every gallery leads to a package and an inquiry.",
      "The inquiry form asks the questions photographers need answered — date, location, type of event — before the first call.",
    ],
    industry: "Photographers & filmmakers",
    categories: ["portfolios"],
    platform: "framer",
    status: "available",
    tags: ["featured"],
    popularity: 84,
    releasedAt: "2026-09-22",
    updatedAt: "2026-11-01",
    version: "1.1",
    highlights: ["Fast galleries", "Packages & pricing", "Event inquiry form", "Video reels"],
    pages: ["Home", "Galleries", "Gallery detail", "Films", "Packages", "About", "Inquire", "404"],
    features: [
      { title: "Built for heavy imagery", text: "Lazy-loaded, responsive galleries that keep the first view fast." },
      { title: "Packages", text: "Clear tiers with what is included — the question every client asks." },
      { title: "Event inquiry", text: "Date, venue, guest count and budget fields, ready for your workflow." },
      { title: "Films", text: "Embedded reels with poster frames." },
      { title: "Categories", text: "Weddings, portraits, editorial — or your own taxonomy." },
      { title: "Client words", text: "Testimonials tied to the galleries they belong to." },
    ],
    integrations: ["Vimeo", "YouTube", "Framer Forms", "Calendly"],
    compatibility: framerCompatibility([{ label: "CMS collections", value: "Galleries, Films, Testimonials" }]),
    includes: framerIncludes,
    faqs: framerFaqs,
    changelog: [{ version: "1.1", date: "2026-11-01", notes: "Films page." }],
    swatch: ["#e7e1d6", "#2b2420"],
    keywords: ["photographer", "photography", "wedding", "filmmaker", "videographer", "gallery"],
  },
  {
    slug: "fade",
    number: "07",
    name: "Fade",
    tagline: "Book the chair in two taps.",
    summary: "Barbershop & salon template with services and prices, barber profiles and a booking flow.",
    description: [
      "Fade gives barbershops and salons a brand presence that booking apps alone cannot: a confident visual identity, services with clear prices, the team behind the chair and a booking flow that starts with the service.",
      "Booking is designed to hand off to the provider the shop already uses, with patterns documented for the most common ones.",
    ],
    industry: "Barbershops & salons",
    categories: ["business"],
    platform: "framer",
    status: "available",
    tags: [],
    popularity: 80,
    releasedAt: "2026-10-15",
    updatedAt: "2026-11-02",
    version: "1.0",
    highlights: ["Services & prices", "Book by barber", "Team profiles", "Gallery of cuts"],
    pages: ["Home", "Services", "Team", "Barber profile", "Book", "Shop", "Visit", "404"],
    features: [
      { title: "Service-first booking", text: "Pick the service, then the barber, then the time — handed off to your booking provider." },
      { title: "Prices that update", text: "Services, durations and prices live in the CMS." },
      { title: "The team", text: "Profiles with specialties and their own booking link." },
      { title: "Cuts gallery", text: "A social-style grid that keeps the site fresh." },
      { title: "Products", text: "A simple shelf for the products sold in the shop." },
      { title: "Local SEO", text: "Hair salon / barber shop structured data and opening hours." },
    ],
    integrations: ["Booksy", "Fresha", "Square Appointments", "Cal.com"],
    compatibility: framerCompatibility([{ label: "CMS collections", value: "Services, Team, Products" }]),
    includes: framerIncludes,
    faqs: [
      ...framerFaqs,
      { q: "Does it take bookings by itself?", a: "No — it hands off to your booking provider (Booksy, Fresha, Square, Cal.com…). That keeps availability, reminders and payments where they already work." },
    ],
    changelog: [{ version: "1.0", date: "2026-10-15", notes: "Initial release." }],
    swatch: ["#e8e4dc", "#141414"],
    keywords: ["barber", "barbershop", "salon", "hair", "booking", "grooming"],
  },
  {
    slug: "rep",
    number: "08",
    name: "Rep",
    tagline: "Schedules, plans and a first class that converts.",
    summary: "Gym & personal trainer template with a weekly class schedule, membership plans and a free-trial flow.",
    description: [
      "Rep is designed around the three questions every visitor to a gym website has: when are the classes, how much does it cost, and how do I try it. The schedule is filterable by day and class type, plans can be compared monthly or yearly, and the free-trial form is never more than a scroll away.",
      "A coach variant turns the same system into a personal-brand site for trainers who sell online programs.",
    ],
    industry: "Gyms & trainers",
    categories: ["business"],
    platform: "framer",
    status: "available",
    tags: [],
    popularity: 70,
    releasedAt: "2026-10-22",
    updatedAt: "2026-10-22",
    version: "1.0",
    highlights: ["Filterable class schedule", "Monthly / yearly plans", "Free-trial form", "Coach variant"],
    pages: ["Home", "Classes", "Schedule", "Memberships", "Coaches", "Free trial", "Journal", "Contact", "404"],
    features: [
      { title: "Weekly schedule", text: "Classes by day, filterable by type and level, edited in the CMS." },
      { title: "Plans compared", text: "Monthly / yearly toggle with what is included per tier." },
      { title: "First class free", text: "A short form that captures trial leads." },
      { title: "Coaches", text: "Profiles with specialties and certifications." },
      { title: "Two variants", text: "Gym (classes and plans) or personal trainer (programs and coaching)." },
      { title: "Results, honestly", text: "Testimonial blocks designed for real member stories." },
    ],
    integrations: ["Mindbody", "Glofox", "Cal.com", "Framer Forms"],
    compatibility: framerCompatibility([{ label: "CMS collections", value: "Classes, Coaches, Plans, Journal" }]),
    includes: framerIncludes,
    faqs: framerFaqs,
    changelog: [{ version: "1.0", date: "2026-10-22", notes: "Initial release." }],
    swatch: ["#dfe3d6", "#111311"],
    keywords: ["gym", "fitness", "personal trainer", "crossfit", "yoga", "classes", "studio"],
  },
  {
    slug: "cohort",
    number: "09",
    name: "Cohort",
    tagline: "A sales page with the structure already in place.",
    summary: "Course & digital product landing page with curriculum, instructor, pricing tiers and checkout blocks.",
    description: [
      "Cohort is a long-form sales page for courses, cohorts and digital products. It follows a proven narrative — promise, proof, curriculum, instructor, offer, objections — and ships with a copy framework so you are never staring at an empty section.",
      "Checkout blocks are ready for the payment link of your choice, with waitlist and open-cart variants.",
    ],
    industry: "Courses & digital products",
    categories: ["landing-pages"],
    platform: "framer",
    status: "available",
    tags: [],
    popularity: 75,
    releasedAt: "2026-09-30",
    updatedAt: "2026-11-08",
    version: "1.1",
    highlights: ["Curriculum accordion", "3 pricing tiers", "Waitlist & open-cart modes", "Copy framework"],
    pages: ["Sales page", "Waitlist variant", "Thank you", "Terms", "404"],
    features: [
      { title: "Narrative that sells", text: "Sections ordered by the questions buyers ask, with prompts for each." },
      { title: "Curriculum", text: "Modules and lessons in an accordion, with durations." },
      { title: "Pricing tiers", text: "Three tiers with a highlighted option and a guarantee block." },
      { title: "Checkout blocks", text: "Buttons ready for Polar, Gumroad, Stripe Payment Links and more." },
      { title: "Launch modes", text: "Switch between waitlist and open cart without rebuilding the page." },
      { title: "FAQ for objections", text: "A structured FAQ designed to handle the top buying objections." },
    ],
    integrations: ["Polar", "Gumroad", "Stripe Payment Links", "ConvertKit / Kit", "Framer Forms"],
    compatibility: framerCompatibility(),
    includes: [...framerIncludes, "Sales copy framework with examples"],
    faqs: framerFaqs,
    changelog: [{ version: "1.1", date: "2026-11-08", notes: "Waitlist variant." }],
    swatch: ["#e6e4f1", "#1c1838"],
    keywords: ["course", "cohort", "sales page", "landing page", "digital product", "coach", "creator"],
  },
  {
    slug: "orbit",
    number: "10",
    name: "Orbit",
    tagline: "Launch day, handled.",
    summary: "Product launch & waitlist landing page with a countdown, feature tour and referral-ready signup.",
    description: [
      "Orbit is a launch page for apps and physical products that are not out yet. A countdown, a feature tour and a waitlist form do the work of building demand before day one.",
      "After launch, the same page switches to an availability mode with pricing and download or buy buttons.",
    ],
    industry: "Product launches",
    categories: ["landing-pages"],
    platform: "framer",
    status: "available",
    tags: ["new"],
    popularity: 62,
    releasedAt: "2026-11-18",
    updatedAt: "2026-11-18",
    version: "1.0",
    highlights: ["Launch countdown", "Waitlist form", "Feature tour", "Post-launch mode"],
    pages: ["Launch page", "Post-launch variant", "Press kit", "Privacy", "404"],
    features: [
      { title: "Countdown", text: "Set the date once; the page counts down in the visitor's timezone." },
      { title: "Waitlist", text: "Email capture ready for your email tool." },
      { title: "Feature tour", text: "Sticky product visuals with features that scroll past." },
      { title: "Press kit", text: "Logos, screenshots and boilerplate in one place." },
      { title: "Launch switch", text: "From waitlist to available with one variant change." },
      { title: "Social cards", text: "Pre-sized Open Graph images per page." },
    ],
    integrations: ["Loops", "Kit", "Mailchimp", "Framer Forms"],
    compatibility: framerCompatibility(),
    includes: framerIncludes,
    faqs: framerFaqs,
    changelog: [{ version: "1.0", date: "2026-11-18", notes: "Initial release." }],
    swatch: ["#e3e6ee", "#0b0f1a"],
    keywords: ["launch", "waitlist", "app", "startup", "product", "landing page", "countdown"],
  },
  {
    slug: "counsel",
    number: "11",
    name: "Counsel",
    tagline: "Quiet authority for firms that are trusted for a living.",
    summary: "Law firm & consultancy template with practice areas, partner profiles, insights and a consultation request.",
    description: [
      "Counsel is for firms whose clients buy trust: law, accounting, advisory. The design is restrained and editorial; the structure leads from practice areas to the people behind them to a confidential consultation request.",
      "An insights section helps firms show expertise and earn search traffic over time.",
    ],
    industry: "Law & consulting firms",
    categories: ["professional-services"],
    platform: "framer",
    status: "available",
    tags: ["new"],
    popularity: 66,
    releasedAt: "2026-11-20",
    updatedAt: "2026-11-20",
    version: "1.0",
    highlights: ["Practice areas", "Partner profiles", "Insights (CMS)", "Consultation request"],
    pages: ["Home", "Practice areas", "Practice detail", "People", "Partner profile", "Insights (CMS)", "Article", "Careers", "Contact", "404"],
    features: [
      { title: "Practice areas", text: "Structured pages for each area with matters, people and insights." },
      { title: "People", text: "Partner and associate profiles with credentials and languages." },
      { title: "Insights", text: "Articles and updates to show expertise and support SEO." },
      { title: "Confidential request", text: "A consultation form with matter type and conflict-check fields." },
      { title: "Editorial typography", text: "Serif-led system that reads like a publication." },
      { title: "Multi-office", text: "Offices with addresses and hours." },
    ],
    integrations: ["Framer Forms", "Cal.com", "Google Maps"],
    compatibility: framerCompatibility([{ label: "CMS collections", value: "Practice areas, People, Insights" }]),
    includes: framerIncludes,
    faqs: framerFaqs,
    changelog: [{ version: "1.0", date: "2026-11-20", notes: "Initial release." }],
    swatch: ["#ebe7df", "#1d2233"],
    keywords: ["law firm", "lawyer", "attorney", "consulting", "accounting", "advisory", "professional"],
  },
  {
    slug: "drop",
    number: "12",
    name: "Drop",
    tagline: "Streetwear storefront with drops built in.",
    summary: "Shopify theme for streetwear and fashion brands: drop countdowns, lookbooks, size guides and fast product pages.",
    description: [
      "Drop is a Shopify theme for brands that sell in releases. A drop section with countdown and waitlist, editorial lookbooks and a product page tuned for variants and sizing.",
      "Everything is built with Online Store 2.0 sections, so merchants rearrange the store from the theme editor.",
    ],
    industry: "Streetwear & fashion",
    categories: ["ecommerce"],
    platform: "shopify",
    status: "coming-soon",
    tags: [],
    popularity: 58,
    releasedAt: "2027-02-01",
    updatedAt: "2026-11-25",
    version: "0.9 (preview)",
    highlights: ["Drop countdown", "Lookbooks", "Size guide", "Slide-out cart"],
    pages: ["Home", "Collection", "Product", "Lookbook", "Drop", "About", "Cart", "Search", "404"],
    features: [
      { title: "Drops", text: "Countdown, waitlist and a release section that turns into a buy section at launch." },
      { title: "Lookbooks", text: "Shoppable editorial pages." },
      { title: "Sizing", text: "Size guide drawer and fit notes per product." },
      { title: "Variants", text: "Color swatches and size pickers built for apparel." },
      { title: "Slide-out cart", text: "With upsells and free-shipping progress." },
      { title: "Collaborations", text: "A template for artist and brand collabs." },
    ],
    integrations: ["Shopify Markets", "Klaviyo", "Judge.me (reviews)", "Shopify Search & Discovery"],
    compatibility: shopifyCompatibility(),
    includes: shopifyIncludes,
    faqs: shopifyFaqs,
    changelog: [{ version: "0.9", date: "2026-11-25", notes: "Preview of the theme — release planned." }],
    swatch: ["#d9d9d4", "#0d0d0d"],
    keywords: ["streetwear", "fashion", "clothing", "apparel", "shopify", "drop", "ecommerce"],
  },
  {
    slug: "ritual",
    number: "13",
    name: "Ritual",
    tagline: "Skincare pages that explain the formula.",
    summary: "Shopify theme for beauty and wellness brands: ingredient panels, routines, quizzes and subscriptions.",
    description: [
      "Ritual is a Shopify theme for beauty and wellness brands that sell on formulation. Product pages lead with ingredients, benefits and how-to-use; routines bundle products into regimens.",
      "A simple recommendation quiz and documented subscription integration help increase order value.",
    ],
    industry: "Beauty & wellness",
    categories: ["ecommerce"],
    platform: "shopify",
    status: "coming-soon",
    tags: [],
    popularity: 52,
    releasedAt: "2027-03-01",
    updatedAt: "2026-11-25",
    version: "0.9 (preview)",
    highlights: ["Ingredient panels", "Shop the routine", "Recommendation quiz", "Subscriptions"],
    pages: ["Home", "Collection", "Product", "Routines", "Quiz", "Ingredients glossary", "About", "Cart", "404"],
    features: [
      { title: "Ingredients first", text: "Key actives, full INCI list and benefits from metafields." },
      { title: "Routines", text: "Bundle products into morning / evening regimens." },
      { title: "Quiz", text: "A short recommendation quiz without an app." },
      { title: "How to use", text: "Steps, frequency and pairing notes per product." },
      { title: "Subscriptions", text: "Integration points for your subscription app." },
      { title: "Reviews", text: "Designed slots for your reviews app." },
    ],
    integrations: ["Shopify Subscriptions", "Klaviyo", "Judge.me (reviews)", "Shopify Markets"],
    compatibility: shopifyCompatibility([{ label: "Metafields", value: "Ingredients, benefits, how-to-use" }]),
    includes: shopifyIncludes,
    faqs: shopifyFaqs,
    changelog: [{ version: "0.9", date: "2026-11-25", notes: "Preview of the theme — release planned." }],
    swatch: ["#efe6e0", "#3d2a26"],
    keywords: ["beauty", "skincare", "cosmetics", "wellness", "shopify", "ecommerce", "accessories"],
  },
];

/* ───────────────────────── helpers ───────────────────────── */

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export type PriceMap = Partial<Record<LicenseId, number>>;

export function getPrices(slug: PricedSlug): PriceMap {
  return prices[slug] as PriceMap;
}

/** Licenses offered by a product, in display order. */
export function getLicenseOptions(slug: PricedSlug): { license: LicenseId; price: number }[] {
  const map = getPrices(slug);
  return (["standard", "studio", "store"] as const)
    .filter((l) => typeof map[l] === "number")
    .map((l) => ({ license: l, price: map[l] as number }));
}

/** Lowest price of a product (used for "from $X" and sorting). */
export function getFromPrice(slug: PricedSlug): number {
  return Math.min(...getLicenseOptions(slug).map((o) => o.price));
}

export function getUnitPrice(slug: string, license: LicenseId): number | null {
  const product = getProduct(slug);
  if (!product) return null;
  const price = getPrices(product.slug)[license];
  return typeof price === "number" ? price : null;
}
