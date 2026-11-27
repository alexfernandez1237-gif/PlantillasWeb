import { ArtMotion, ArtPortrait } from "../art";
import { DButton, DContainer, DEyebrow, DFooter, DNav, DSection, DSectionHead, DTitle, type DemoTheme } from "../kit";
import { DemoForm, PlanToggle, ScheduleBoard } from "../interactive";

export const theme: DemoTheme = {
  bg: "#0F110F",
  fg: "#EEF2E8",
  muted: "#9ca394",
  surface: "#181B17",
  line: "rgba(238,242,232,0.13)",
  accent: "#BFFF3C",
  accentFg: "#0F110F",
  display: "'Big Shoulders Display', sans-serif",
  body: "var(--font-geist-sans), sans-serif",
  radius: "6px",
  displayWeight: 800,
  displayTransform: "uppercase",
  displayTracking: "-0.01em",
  displayLineHeight: "0.85",
};

const Brand = () => <span className="d-display text-3xl">Rep<span className="text-d-accent">/</span>Club</span>;
const D = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const k = (day: string, time: string, name: string, type: string, coach: string, level: string, duration = "50 min") => ({ day, time, name, type, coach, level, duration });

export function Page() {
  return (
    <>
      <DNav
        brand={<Brand />}
        links={[
          { label: "Classes", href: "#classes" },
          { label: "Schedule", href: "#schedule" },
          { label: "Memberships", href: "#plans" },
          { label: "Coaches", href: "#coaches" },
        ]}
        cta={{ label: "Free class", href: "#trial" }}
      />
      <DSection className="pt-8 pb-16 md:pt-12">
        <DContainer className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <DEyebrow>Strength · Conditioning · Mobility</DEyebrow>
            <DTitle as="h1" size="hero" className="mt-6 text-[clamp(4.5rem,2rem+9vw,11rem)]">
              Train with <span className="text-d-accent">intent.</span>
            </DTitle>
            <p className="mt-8 max-w-md text-lg opacity-80">Coached classes in small groups. A program that progresses every week, not random workouts.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <DButton href="#trial" variant="accent">Claim your free class</DButton>
              <DButton href="#schedule" variant="outline">See the schedule</DButton>
            </div>
          </div>
          <div className="aspect-[4/5] overflow-hidden rounded-d lg:col-span-5">
            <ArtMotion bg="#141813" fg="#EEF2E8" accent="#BFFF3C" />
          </div>
        </DContainer>
        <DContainer className="mt-14">
          <dl className="grid grid-cols-2 border-y border-d-line md:grid-cols-4">
            {[["42", "classes / week"], ["12", "max per class"], ["6", "certified coaches"], ["5–23h", "open daily"]].map(([v, l]) => (
              <div key={l} className="flex flex-col-reverse border-d-line py-6 pr-4 md:px-6 md:[&:not(:last-child)]:border-r">
                <dt className="mt-1 text-sm opacity-60">{l}</dt>
                <dd className="d-display text-5xl">{v}</dd>
              </div>
            ))}
          </dl>
        </DContainer>
      </DSection>
      <DSection id="classes" tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Classes" title="Four ways to train." />
          <div className="grid gap-4 md:grid-cols-4">
            {[["Strength", "Barbell basics to advanced lifts, programmed in 6-week blocks."], ["Engine", "Intervals and conditioning on bikes, rowers and sleds."], ["Hybrid", "Strength and conditioning in the same hour."], ["Mobility", "Recover, open up, move better."]].map(([t, x]) => (
              <article key={t} className="rounded-d border border-d-line p-6">
                <h3 className="d-display text-4xl">{t}</h3>
                <p className="mt-4 text-sm leading-relaxed opacity-75">{x}</p>
              </article>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="schedule">
        <DContainer>
          <DSectionHead eyebrow="Schedule" title="This week." text="Book through the member app. Times are local." />
          <ScheduleBoard
            days={D}
            classes={[
              k("Mon", "06:00", "Strength", "Strength", "Ana", "All levels"), k("Mon", "07:15", "Engine", "Engine", "Leo", "All levels", "45 min"),
              k("Mon", "12:30", "Hybrid", "Hybrid", "Sam", "Intermediate"), k("Mon", "18:00", "Strength", "Strength", "Ana", "Intermediate"),
              k("Mon", "19:15", "Mobility", "Mobility", "Mía", "All levels", "40 min"),
              k("Tue", "06:00", "Engine", "Engine", "Leo", "All levels", "45 min"), k("Tue", "12:30", "Strength", "Strength", "Ana", "Beginner"),
              k("Tue", "18:00", "Hybrid", "Hybrid", "Sam", "All levels"), k("Tue", "19:15", "Strength", "Strength", "Ivo", "Advanced"),
              k("Wed", "06:00", "Hybrid", "Hybrid", "Sam", "All levels"), k("Wed", "07:15", "Mobility", "Mobility", "Mía", "All levels", "40 min"),
              k("Wed", "18:00", "Engine", "Engine", "Leo", "Intermediate", "45 min"), k("Wed", "19:15", "Strength", "Strength", "Ana", "All levels"),
              k("Thu", "06:00", "Strength", "Strength", "Ivo", "Intermediate"), k("Thu", "12:30", "Engine", "Engine", "Leo", "All levels", "45 min"),
              k("Thu", "18:00", "Hybrid", "Hybrid", "Sam", "Advanced"),
              k("Fri", "06:00", "Engine", "Engine", "Leo", "All levels", "45 min"), k("Fri", "12:30", "Hybrid", "Hybrid", "Sam", "All levels"),
              k("Fri", "18:00", "Strength", "Strength", "Ana", "All levels"),
              k("Sat", "09:00", "Hybrid", "Hybrid", "Sam", "All levels", "60 min"), k("Sat", "10:30", "Mobility", "Mobility", "Mía", "All levels", "40 min"),
            ]}
          />
        </DContainer>
      </DSection>
      <DSection id="plans" tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Memberships" title="Pick your pace." text="No joining fee. Cancel any time with 30 days' notice." />
          <PlanToggle
            cta="Start with a free class"
            plans={[
              { name: "Two a week", monthly: 89, yearly: 71, blurb: "Build the habit.", features: ["8 classes / month", "Member app", "Progress tracking"] },
              { name: "Unlimited", monthly: 139, yearly: 111, blurb: "Our most chosen plan.", features: ["Unlimited classes", "Open gym hours", "Quarterly coach review"], highlight: true },
              { name: "Coached", monthly: 249, yearly: 199, blurb: "Classes + 1:1 coaching.", features: ["Unlimited classes", "2 personal sessions / month", "Custom program"] },
            ]}
          />
        </DContainer>
      </DSection>
      <DSection id="coaches">
        <DContainer>
          <DSectionHead eyebrow="Coaches" title="Coached, not supervised." />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[["Ana", "Head of strength", 3], ["Leo", "Conditioning", 9], ["Sam", "Hybrid", 6], ["Mía", "Mobility", 12]].map(([n, r, s], i) => (
              <article key={String(n)}>
                <div className="aspect-[4/5] overflow-hidden rounded-d">
                  <ArtPortrait bg={["#1E241D", "#242A2E", "#2A2420", "#22262A"][i]!} skin={["#D7A580", "#8E5C40", "#B98463", "#E2B796"][i]!} hair="#111" cloth={i === 0 ? "#BFFF3C" : "#2E332C"} seed={Number(s)} />
                </div>
                <h3 className="d-display mt-4 text-3xl">{n}</h3>
                <p className="text-sm opacity-65">{r}</p>
              </article>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="trial" tone="accent">
        <DContainer className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <DTitle size="xl">Your first class is on us.</DTitle>
            <p className="mt-6 max-w-sm">Tell us your goal and we'll match you with the right class and coach.</p>
          </div>
          <div className="md:col-span-7">
            <DemoForm
              submitLabel="Book my free class"
              fields={[
                { name: "name", label: "Name", type: "text", required: true },
                { name: "email", label: "Email", type: "email", required: true },
                { name: "goal", label: "Main goal", type: "chips", options: ["Get stronger", "Lose fat", "Move better", "Train for a sport"] },
                { name: "phone", label: "Phone", type: "tel" },
                { name: "when", label: "Preferred time", type: "select", options: ["Early morning", "Lunch", "Evening", "Weekend"] },
              ]}
            />
          </div>
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="Coached strength and conditioning in small groups. Open every day."
        columns={[
          { title: "Train", items: ["Classes", "Schedule", "Memberships"] },
          { title: "Visit", items: ["Av. Ficticia 2200", "hola@repclub.example"] },
        ]}
        note="© 2026 Rep Club"
        big="Rep/Club"
      />
    </>
  );
}
