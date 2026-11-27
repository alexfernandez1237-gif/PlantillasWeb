import { absoluteUrl, config, localePath, tx } from "@/lib/site";
import { WEEKDAYS } from "@/lib/hours";
import type { Locale } from "@/lib/types";

const DAY_NAMES: Record<string, string> = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" };

/** Datos estructurados schema.org/Restaurant (Google los usa para el panel del negocio). */
export function JsonLd({ locale }: { locale: Locale }) {
  const { brand, contact, hours, seo, menu } = config;
  const a = contact.address;
  const data = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: `${brand.name}${brand.descriptor ? ` ${brand.descriptor}` : ""}`,
    description: tx(seo.description, locale),
    url: absoluteUrl(localePath(locale, "/")),
    image: absoluteUrl("/og.png"),
    telephone: contact.phone.e164,
    email: contact.email,
    priceRange: seo.priceRange,
    servesCuisine: seo.cuisine,
    acceptsReservations: true,
    address: { "@type": "PostalAddress", streetAddress: a.street, addressLocality: a.city, addressRegion: a.region, postalCode: a.postalCode, addressCountry: a.country },
    openingHoursSpecification: WEEKDAYS.flatMap((d) =>
      hours.weekly[d].map((w) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: `https://schema.org/${DAY_NAMES[d]}`, opens: w.open, closes: w.close })),
    ),
    sameAs: [contact.instagram?.url, ...(contact.socials?.map((s) => s.url) ?? [])].filter(Boolean),
    hasMenu: {
      "@type": "Menu",
      url: absoluteUrl(localePath(locale, "/menu/")),
      hasMenuSection: menu.categories.map((c) => ({
        "@type": "MenuSection",
        name: tx(c.label, locale),
        hasMenuItem: menu.items
          .filter((i) => i.category === c.id)
          .map((i) => ({
            "@type": "MenuItem",
            name: tx(i.name, locale),
            description: tx(i.description, locale),
            ...(i.price != null ? { offers: { "@type": "Offer", price: i.price, priceCurrency: config.currency.code } } : {}),
          })),
      })),
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
