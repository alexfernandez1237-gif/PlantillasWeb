import { Art } from "../art";
import { DContainer, DEyebrow, DSection, DTitle, type DemoTheme } from "../kit";

export const theme: DemoTheme = {
  bg: "#121211",
  fg: "#ECEAE3",
  muted: "#a09e97",
  surface: "#1C1C1A",
  line: "rgba(236,234,227,0.14)",
  accent: "#B9F3D3",
  accentFg: "#121211",
  display: "var(--font-instrument-serif), serif",
  body: "var(--font-geist-sans), sans-serif",
  radius: "4px",
  displayWeight: 400,
  displayTracking: "-0.02em",
  displayLineHeight: "1",
};

const projects = [
  { t: "Signal — banking app", m: "Product design", a: { kind: "ui" as const, bg: "#1F2A24", panel: "#E9EFEA", fg: "#1F2A24", accent: "#3FBF8A", variant: 0 } },
  { t: "Paper Trails", m: "Editorial web", a: { kind: "type" as const, text: "Pt", bg: "#2B2A27", fg: "#ECEAE3", accent: "#B9F3D3" } },
  { t: "Halo Notes", m: "Mobile", a: { kind: "phone" as const, bg: "#191A1F", frame: "#0B0B0D", screen: "#2C3140", fg: "#E8ECF6", accent: "#B9F3D3", glow: "#3E5C76" } },
  { t: "Mesa Rental", m: "Booking flow", a: { kind: "ui" as const, bg: "#2A2520", panel: "#F2EDE5", fg: "#2A2520", accent: "#D9875A", variant: 1 } },
];

export function Page() {
  return (
    <>
      <header className="border-b border-d-line">
        <DContainer className="flex h-16 items-center justify-between text-sm">
          <span className="font-medium">Theo Vance</span>
          <nav className="flex gap-6 opacity-80">
            <a href="#work">Work</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
          </nav>
        </DContainer>
      </header>
      <DSection className="pt-20 md:pt-32">
        <DContainer>
          <DEyebrow>Designer · Montevideo</DEyebrow>
          <DTitle as="h1" size="hero" className="mt-6 max-w-[14ch]">
            Making quiet interfaces for <em className="text-d-accent">loud</em> products.
          </DTitle>
        </DContainer>
      </DSection>
      <DSection id="work" className="pt-0">
        <DContainer className="grid gap-x-6 gap-y-12 md:grid-cols-2">
          {projects.map((p) => (
            <figure key={p.t} className="group">
              <div className="aspect-[16/11] overflow-hidden rounded-d">
                <div className="h-full transition-transform duration-700 group-hover:scale-[1.03]">
                  <Art {...p.a} />
                </div>
              </div>
              <figcaption className="mt-4 flex justify-between">
                <span className="d-display text-2xl">{p.t}</span>
                <span className="text-sm opacity-60">{p.m}</span>
              </figcaption>
            </figure>
          ))}
        </DContainer>
      </DSection>
      <DSection id="about" tone="surface">
        <DContainer className="grid gap-10 md:grid-cols-12">
          <DEyebrow className="md:col-span-3">About</DEyebrow>
          <p className="d-display text-3xl leading-tight md:col-span-9 md:text-5xl">
            Six years designing products for startups across Latin America. I care about type, speed and interfaces that get out of the way.
          </p>
        </DContainer>
      </DSection>
      <DSection id="contact">
        <DContainer className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <DTitle size="xl">Let's work together.</DTitle>
          <a href="#contact" className="rounded-d bg-d-accent px-6 py-3 text-d-accent-fg">theo@vance.example</a>
        </DContainer>
      </DSection>
      <footer className="border-t border-d-line py-8 text-xs opacity-60">
        <DContainer className="flex justify-between">
          <span>© 2026 Theo Vance</span>
          <span>Demo content — fictional person. Template by Plinto.</span>
        </DContainer>
      </footer>
    </>
  );
}
