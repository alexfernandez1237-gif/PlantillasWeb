import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/store/legal";
import { site } from "@/data/site";

export const metadata: Metadata = { title: "License", description: "Plain-language license terms for Plinto templates: Standard, Studio and Shopify single-store licenses.", alternates: { canonical: "/license" } };

export default function LicensePage() {
  return (
    <LegalPage title="License" intro={`When you buy a template from ${site.name}, you buy a license to use it — not the template itself. This page explains, in plain language, what each license allows.`}>
      <LegalSection title="1. Definitions">
        <ul>
          <li><strong>Template</strong>: the design, layout, code, components, copy and documentation we sell, delivered as a Framer remix link or a Shopify theme file.</li>
          <li><strong>End product</strong>: a single website built with the Template, with your own or your client’s content.</li>
          <li><strong>Licensee</strong>: the person or company that bought the license.</li>
        </ul>
      </LegalSection>
      <LegalSection title="2. Standard license">
        <ul>
          <li>Use the Template to create <strong>one</strong> end product, for yourself or for one client.</li>
          <li>Commercial use is allowed, and you can modify the Template as much as you like.</li>
          <li>If you build the end product for a client, you may transfer the finished website to them. The client does not receive a license to reuse the Template elsewhere.</li>
        </ul>
      </LegalSection>
      <LegalSection title="3. Studio license">
        <ul>
          <li>Use the Template to create <strong>unlimited</strong> end products for your clients.</li>
          <li>Valid for one studio or company with up to five people working with the Template.</li>
          <li>Includes the client handoff kit for every project.</li>
        </ul>
      </LegalSection>
      <LegalSection title="4. Shopify single-store license">
        <ul>
          <li>Install the theme on one Shopify store. A second store requires a second license.</li>
          <li>Includes 12 months of theme updates and support from the date of purchase.</li>
        </ul>
      </LegalSection>
      <LegalSection title="5. What no license allows">
        <ul>
          <li>Reselling, sublicensing, sharing or redistributing the Template — original or modified — as a template, theme, kit or starter.</li>
          <li>Sharing your remix link, theme file or download links with anyone outside the license.</li>
          <li>Publishing the Template, or a derivative of it, on any marketplace (including Framer, Webflow, ThemeForest or similar).</li>
          <li>Claiming authorship of the Template’s design.</li>
        </ul>
      </LegalSection>
      <LegalSection title="6. Third-party assets">
        <p>
          Fonts are served by the platform (Framer’s or Shopify’s font libraries) under their own open licenses. Icons come from open-source
          sets (MIT, ISC or Apache 2.0). Demo images and illustrations are placeholders: replace them with content you have the rights to.
          Integrations (booking, email, analytics) are third-party services with their own terms and plans.
        </p>
      </LegalSection>
      <LegalSection title="7. Ownership">
        <p>{site.name} keeps all intellectual property rights in the Template. Your content — text, images, data — remains yours.</p>
      </LegalSection>
      <LegalSection title="8. Updates and upgrades">
        <p>Framer templates receive free updates for the life of the product. You can upgrade from Standard to Studio at any time by paying the difference.</p>
      </LegalSection>
      <LegalSection title="9. Termination">
        <p>The license ends automatically if you breach these terms. End products already published under a valid license before the breach may remain online.</p>
      </LegalSection>
      <LegalSection title="10. Questions">
        <p>Not sure which license you need? Write to <a className="underline underline-offset-4" href={`mailto:${site.email}`}>{site.email}</a> before buying.</p>
      </LegalSection>
    </LegalPage>
  );
}
