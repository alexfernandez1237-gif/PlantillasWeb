import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/store/legal";
import { site } from "@/data/site";

export const metadata: Metadata = { title: "Privacy policy", description: "What data Plinto collects, why, and your rights.", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" intro={`${site.name} collects as little personal data as possible. This policy explains what we collect, why, who processes it and how to exercise your rights.`}>
      <LegalSection title="1. Who is responsible">
        <p>{site.legalName}. Contact: {site.email}.</p>
      </LegalSection>
      <LegalSection title="2. What we collect">
        <ul>
          <li><strong>Contact form</strong>: name, email, topic and message — to answer you.</li>
          <li><strong>Orders</strong>: name, email, country and order details, received from our merchant of record to deliver your templates and provide support. We never receive your full card details.</li>
          <li><strong>Cart</strong>: the templates in your cart are stored in your own browser (local storage), not on our servers.</li>
          <li><strong>Server logs</strong>: technical data such as IP address, kept briefly for security and abuse prevention.</li>
        </ul>
      </LegalSection>
      <LegalSection title="3. Legal bases">
        <p>Performing a contract (delivering what you bought and supporting it), legitimate interest (security, preventing abuse) and consent where required (for example, marketing emails, which we only send if you opt in).</p>
      </LegalSection>
      <LegalSection title="4. Processors">
        <ul>
          <li><strong>{site.merchantOfRecord}</strong> — payments, tax calculation and receipts, as merchant of record.</li>
          <li><strong>Email provider</strong> — sending delivery emails and replies.</li>
          <li><strong>Hosting provider</strong> — serving this website.</li>
        </ul>
        <p>These providers may process data outside your country, under appropriate safeguards.</p>
      </LegalSection>
      <LegalSection title="5. Cookies and tracking">
        <p>This site does not use advertising or tracking cookies. If we add analytics or advertising pixels in the future, we will update this policy and ask for consent where the law requires it.</p>
      </LegalSection>
      <LegalSection title="6. Retention">
        <p>Order records are kept for as long as accounting and tax rules require. Contact messages are deleted when no longer needed to support you.</p>
      </LegalSection>
      <LegalSection title="7. Your rights">
        <p>
          You can request access, correction, deletion, restriction or portability of your data, and object to processing, by writing to {site.email}.
          You can also complain to your data protection authority — in Argentina, the Agencia de Acceso a la Información Pública (Law 25,326); in the EU,
          your local supervisory authority.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
