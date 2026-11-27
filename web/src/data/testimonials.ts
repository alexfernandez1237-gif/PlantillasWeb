/**
 * SAMPLE TESTIMONIALS — placeholder content.
 * These are not real customers. They are shown with a visible "Sample" label
 * and must be replaced with real, permissioned testimonials before launch.
 */
export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  product: string;
}

export const sampleTestimonials: Testimonial[] = [
  {
    quote:
      "The menu CMS is the part my clients actually care about. I handed over the site with the editing video and haven't had a “can you change the prices” email since.",
    name: "Sample name",
    role: "Independent web designer",
    product: "Sobremesa",
  },
  {
    quote:
      "Packages with real scope changed the kind of inquiries we get. The brief form filters out half the calls we used to take.",
    name: "Sample name",
    role: "Founder, two-person studio",
    product: "Norte",
  },
  {
    quote:
      "Rebranding took an evening, not a week. Variables for everything, and the Spanish copy was ready for our clients in Madrid.",
    name: "Sample name",
    role: "Freelance developer",
    product: "Fade",
  },
];
