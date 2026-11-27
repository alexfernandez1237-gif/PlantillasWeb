import { ArtPhone, ArtUI } from "../art";
import { DContainer, DEyebrow, DFaq, DFooter, DNav, DSection, DSectionHead, DTitle, type DemoTheme } from "../kit";
import { Countdown, DemoForm } from "../interactive";

export const theme: DemoTheme = {
  bg: "#070A12",
  fg: "#E8ECF6",
  muted: "#8f97ab",
  surface: "#0E1322",
  line: "rgba(232,236,246,0.12)",
  accent: "#7C9CFF",
  accentFg: "#070A12",
  display: "'Unbounded', sans-serif",
  body: "var(--font-geist-sans), sans-serif",
  radius: "18px",
  displayWeight: 500,
  displayTracking: "-0.045em",
  displayLineHeight: "1",
};

const Brand = () => (
  <span className="d-display flex items-center gap-2 text-lg">
    <span className="size-5 rounded-full border-2 border-d-accent" /> Lumen
  </span>
);

export function Page() {
  return (
    <>
      <DNav
        brand={<Brand />}
        links={[
          { label: "Features", href: "#features" },
          { label: "Privacy", href: "#faq" },
          { label: "Press kit", href: "#press" },
        ]}
        cta={{ label: "Join waitlist", href: "#waitlist" }}
      />
      <section id="waitlist" className="relative overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-[-20%] h-[900px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(124,156,255,0.28),transparent_60%)]" />
        <DContainer className="relative flex flex-col items-center pt-16 text-center md:pt-24">
          <span className="rounded-full border border-d-line px-4 py-1.5 text-sm opacity-80">Launching soon · iOS & macOS</span>
          <DTitle as="h1" size="xl" className="mt-8 max-w-[16ch]">Time, finally on your side.</DTitle>
          <p className="mt-6 max-w-lg text-lg opacity-75">Lumen is a calm calendar that plans your day around what matters — and quietly protects the rest.</p>
          <Countdown weekday={5} hour={17} className="mt-10" />
          <div className="mt-10 w-full max-w-md text-left">
            <DemoForm submitLabel="Get early access" provider="your email tool (Loops, Kit, Mailchimp…)" fields={[{ name: "email", label: "Email", type: "email", required: true, placeholder: "you@company.com", span: 2 }]} />
          </div>
          <div className="mt-12 aspect-square w-full max-w-[560px]">
            <ArtPhone bg="#070A12" frame="#1A1F2E" screen="#1C2540" fg="#E8ECF6" accent="#7C9CFF" glow="#3B4F9A" />
          </div>
        </DContainer>
      </section>
      <DSection id="features">
        <DContainer className="space-y-24">
          {[
            { t: "Plans your day in one tap.", x: "Lumen reads your commitments and suggests a realistic plan — with breaks.", v: 0 },
            { t: "Focus blocks that defend themselves.", x: "Meetings can't land on your deep-work time without asking.", v: 2 },
            { t: "A week you can see.", x: "One view for work, life and the things you keep postponing.", v: 1 },
          ].map((f, i) => (
            <div key={f.t} className="grid items-center gap-10 md:grid-cols-2">
              <div className={i % 2 ? "md:order-2" : ""}>
                <DEyebrow>Feature 0{i + 1}</DEyebrow>
                <DTitle size="lg" className="mt-5">{f.t}</DTitle>
                <p className="mt-5 max-w-md text-lg opacity-75">{f.x}</p>
              </div>
              <div className="aspect-[4/3] overflow-hidden rounded-d border border-d-line">
                <ArtUI bg="#0E1322" panel="#151C30" fg="#E8ECF6" accent="#7C9CFF" variant={f.v} />
              </div>
            </div>
          ))}
        </DContainer>
      </DSection>
      <DSection id="press" tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Press kit" title="Writing about Lumen?" text="Logos, screenshots, founder photos and a one-paragraph description — in one download." />
          <div className="grid gap-4 md:grid-cols-3">
            {["Logos & icons", "Screenshots", "Fact sheet"].map((x) => (
              <div key={x} className="flex items-center justify-between rounded-d border border-d-line p-6">
                <span className="d-display text-xl">{x}</span>
                <span aria-hidden>↓</span>
              </div>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="faq">
        <DContainer className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4"><DTitle size="lg">Before you ask.</DTitle></div>
          <DFaq
            className="md:col-span-8"
            items={[
              { q: "When does Lumen launch?", a: "Early-access invites go out in waves before public launch. Join the waitlist to get yours." },
              { q: "Does it work with my calendar?", a: "Yes — Google, iCloud and Outlook calendars sync in both directions." },
              { q: "What about privacy?", a: "Your calendar data stays on your devices and syncs end-to-end encrypted." },
              { q: "Will there be a free plan?", a: "Yes. Planning and focus blocks are free forever; team features are paid." },
            ]}
          />
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="A calm calendar for people with full lives."
        columns={[
          { title: "Product", items: ["Features", "Waitlist", "Press kit"] },
          { title: "Company", items: ["About", "Privacy", "hello@lumen.example"] },
        ]}
        note="© 2026 Lumen Labs"
      />
    </>
  );
}
