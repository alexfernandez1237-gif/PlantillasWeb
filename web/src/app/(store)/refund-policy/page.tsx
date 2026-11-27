import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/store/legal";
import { site } from "@/data/site";

export const metadata: Metadata = { title: "Refund policy", description: "When Plinto refunds digital template purchases.", alternates: { canonical: "/refund-policy" } };

export default function RefundPage() {
  return (
    <LegalPage title="Refund policy" intro="Templates are digital products delivered instantly. Once you have access to a template it cannot be “returned”, so purchases are final — with the exceptions below.">
      <LegalSection title="1. When we refund">
        <ul>
          <li><strong>Technical defect</strong>: the template does not work as described and we cannot fix it within 7 business days of your report.</li>
          <li><strong>Duplicate purchase</strong>: you bought the same template and license twice by mistake.</li>
          <li><strong>Unauthorized charge</strong>: the purchase was made without your permission.</li>
        </ul>
      </LegalSection>
      <LegalSection title="2. Before you buy">
        <p>
          Every template has a full live demo, a list of pages and features, and its requirements (platform and plan). Please review them —
          and ask us anything — before purchasing. We are happy to answer pre-sale questions.
        </p>
      </LegalSection>
      <LegalSection title="3. Right of withdrawal (EU/UK consumers)">
        <p>
          At checkout you request immediate access to the digital content and acknowledge that you lose your right of withdrawal once delivery
          has started, as permitted by consumer law for digital content not supplied on a tangible medium. This does not affect your statutory
          rights if the product is defective.
        </p>
      </LegalSection>
      <LegalSection title="4. License upgrades">
        <p>Bought Standard and need Studio? Instead of a refund, upgrade by paying the difference.</p>
      </LegalSection>
      <LegalSection title="5. How to request a refund">
        <p>
          Use the <a href="/contact" className="underline underline-offset-4">contact form</a> (topic “Refund request”) or write to {site.email} with
          your order number and a description of the issue within 14 days of purchase. Approved refunds are processed by our merchant of
          record, {site.merchantOfRecord}, to the original payment method. When a refund is issued, the license is revoked.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
