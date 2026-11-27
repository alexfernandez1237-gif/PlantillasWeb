import { Art, ArtOrbs, ArtType, ArtUI } from "../art";
import { DButton, DContainer, DEyebrow, DFooter, DMarquee, DNav, DNumbered, DQuote, DSection, DSectionHead, DTitle, type DemoTheme } from "../kit";
import { DemoForm } from "../interactive";

export const theme: DemoTheme = {
  bg: "#ECEAE4",
  fg: "#111113",
  muted: "#5f5e66",
  surface: "#E2DFD7",
  line: "rgba(17,17,19,0.12)",
  accent: "#2F44FF",
  accentFg: "#F4F3EF",
  display: "'Bricolage Grotesque', sans-serif",
  body: "var(--font-geist-sans), sans-serif",
  radius: "14px",
  displayWeight: 600,
  displayTracking: "-0.05em",
  displayLineHeight: "0.9",
};

const Brand = () => (
  <span className="d-display flex items-center gap-2 text-2xl">
    <span className="size-3 rounded-full bg-d-accent" /> Norte
  </span>
);

const cases = [
  { title: "Halden", meta: "Identity · Web", result: "+38% qualified leads", art: <ArtType text="Hd" bg="#1A1B4B" fg="#F0EDE6" accent="#2F44FF" /> },
  { title: "Kiro Labs", meta: "Product site", result: "2.4× demo requests", art: <ArtUI bg="#D9D5CB" panel="#F7F5F0" fg="#111113" accent="#2F44FF" variant={0} /> },
  { title: "Ossa Coffee", meta: "Brand system", result: "12 stores rebranded", art: <ArtOrbs bg="#2B1D14" colors={["#E07A3F", "#F2C48D", "#8A4B2A"]} seed={4} /> },
  { title: "Verve Health", meta: "Web platform", result: "−41% bounce rate", art: <ArtUI bg="#1F2B3A" panel="#F2F1EC" fg="#1F2B3A" accent="#5DD3B6" variant={2} /> },
];

export function Page() {
  return (
    <>
      <DNav
        brand={<Brand />}
        links={[
          { label: "Work", href: "#work" },
          { label: "Services", href: "#services" },
          { label: "Packages", href: "#packages" },
          { label: "Studio", href: "#process" },
        ]}
        cta={{ label: "Start a project", href: "#brief" }}
      />
      <DSection className="pt-12 pb-14 md:pt-16 md:pb-20">
        <DContainer>
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-emerald-500" /> Taking projects for Q1 2027
            </span>
            <span className="opacity-60">Brand · Web · Motion — Buenos Aires / Lisbon</span>
          </div>
          <DTitle as="h1" size="hero" className="mt-10 max-w-[13ch] md:mt-14">
            We build brands that <span className="text-d-accent">move</span> markets.
          </DTitle>
          <div className="mt-12 grid gap-10 md:mt-16 md:grid-cols-12 md:items-end">
            <p className="max-w-sm text-[17px] leading-relaxed opacity-75 md:col-span-4">
              Norte is an independent studio for ambitious companies. Strategy, identity and websites — shipped as one
              system, measured by what they bring in.
            </p>
            <div className="flex flex-wrap gap-3 md:col-span-4 lg:flex-nowrap">
              <DButton href="#brief" variant="accent">Start a project</DButton>
              <DButton href="#work" variant="outline">See the work</DButton>
            </div>
            <div className="grid grid-cols-3 gap-2 md:col-span-4">
              {cases.slice(0, 3).map((c) => (
                <div key={c.title} className="aspect-[4/5] overflow-hidden rounded-d">{c.art}</div>
              ))}
            </div>
          </div>
        </DContainer>
      </DSection>
      <DMarquee items={["Halden", "Kiro Labs", "Ossa Coffee", "Verve Health", "Altamira", "Nomad Supply", "Lumen", "Fieldnote"]} />
      <DSection id="work">
        <DContainer>
          <DSectionHead eyebrow="Selected work" title="Outcomes first. Then the craft." text="Every case starts with the number that mattered to the client — then shows how we got there." />
          <div className="grid gap-x-6 gap-y-14 md:grid-cols-2">
            {cases.map((c, i) => (
              <a key={c.title} href="#work" className={`group block ${i % 2 === 1 ? "md:mt-24" : ""}`}>
                <div className="aspect-[4/3] overflow-hidden rounded-d">
                  <div className="h-full transition-transform duration-700 group-hover:scale-[1.03]">{c.art}</div>
                </div>
                <div className="mt-5 flex items-baseline justify-between gap-4">
                  <h3 className="d-display text-3xl">{c.title}</h3>
                  <span className="text-sm opacity-60">{c.meta}</span>
                </div>
                <p className="mt-2 text-d-accent">{c.result}</p>
              </a>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="services" tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Services" title="One studio, one system." />
          <DNumbered
            items={[
              { title: "Brand strategy", text: "Positioning, naming and messaging — the decisions everything else depends on.", meta: "2–4 weeks" },
              { title: "Identity systems", text: "Logos, type, color and motion, documented as a system your team can use.", meta: "4–8 weeks" },
              { title: "Websites", text: "Design and build in Framer, with a CMS your marketing team owns.", meta: "4–10 weeks" },
              { title: "Content & motion", text: "Launch films, social systems and product visuals.", meta: "Ongoing" },
            ]}
          />
        </DContainer>
      </DSection>
      <DSection id="packages">
        <DContainer>
          <DSectionHead eyebrow="Packages" title="Clear scope. Honest prices." text="Fixed-scope packages for the most common projects. Anything else starts with a brief." />
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { name: "Sprint", price: "$8k", time: "3 weeks", items: ["Positioning workshop", "Messaging framework", "Visual direction"] },
              { name: "Launch", price: "$18k", time: "8 weeks", items: ["Identity system", "Framer website (8 pages)", "Launch assets"], hl: true },
              { name: "Partner", price: "from $6k/mo", time: "Monthly", items: ["Dedicated design team", "Web & content roadmap", "Weekly reviews"] },
            ].map((p) => (
              <article key={p.name} className={`flex flex-col rounded-d p-7 ${p.hl ? "bg-d-fg text-d-bg" : "border border-d-line"}`}>
                <div className="flex items-center justify-between">
                  <h3 className="d-display text-3xl">{p.name}</h3>
                  <span className="text-sm opacity-60">{p.time}</span>
                </div>
                <p className="d-display mt-10 text-5xl">{p.price}</p>
                <ul className="mt-8 flex-1 space-y-3 text-sm">
                  {p.items.map((it) => (
                    <li key={it} className="flex gap-3 border-t border-current/15 pt-3">
                      <span aria-hidden>+</span>
                      {it}
                    </li>
                  ))}
                </ul>
                <a href="#brief" className={`mt-8 flex h-12 items-center justify-center rounded-d ${p.hl ? "bg-d-accent text-d-accent-fg" : "bg-d-fg text-d-bg"}`}>
                  Choose {p.name}
                </a>
              </article>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="process" tone="inverse">
        <DContainer>
          <DEyebrow>How we work</DEyebrow>
          <div className="mt-10 grid gap-10 md:grid-cols-4">
            {["Brief & audit", "Strategy", "Design system", "Build & launch"].map((s, i) => (
              <div key={s} className="border-t border-current/20 pt-6">
                <span className="text-sm opacity-60">0{i + 1}</span>
                <h3 className="d-display mt-4 text-3xl">{s}</h3>
              </div>
            ))}
          </div>
          <div className="mt-24">
            <DQuote quote="They didn't just redesign our site — they rewrote how we sell. The new packages page closes deals on its own." name="Sample client" role="CEO, fictional company" />
          </div>
        </DContainer>
      </DSection>
      <DSection id="brief">
        <DContainer className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <DTitle size="xl">Tell us about the project.</DTitle>
            <p className="mt-6 max-w-sm opacity-75">Four questions, two minutes. We reply within one business day with next steps — or a referral if we're not the right fit.</p>
            <div className="mt-10 aspect-video overflow-hidden rounded-d">
              <Art kind="orbs" bg="#1A1B4B" colors={["#2F44FF", "#9AA6FF", "#F0EDE6"]} seed={9} />
            </div>
          </div>
          <div className="md:col-span-7">
            <DemoForm
              submitLabel="Send brief"
              fields={[
                { name: "name", label: "Name", type: "text", required: true },
                { name: "email", label: "Work email", type: "email", required: true },
                { name: "type", label: "Project type", type: "chips", options: ["Brand", "Website", "Brand + Website", "Ongoing"] },
                { name: "budget", label: "Budget", type: "chips", options: ["< $10k", "$10–25k", "$25–50k", "$50k+"] },
                { name: "timeline", label: "Timeline", type: "select", options: ["ASAP", "1–3 months", "3–6 months", "Exploring"], placeholder: "When do you want to launch?" },
                { name: "company", label: "Company", type: "text" },
                { name: "details", label: "What should we know?", type: "textarea" },
              ]}
            />
          </div>
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="Independent brand & web studio. Strategy, identity and websites as one system."
        columns={[
          { title: "Studio", items: ["Work", "Services", "Packages", "Careers"] },
          { title: "Contact", items: ["hello@norte.example", "+54 11 0000 0000"] },
          { title: "Social", items: ["Instagram", "LinkedIn", "Dribbble"] },
        ]}
        note="© 2026 Norte Studio"
        big="Norte"
      />
    </>
  );
}
