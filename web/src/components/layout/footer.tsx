import Link from "next/link";
import { categories } from "@/data/categories";
import { site } from "@/data/site";
import { LogoMark } from "./logo";

const columns = [
  {
    title: "Templates",
    links: [
      { label: "All templates", href: "/templates" },
      { label: "New releases", href: "/templates?sort=newest" },
      { label: "Free templates", href: "/templates?q=free" },
      { label: "Framer", href: "/templates?platform=framer" },
      { label: "Shopify", href: "/templates?platform=shopify" },
    ],
  },
  { title: "Categories", links: categories.map((c) => ({ label: c.name, href: `/categories/${c.id}` })) },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "License", href: "/license" },
      { label: "Refund policy", href: "/refund-policy" },
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms & conditions", href: "/terms" },
    ],
  },
];

export function Footer() {
  const social = Object.entries(site.social).filter(([, url]) => url);
  return (
    <footer className="mt-24 bg-ink text-paper">
      <div className="container-x pt-20 pb-10">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="max-w-sm text-[clamp(1.75rem,1.2rem+1.6vw,2.5rem)] font-medium leading-[1.05] tracking-[-0.035em]">
              Launch-ready websites, <span className="serif-accent text-vermilion">by industry.</span>
            </p>
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-paper/60">
              Made in {site.location.split(",")[0]}. Sold worldwide. Questions? <a className="underline decoration-paper/30 underline-offset-4 hover:decoration-paper" href={`mailto:${site.email}`}>{site.email}</a>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-8">
            {columns.map((col) => (
              <div key={col.title}>
                <p className="eyebrow text-paper/50">{col.title}</p>
                <ul className="mt-5 space-y-3 text-[14px]">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-paper/80 transition-colors hover:text-paper">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-20 flex items-end justify-between gap-6 overflow-hidden">
          <p className="select-none text-[clamp(5rem,2rem+15vw,17rem)] font-semibold leading-[0.78] tracking-[-0.07em] text-paper" aria-hidden>
            {site.name}
          </p>
          <LogoMark className="mb-[1.2vw] hidden size-[clamp(3rem,1rem+5vw,6.5rem)] text-paper sm:block" />
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t border-paper/15 pt-6 text-[12.5px] text-paper/55 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <p>Orders are processed by {site.merchantOfRecord}, our merchant of record, which handles payments and sales tax.</p>
          {social.length > 0 && (
            <ul className="flex gap-4">
              {social.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="capitalize hover:text-paper">
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
