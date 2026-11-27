import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm } from "@/components/store/contact-form";
import { Eyebrow } from "@/components/ui/tag";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about a template, licensing or an order? Write to the Plinto team.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="container-x pt-14 md:pt-20">
      <div className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Eyebrow dot>Contact</Eyebrow>
          <h1 className="mt-5 text-headline font-semibold">
            Talk to a <span className="serif-accent">person.</span>
          </h1>
          <p className="mt-6 max-w-sm leading-relaxed text-muted">Pre-sale questions, licensing, support or partnerships. We reply {site.supportResponse}.</p>
          <dl className="mt-12 space-y-6 border-t border-line pt-8 text-[15px]">
            <div><dt className="eyebrow text-muted">Email</dt><dd className="mt-2"><a href={`mailto:${site.email}`} className="underline decoration-line-strong underline-offset-4 hover:decoration-ink">{site.email}</a></dd></div>
            <div><dt className="eyebrow text-muted">Based in</dt><dd className="mt-2">{site.location} — selling worldwide</dd></div>
            <div><dt className="eyebrow text-muted">Support hours</dt><dd className="mt-2">Monday to Friday, 10:00–18:00 (UTC−3)</dd></div>
          </dl>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <Suspense fallback={null}>
            <ContactForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
