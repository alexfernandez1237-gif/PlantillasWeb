import type { Metadata } from "next";
import Link from "next/link";
import { Accordion } from "@/components/ui/accordion";
import { Eyebrow } from "@/components/ui/tag";
import { faqs, type Faq } from "@/data/faqs";
import { JsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description: "Buying, licensing, delivery, platforms, updates and refunds — answers to the most common questions about Plinto templates.",
  alternates: { canonical: "/faq" },
};

const groups: Faq["group"][] = ["Buying", "Licensing", "Using the templates", "Support & refunds"];

export default function FaqPage() {
  return (
    <div className="container-x pt-14 md:pt-20">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
      <Eyebrow dot>FAQ</Eyebrow>
      <h1 className="mt-5 max-w-[16ch] text-headline font-semibold">
        Frequently asked <span className="serif-accent">questions.</span>
      </h1>
      <div className="mt-16 space-y-20">
        {groups.map((g) => (
          <section key={g} className="grid gap-8 lg:grid-cols-12">
            <h2 className="text-title font-semibold lg:col-span-4">{g}</h2>
            <Accordion items={faqs.filter((f) => f.group === g)} className="lg:col-span-8" />
          </section>
        ))}
      </div>
      <p className="mt-20 text-muted">
        Still have a question? <Link href="/contact" className="text-ink underline underline-offset-4">Contact us</Link>.
      </p>
    </div>
  );
}
