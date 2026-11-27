import { ArtPortrait, ArtUI } from "../art";
import { DButton, DContainer, DEyebrow, DFaq, DFooter, DNav, DSection, DSectionHead, DTitle, type DemoTheme } from "../kit";
import { Countdown } from "../interactive";

export const theme: DemoTheme = {
  bg: "#F5F3FC",
  fg: "#1B1736",
  muted: "#5f5a7a",
  surface: "#ECE8FA",
  line: "rgba(27,23,54,0.12)",
  accent: "#5B3CF0",
  accentFg: "#FFFFFF",
  display: "'Space Grotesk', sans-serif",
  body: "var(--font-geist-sans), sans-serif",
  radius: "16px",
  displayWeight: 600,
  displayTracking: "-0.045em",
  displayLineHeight: "0.95",
};

const Brand = () => <span className="d-display text-xl">Pricing Sprint</span>;
const weeks = [
  { q: "Week 1 — Know your numbers", a: "Cost of doing business, utilization and the rate floor below which you lose money. Lessons: 4 · Live session: Tue 17h UTC." },
  { q: "Week 2 — From hours to outcomes", a: "Value conversations, scoping by results, and the three questions that reframe any project. Lessons: 5 · Live session + hot seats." },
  { q: "Week 3 — Packages & proposals", a: "Turn services into packages, write proposals that pre-sell, and anchor with options. Lessons: 4 · Proposal teardown." },
  { q: "Week 4 — Raising rates without losing clients", a: "Scripts for existing clients, timing, and handling objections. Lessons: 3 · Graduation session." },
];

export function Page() {
  return (
    <>
      <DNav
        brand={<Brand />}
        links={[
          { label: "Curriculum", href: "#curriculum" },
          { label: "Instructor", href: "#instructor" },
          { label: "Pricing", href: "#pricing" },
          { label: "FAQ", href: "#faq" },
        ]}
        cta={{ label: "Enroll", href: "#pricing" }}
      />
      <DSection className="pt-12 md:pt-20">
        <DContainer className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-d-accent/10 px-4 py-1.5 text-sm text-d-accent">
              Next cohort · February 2027 · 40 seats
            </span>
            <DTitle as="h1" size="xl" className="mt-8">
              Stop guessing your rates. Price like a studio.
            </DTitle>
            <p className="mt-7 max-w-lg text-lg leading-relaxed opacity-75">
              A four-week cohort for independent designers who want to charge for value, write proposals that sell and raise rates with confidence.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <DButton href="#pricing" variant="accent">Join the cohort</DButton>
              <DButton href="#curriculum" variant="outline">See the curriculum</DButton>
            </div>
            <p className="mt-8 text-sm opacity-60">Live sessions · Recordings · Templates · Lifetime community access</p>
          </div>
          <div className="relative lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden rounded-d">
              <ArtUI bg="#DCD5F7" panel="#FFFFFF" fg="#1B1736" accent="#5B3CF0" variant={1} />
            </div>
            <div className="absolute -bottom-5 right-6 rounded-d bg-d-fg px-5 py-4 text-d-bg shadow-xl">
              <p className="text-xs opacity-70">Week 2 · Lesson 3</p>
              <p className="font-medium">The value conversation</p>
            </div>
          </div>
        </DContainer>
      </DSection>
      <DSection tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Outcomes" title="What you will leave with." />
          <div className="grid gap-4 md:grid-cols-3">
            {[["A rate floor", "Know the number below which a project costs you money — and stop quoting under it."], ["Three packages", "Productized offers you can send tomorrow, with scope and price."], ["A proposal system", "A reusable proposal that pre-sells before the call."]].map(([t, x], i) => (
              <article key={t} className="rounded-d bg-d-bg p-7">
                <span className="d-display text-5xl text-d-accent">0{i + 1}</span>
                <h3 className="d-display mt-8 text-3xl">{t}</h3>
                <p className="mt-3 leading-relaxed opacity-75">{x}</p>
              </article>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="curriculum">
        <DContainer className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <DEyebrow>Curriculum</DEyebrow>
            <DTitle size="lg" className="mt-5">Four weeks, one decision per week.</DTitle>
          </div>
          <DFaq items={weeks} className="md:col-span-8" />
        </DContainer>
      </DSection>
      <DSection id="instructor" tone="inverse">
        <DContainer className="grid items-center gap-12 md:grid-cols-12">
          <div className="aspect-[4/5] overflow-hidden rounded-d md:col-span-4">
            <ArtPortrait bg="#2D2756" skin="#D9A988" hair="#20140E" cloth="#5B3CF0" seed={11} accent="#4A3FA0" />
          </div>
          <div className="md:col-span-7 md:col-start-6">
            <DEyebrow>Your instructor</DEyebrow>
            <DTitle size="lg" className="mt-5">Iris Calder</DTitle>
            <p className="mt-6 max-w-xl text-lg leading-relaxed opacity-80">Fifteen years running an independent brand studio. Taught pricing to designers across 30 countries. Believes most designers are one good conversation away from doubling their rates.</p>
          </div>
        </DContainer>
      </DSection>
      <DSection id="pricing">
        <DContainer>
          <DSectionHead eyebrow="Pricing" title="Choose how you learn." text="14-day guarantee: complete week one and if it's not for you, get a full refund." />
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { n: "Self-paced", p: 290, d: ["All recorded lessons", "Templates & worksheets", "Community access"] },
              { n: "Cohort", p: 690, d: ["Everything in Self-paced", "4 live sessions", "Proposal review", "Small-group hot seats"], hl: true },
              { n: "Team", p: 1800, d: ["Up to 5 seats", "Private kickoff", "Studio pricing audit"] },
            ].map((t) => (
              <article key={t.n} className={`flex flex-col rounded-d p-8 ${t.hl ? "bg-d-accent text-d-accent-fg" : "border border-d-line"}`}>
                <h3 className="d-display text-3xl">{t.n}</h3>
                <p className="d-display mt-8 text-6xl">${t.p.toLocaleString("en-US")}</p>
                <ul className="mt-8 flex-1 space-y-3">{t.d.map((x) => <li key={x} className="flex gap-3"><span aria-hidden>✓</span>{x}</li>)}</ul>
                <a href="#pricing" className={`mt-10 flex h-12 items-center justify-center rounded-d ${t.hl ? "bg-d-bg text-d-fg" : "bg-d-fg text-d-bg"}`}>Enroll</a>
              </article>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="faq" tone="surface">
        <DContainer className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4"><DTitle size="lg">Questions, answered.</DTitle></div>
          <DFaq
            className="md:col-span-8"
            items={[
              { q: "How much time does it take?", a: "About 3–4 hours a week: one live session plus short lessons and an exercise." },
              { q: "What if I miss a live session?", a: "Every session is recorded and available within 24 hours." },
              { q: "Is this for beginners?", a: "It's for designers with at least one year of client work. You need real projects to apply it to." },
              { q: "Can my studio pay?", a: "Yes. You'll receive an invoice with your company details." },
            ]}
          />
        </DContainer>
      </DSection>
      <DSection tone="inverse">
        <DContainer className="flex flex-col items-start justify-between gap-10 md:flex-row md:items-end">
          <div>
            <DEyebrow>Early-bird price ends in</DEyebrow>
            <Countdown weekday={0} hour={23} className="mt-6" />
          </div>
          <DButton href="#pricing" variant="accent">Save my seat</DButton>
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="A cohort-based course on pricing for independent designers."
        columns={[
          { title: "Course", items: ["Curriculum", "Pricing", "FAQ"] },
          { title: "Contact", items: ["hello@pricingsprint.example"] },
        ]}
        note="© 2026 Pricing Sprint"
      />
    </>
  );
}
