import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/store/legal";
import { site } from "@/data/site";

export const metadata: Metadata = { title: "Terms and conditions", description: "Terms for using the Plinto store and buying templates.", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return (
    <LegalPage title="Terms & conditions" intro={`These terms govern your use of the ${site.name} website and your purchase of templates. By buying a template you also accept the License and the Refund policy.`}>
      <LegalSection title="1. Who sells to you">
        <p>
          Templates are designed and licensed by {site.legalName}. Orders are processed by {site.merchantOfRecord}, which acts as merchant of record:
          it is the seller of record for your payment, handles sales tax or VAT and issues your receipt, under its own buyer terms.
        </p>
      </LegalSection>
      <LegalSection title="2. Products">
        <p>
          We sell licenses to digital website templates. Each product page describes the platform, pages, features and requirements. Live demos
          use fictional sample content and placeholder imagery, which you must replace with your own.
        </p>
      </LegalSection>
      <LegalSection title="3. Prices and taxes">
        <p>Prices are shown in US dollars. Applicable taxes are calculated at checkout based on your location and displayed before you pay. Platform plans (Framer, Shopify) and third-party services are not included.</p>
      </LegalSection>
      <LegalSection title="4. Delivery">
        <p>After successful payment, access is delivered automatically by email and on the order confirmation page. If you don’t receive it within an hour, contact us.</p>
      </LegalSection>
      <LegalSection title="5. License and refunds">
        <p>Your use of a template is governed by the <Link href="/license" className="underline underline-offset-4">License</Link>. Refunds follow the <Link href="/refund-policy" className="underline underline-offset-4">Refund policy</Link>.</p>
      </LegalSection>
      <LegalSection title="6. Acceptable use">
        <p>Don’t misuse the site: no attempts to access other customers’ data, bypass payment, scrape or redistribute templates, or interfere with the service.</p>
      </LegalSection>
      <LegalSection title="7. Warranty and liability">
        <p>
          Templates are provided as described on their product pages. To the extent permitted by law, we are not liable for indirect or consequential
          damages, and our total liability for a purchase is limited to the amount you paid for it. Nothing in these terms limits rights you have
          under mandatory consumer protection law.
        </p>
      </LegalSection>
      <LegalSection title="8. Changes">
        <p>We may update these terms; the version in force at the time of your purchase applies to that purchase.</p>
      </LegalSection>
      <LegalSection title="9. Governing law and contact">
        <p>These terms are governed by the laws of the Argentine Republic, without prejudice to mandatory consumer law of your country of residence. Contact: {site.email}.</p>
      </LegalSection>
    </LegalPage>
  );
}
