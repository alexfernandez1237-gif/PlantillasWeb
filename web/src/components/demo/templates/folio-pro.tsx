import { ArtPortrait } from "../art";
import { DContainer, DEyebrow, DFooter, DNav, DSection, DSectionHead, DTitle, type DemoTheme } from "../kit";
import { FilterGallery } from "../interactive";

export const theme: DemoTheme = {
  bg: "#F3F2EE",
  fg: "#141414",
  muted: "#666662",
  surface: "#E8E6E0",
  line: "rgba(20,20,20,0.12)",
  accent: "#4F46E5",
  accentFg: "#FFFFFF",
  display: "var(--font-instrument-serif), serif",
  body: "var(--font-geist-sans), sans-serif",
  radius: "6px",
  displayWeight: 400,
  displayTracking: "-0.025em",
  displayLineHeight: "1",
};

const Brand = () => <span className="text-[15px] font-medium tracking-tight">Mara Lind</span>;

export function Page() {
  return (
    <>
      <DNav
        brand={<Brand />}
        badge={
          <span className="hidden items-center gap-2 rounded-full border border-d-line px-3 py-1 text-xs sm:inline-flex">
            <span className="size-1.5 rounded-full bg-emerald-500" /> Available from Jan 2027
          </span>
        }
        links={[
          { label: "Work", href: "#work" },
          { label: "About", href: "#about" },
          { label: "Services", href: "#services" },
          { label: "Notes", href: "#notes" },
        ]}
        cta={{ label: "Get in touch", href: "#contact" }}
      />
      <DSection className="pt-16 pb-10 md:pt-28 md:pb-16">
        <DContainer>
          <DTitle as="h1" size="xl" className="max-w-[18ch]">
            Mara Lind designs <em className="text-d-accent">calm</em> software for complicated work.
          </DTitle>
          <div className="mt-14 grid gap-8 border-t border-d-line pt-8 text-sm sm:grid-cols-3">
            <div><p className="opacity-55">Currently</p><p className="mt-1">Design lead at Fieldnote</p></div>
            <div><p className="opacity-55">Previously</p><p className="mt-1">Kiro Labs, Atlas Health, freelance</p></div>
            <div><p className="opacity-55">Focus</p><p className="mt-1">B2B products, design systems, onboarding</p></div>
          </div>
        </DContainer>
      </DSection>
      <DSection id="work" className="pt-6">
        <DContainer>
          <FilterGallery
            tags={["Product", "Brand", "Web"]}
            items={[
              { title: "Fieldnote", meta: "Product · 2026", tag: "Product", art: { kind: "ui", bg: "#DAD7CF", panel: "#FBFAF7", fg: "#141414", accent: "#4F46E5", variant: 2 } },
              { title: "Atlas Health", meta: "Product · 2025", tag: "Product", art: { kind: "ui", bg: "#1E2430", panel: "#F4F3EF", fg: "#1E2430", accent: "#5DD3B6", variant: 0 } },
              { title: "Ossa Coffee", meta: "Brand · 2024", tag: "Brand", art: { kind: "type", text: "Os", bg: "#C6643A", fg: "#F4EBDD" } },
              { title: "Kiro Labs", meta: "Web · 2024", tag: "Web", art: { kind: "ui", bg: "#E9E1F7", panel: "#FFFFFF", fg: "#231942", accent: "#7B5CFA", variant: 1 } },
              { title: "Northwind Rail", meta: "Brand · 2023", tag: "Brand", art: { kind: "orbs", bg: "#10151F", colors: ["#3B6EF5", "#9BB4FF", "#F2F0EA"], seed: 6 } },
              { title: "Tessel", meta: "Web · 2023", tag: "Web", art: { kind: "ui", bg: "#CFE3D8", panel: "#FAFAF7", fg: "#14261C", accent: "#2E8B57", variant: 0 } },
            ]}
          />
        </DContainer>
      </DSection>
      <DSection tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Case study — Fieldnote" title="Cutting onboarding from 9 steps to 3." />
          <div className="grid gap-8 md:grid-cols-4">
            {[
              ["Context", "Fieldnote helps inspection teams capture reports on site. New teams were dropping before their first report."],
              ["Problem", "Onboarding asked for everything up front: roles, templates, integrations — before showing any value."],
              ["Approach", "We moved setup to the moment it was needed, and made the first report the onboarding itself."],
              ["Outcome", "Activation within the first week went from 31% to 58% over two quarters."],
            ].map(([t, x]) => (
              <div key={t} className="border-t border-d-line pt-5">
                <p className="text-sm opacity-55">{t}</p>
                <p className="mt-3 leading-relaxed">{x}</p>
              </div>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="about">
        <DContainer className="grid gap-12 md:grid-cols-12">
          <div className="aspect-[4/5] overflow-hidden rounded-d md:col-span-4">
            <ArtPortrait bg="#D6D3CB" skin="#E2B999" hair="#2A1D16" cloth="#141414" accent="#BFC4E8" seed={3} />
          </div>
          <div className="md:col-span-7 md:col-start-6">
            <DEyebrow>About</DEyebrow>
            <DTitle size="lg" className="mt-5">Twelve years making hard tools feel obvious.</DTitle>
            <p className="mt-6 max-w-xl leading-relaxed opacity-80">I work with product teams on the parts of software people avoid: setup, permissions, reporting. I like research that ends in a decision, and design systems that outlive me.</p>
            <ul id="services" className="mt-12 grid gap-px overflow-hidden rounded-d border border-d-line bg-d-line sm:grid-cols-3">
              {["Product design", "Design systems", "UX audits"].map((s) => (
                <li key={s} className="bg-d-bg p-5">
                  <p className="d-display text-2xl">{s}</p>
                </li>
              ))}
            </ul>
          </div>
        </DContainer>
      </DSection>
      <DSection id="notes" tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Notes" title="Writing, occasionally." />
          <ul className="border-t border-d-line">
            {[["Empty states are onboarding", "Oct 2026"], ["The case for boring dashboards", "Jul 2026"], ["Permissions UX, from first principles", "Mar 2026"]].map(([t, d]) => (
              <li key={t} className="flex items-baseline justify-between gap-6 border-b border-d-line py-6">
                <span className="d-display text-2xl md:text-3xl">{t}</span>
                <span className="shrink-0 text-sm opacity-55">{d}</span>
              </li>
            ))}
          </ul>
        </DContainer>
      </DSection>
      <DSection id="contact">
        <DContainer>
          <DEyebrow>Contact</DEyebrow>
          <a href="#contact" className="d-display mt-6 block text-[clamp(2.5rem,1rem+6vw,7rem)] leading-none underline decoration-d-line decoration-2 underline-offset-[0.12em] hover:decoration-current">
            hello@maralind.example
          </a>
          <p className="mt-6 opacity-70">Booking projects from January 2027 · Based in Lisbon, working everywhere.</p>
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="Product designer. Calm software for complicated work."
        columns={[
          { title: "Elsewhere", items: ["LinkedIn", "Read.cv", "Dribbble"] },
          { title: "Download", items: ["CV (PDF)"] },
        ]}
        note="© 2026 Mara Lind"
      />
    </>
  );
}
