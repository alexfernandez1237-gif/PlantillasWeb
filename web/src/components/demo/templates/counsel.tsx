import { ArtArch, ArtPortrait } from "../art";
import { DButton, DContainer, DEyebrow, DFooter, DNav, DSection, DSectionHead, DTitle, type DemoTheme } from "../kit";
import { DemoForm } from "../interactive";

export const theme: DemoTheme = {
  bg: "#F2EFE9",
  fg: "#1C2132",
  muted: "#5d6170",
  surface: "#E8E3D9",
  line: "rgba(28,33,50,0.14)",
  accent: "#8A6A3E",
  accentFg: "#F7F4EE",
  display: "'Newsreader', serif",
  body: "var(--font-geist-sans), sans-serif",
  radius: "2px",
  displayWeight: 400,
  displayTracking: "-0.025em",
  displayLineHeight: "1.02",
};

const Brand = () => (
  <span className="d-display text-2xl">
    Hale <span className="italic text-d-accent">&</span> Moreno
  </span>
);

const areas = [
  ["Corporate & M&A", "Transactions, governance and shareholder agreements for founders and family businesses."],
  ["Disputes", "Commercial litigation and arbitration, from first letter to final award."],
  ["Employment", "Contracts, restructurings and workplace investigations."],
  ["Real estate", "Acquisitions, development and leasing for investors and operators."],
  ["Tax", "Planning, structuring and controversy, local and cross-border."],
  ["Private clients", "Succession, trusts and wealth structuring for families."],
];

export function Page() {
  return (
    <>
      <div className="border-b border-d-line bg-d-fg py-2 text-center text-xs text-d-bg">Offices in Buenos Aires and Montevideo · +54 11 0000 0000</div>
      <DNav
        brand={<Brand />}
        links={[
          { label: "Practice areas", href: "#practice" },
          { label: "People", href: "#people" },
          { label: "Insights", href: "#insights" },
          { label: "Offices", href: "#offices" },
        ]}
        cta={{ label: "Request a consultation", href: "#consult" }}
      />
      <DSection className="pt-12 md:pt-16">
        <DContainer className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <DEyebrow>Attorneys at law · Since 1998</DEyebrow>
            <DTitle as="h1" size="xl" className="mt-6">
              Counsel for decisions that <em className="text-d-accent">can't</em> be undone.
            </DTitle>
            <p className="mt-8 max-w-lg text-lg leading-relaxed opacity-75">
              A partner-led firm advising companies, investors and families on the matters that define them — with the discretion they require.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <DButton href="#consult" variant="solid">Request a consultation</DButton>
              <DButton href="#practice" variant="outline">Our practice areas</DButton>
            </div>
          </div>
          <div className="aspect-[4/5] overflow-hidden rounded-d lg:col-span-5">
            <ArtArch bg="#C9BEA9" wall="#E6DFD2" shade="#1C2132" accent="#8A6A3E" count={3} />
          </div>
        </DContainer>
      </DSection>
      <DSection id="practice" tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Practice areas" title="Depth where it matters." />
          <div className="grid gap-px overflow-hidden border border-d-line bg-d-line md:grid-cols-3">
            {areas.map(([t, x], i) => (
              <a key={t} href="#practice" className="group bg-d-bg p-8 transition-colors hover:bg-d-surface">
                <span className="text-sm text-d-accent">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="d-display mt-6 text-3xl">{t}</h3>
                <p className="mt-3 text-[15px] leading-relaxed opacity-70">{x}</p>
                <span className="mt-6 inline-block text-sm opacity-60 transition-transform group-hover:translate-x-1">Learn more →</span>
              </a>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="people">
        <DContainer>
          <DSectionHead eyebrow="People" title="Partners who pick up the phone." />
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {[["Elena Hale", "Managing partner · Corporate", 4], ["Martín Moreno", "Partner · Disputes", 9], ["Sofía Arce", "Partner · Tax", 1], ["Diego Ruiz", "Counsel · Real estate", 14]].map(([n, r, s], i) => (
              <article key={String(n)}>
                <div className="aspect-[4/5] overflow-hidden rounded-d">
                  <ArtPortrait bg={["#D9D2C4", "#CFD3DA", "#D6CFC6", "#D2D6CF"][i]!} skin={["#E0B496", "#C38B67", "#E7C2A3", "#B57F5E"][i]!} hair={["#3B2B22", "#141414", "#6A4630", "#1E1A17"][i]!} cloth="#1C2132" seed={Number(s)} />
                </div>
                <h3 className="d-display mt-4 text-2xl">{n}</h3>
                <p className="text-sm opacity-65">{r}</p>
              </article>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="insights" tone="inverse">
        <DContainer>
          <DSectionHead eyebrow="Insights" title="What changed, and what it means for you." />
          <ul className="border-t border-current/15">
            {[["Shareholder agreements after the 2026 reform", "Corporate", "Nov 2026"], ["Arbitration clauses that actually work", "Disputes", "Sep 2026"], ["Cross-border structuring for family businesses", "Private clients", "Jun 2026"]].map(([t, c, d]) => (
              <li key={t} className="grid gap-2 border-b border-current/15 py-7 md:grid-cols-12 md:items-baseline">
                <span className="text-sm opacity-60 md:col-span-2">{c}</span>
                <span className="d-display text-2xl md:col-span-8 md:text-3xl">{t}</span>
                <span className="text-sm opacity-60 md:col-span-2 md:text-right">{d}</span>
              </li>
            ))}
          </ul>
        </DContainer>
      </DSection>
      <DSection id="consult">
        <DContainer className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <DTitle size="lg">Request a confidential consultation.</DTitle>
            <p className="mt-6 max-w-sm leading-relaxed opacity-75">Share as much as you are comfortable with. We run a conflict check before any substantive conversation.</p>
          </div>
          <div className="md:col-span-7">
            <DemoForm
              submitLabel="Send request"
              fields={[
                { name: "name", label: "Full name", type: "text", required: true },
                { name: "email", label: "Email", type: "email", required: true },
                { name: "company", label: "Company (if applicable)", type: "text" },
                { name: "matter", label: "Matter type", type: "select", options: areas.map((a) => a[0]!), placeholder: "Select a practice area" },
                { name: "parties", label: "Other parties involved (for conflict check)", type: "text", span: 2 },
                { name: "summary", label: "Brief summary", type: "textarea" },
              ]}
            />
          </div>
        </DContainer>
      </DSection>
      <DSection id="offices" tone="surface">
        <DContainer className="grid gap-6 md:grid-cols-2">
          {[["Buenos Aires", "Av. Ficticia 1000, piso 12", "Mon–Fri 9–19h"], ["Montevideo", "Rambla Ficticia 2500", "Mon–Fri 9–18h"]].map(([c, a, h]) => (
            <div key={c} className="border-t border-d-line pt-6">
              <h3 className="d-display text-4xl">{c}</h3>
              <p className="mt-4 opacity-75">{a}</p>
              <p className="opacity-60">{h}</p>
            </div>
          ))}
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="A partner-led law firm for companies, investors and families."
        columns={[
          { title: "Firm", items: ["Practice areas", "People", "Careers"] },
          { title: "Contact", items: ["contact@halemoreno.example", "+54 11 0000 0000"] },
        ]}
        note="© 2026 Hale & Moreno — Attorney advertising"
      />
    </>
  );
}
