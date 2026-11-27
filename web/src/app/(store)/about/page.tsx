import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { IconArrowRight } from "@/components/ui/icons";
import { Eyebrow } from "@/components/ui/tag";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "About",
  description: "Plinto is an independent template studio that designs launch-ready websites for specific industries and maintains them like products.",
  alternates: { canonical: "/about" },
};

const principles = [
  { t: "Fewer, better templates", x: "We would rather maintain a small catalog of excellent templates than publish hundreds of average ones. Every release goes through the same quality checklist." },
  { t: "Designed from the business out", x: "We start from how a restaurant takes reservations or how an agency qualifies a lead — then design. Functionality is part of the product." },
  { t: "Honest by default", x: "Clear licenses, visible changelogs, real requirements and the total cost of running the site, before you buy." },
  { t: "Built for handoff", x: "Most of our buyers build for clients. Variables, guides and a client handoff kit make the last mile as easy as the first." },
];

export default function AboutPage() {
  return (
    <>
      <section className="container-x pt-14 md:pt-20">
        <Eyebrow dot>About {site.name}</Eyebrow>
        <h1 className="mt-6 max-w-[16ch] text-display font-semibold">
          The base your <span className="serif-accent">business stands on.</span>
        </h1>
        <div className="mt-14 grid gap-10 md:grid-cols-12">
          <p className="text-[19px] leading-relaxed md:col-span-6">
            A <em>plinto</em> is the pedestal that raises a sculpture — the base that makes the work look like it belongs. That is what we
            want our templates to be for the businesses that use them.
          </p>
          <p className="leading-relaxed text-muted md:col-span-5 md:col-start-8">
            {site.name} is an independent template studio based in {site.location}, selling worldwide. We design launch-ready websites for
            specific industries — restaurants, agencies, firms, photographers, brands — and maintain them like products, with updates,
            support and documentation.
          </p>
        </div>
      </section>

      <section className="container-x mt-24 md:mt-36">
        <div className="grid gap-px overflow-hidden rounded-[22px] bg-line ring-1 ring-line md:grid-cols-2">
          {principles.map((p, i) => (
            <div key={p.t} className="bg-paper p-8 md:p-12">
              <span className="font-mono text-[12px] text-muted">0{i + 1}</span>
              <h2 className="mt-10 text-title font-semibold">{p.t}</h2>
              <p className="mt-4 max-w-md leading-relaxed text-muted">{p.x}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x mt-24 grid gap-10 md:mt-36 md:grid-cols-12">
        <div className="md:col-span-5">
          <Eyebrow dot>How we sell</Eyebrow>
          <h2 className="mt-5 text-headline font-semibold">Digital products, <span className="serif-accent">delivered instantly.</span></h2>
        </div>
        <div className="space-y-5 leading-relaxed text-muted md:col-span-6 md:col-start-7">
          <p>
            Orders are processed by {site.merchantOfRecord}, our merchant of record. It handles payments in your currency, calculates sales tax or
            VAT for your country and issues your receipt — so you get a compliant invoice wherever you are.
          </p>
          <p>
            Delivery is automatic: Framer templates arrive as a remix link that duplicates the project into your account; Shopify themes arrive
            as a theme file. Every template includes a guide, video walkthroughs and free updates.
          </p>
          <ButtonLink href="/templates" className="mt-4">
            Browse the catalog <IconArrowRight size={16} />
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
