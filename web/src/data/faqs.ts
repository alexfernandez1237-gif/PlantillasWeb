export interface Faq {
  q: string;
  a: string;
  group: "Buying" | "Licensing" | "Using the templates" | "Support & refunds";
}

export const faqs: Faq[] = [
  {
    group: "Buying",
    q: "How do I receive my template after paying?",
    a: "Delivery is automatic. Framer templates arrive as a remix link that duplicates the full project into your Framer account; Shopify themes arrive as a downloadable theme file. You receive them by email and on the order confirmation page.",
  },
  {
    group: "Buying",
    q: "Who processes the payment?",
    a: "Orders are processed by our merchant of record, Polar, which handles card payments, receipts and sales tax or VAT for your country. We never see or store your card details.",
  },
  {
    group: "Buying",
    q: "Are prices in USD? Do they include tax?",
    a: "Prices are listed in US dollars. Applicable sales tax or VAT is calculated at checkout based on your location and shown before you pay.",
  },
  {
    group: "Buying",
    q: "Can I buy several templates in one order?",
    a: "Yes. Add them to your cart, choose a license for each, and pay once.",
  },
  {
    group: "Licensing",
    q: "What is the difference between Standard and Studio?",
    a: "Standard covers one website — yours or a single client's. Studio covers unlimited client websites for one studio of up to five people. Neither allows reselling the template itself.",
  },
  {
    group: "Licensing",
    q: "Can I build a website for a client with a template?",
    a: "Yes. The Standard license covers one client website. If you build for several clients, the Studio license is designed for you — and you can upgrade later by paying the difference.",
  },
  {
    group: "Licensing",
    q: "Can I resell or redistribute a template?",
    a: "No. You can sell finished websites built with a template, but not the template itself — modified or not — and you cannot share the remix link or files.",
  },
  {
    group: "Using the templates",
    q: "Do I need to know how to code?",
    a: "No. Framer templates are edited visually and through the CMS. Every template comes with a customization guide and video walkthroughs.",
  },
  {
    group: "Using the templates",
    q: "Do I need a paid plan on Framer or Shopify?",
    a: "You can edit and preview for free on Framer. Publishing on a custom domain requires a Framer site plan, and Shopify themes require a Shopify store. Those plans are billed by the platforms, not by us.",
  },
  {
    group: "Using the templates",
    q: "Are the templates available in other languages?",
    a: "Every Framer template includes English and Spanish copy written natively. You can add more languages with Framer's localization features.",
  },
  {
    group: "Support & refunds",
    q: "Do I get updates?",
    a: "Yes. Framer templates receive free updates for the life of the product; Shopify themes include 12 months of updates. Every product page shows its changelog.",
  },
  {
    group: "Support & refunds",
    q: "What is your refund policy?",
    a: "Because templates are delivered instantly and cannot be returned, purchases are final once delivered — except for technical defects we cannot fix within 7 business days, duplicate purchases or unauthorized charges. See the full refund policy.",
  },
  {
    group: "Support & refunds",
    q: "How do I get help?",
    a: "Write to us through the contact page. We reply within 2 business days, and most questions are answered in each template's guide.",
  },
];

export const homeFaqs = faqs.filter((_, i) => [0, 1, 4, 7, 8, 11].includes(i));
