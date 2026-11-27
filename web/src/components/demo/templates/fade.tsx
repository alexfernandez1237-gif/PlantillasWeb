import { ArtMap, ArtPortrait, ArtStripes, ArtTools } from "../art";
import { DButton, DContainer, DEyebrow, DFooter, DMarquee, DNav, DSection, DSectionHead, DTitle, type DemoTheme } from "../kit";
import { BookingPicker } from "../interactive";

export const theme: DemoTheme = {
  bg: "#111111",
  fg: "#F1EEE7",
  muted: "#a5a29b",
  surface: "#1A1A1A",
  line: "rgba(241,238,231,0.14)",
  accent: "#E9B730",
  accentFg: "#111111",
  display: "'Bebas Neue', sans-serif",
  body: "'Manrope', sans-serif",
  radius: "4px",
  displayWeight: 400,
  displayTransform: "uppercase",
  displayTracking: "0.005em",
  displayLineHeight: "0.86",
};

const Brand = () => <span className="d-display text-3xl">Fade<span className="text-d-accent">&</span>Co.</span>;
const barbers = [
  { name: "Nico", role: "Fades & tapers", art: { kind: "portrait" as const, bg: "#2A2A2A", skin: "#B98463", hair: "#0D0D0D", cloth: "#E9B730", seed: 2 } },
  { name: "Dario", role: "Beards & shaves", art: { kind: "portrait" as const, bg: "#3A3226", skin: "#8E5C40", hair: "#151210", cloth: "#F1EEE7", seed: 7 } },
  { name: "Juli", role: "Long cuts & color", art: { kind: "portrait" as const, bg: "#262B30", skin: "#E2B796", hair: "#6B3B22", cloth: "#2E2E2E", seed: 1 } },
];
const services = [
  { name: "Skin fade", duration: "45 min", price: 35 },
  { name: "Classic cut", duration: "40 min", price: 30 },
  { name: "Beard trim & line-up", duration: "25 min", price: 20 },
  { name: "Hot towel shave", duration: "35 min", price: 32 },
  { name: "Cut + beard", duration: "60 min", price: 48 },
  { name: "Kids cut (under 12)", duration: "30 min", price: 22 },
];

export function Page() {
  return (
    <>
      <DNav
        brand={<Brand />}
        links={[
          { label: "Services", href: "#services" },
          { label: "Barbers", href: "#team" },
          { label: "Gallery", href: "#gallery" },
          { label: "Visit", href: "#visit" },
        ]}
        cta={{ label: "Book now", href: "#book" }}
      />
      <DSection className="pt-10 pb-16 md:pt-14">
        <DContainer className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <DEyebrow>Barbershop · Est. 2018 · Madrid</DEyebrow>
            <DTitle as="h1" size="hero" className="mt-6 text-[clamp(4.5rem,2rem+10vw,12rem)]">
              Sharp cuts.<br /><span className="text-d-accent">No wait.</span>
            </DTitle>
            <p className="mt-8 max-w-md text-lg opacity-80">Book your barber, show up on time, leave sharp. Walk-ins welcome when the chairs allow.</p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <DButton href="#book" variant="accent">Book a chair</DButton>
              <span className="text-sm opacity-70">Tue–Sat · 10:00–20:00</span>
            </div>
          </div>
          <div className="relative lg:col-span-5">
            <div className="absolute -inset-4 -z-0 overflow-hidden rounded-d opacity-90">
              <ArtStripes colors={["#E9B730", "#F1EEE7", "#B3261E", "#F1EEE7"]} angle={-35} width={34} />
            </div>
            <div className="relative aspect-[4/5] overflow-hidden rounded-d">
              <ArtTools bg="#1A1A1A" metal="#B9BCC2" handle="#0B0B0B" accent="#E9B730" />
            </div>
          </div>
        </DContainer>
      </DSection>
      <DMarquee items={["Skin fades", "★", "Beard trims", "★", "Hot towel shaves", "★", "Kids cuts", "★", "Line-ups", "★"]} />
      <DSection id="services">
        <DContainer>
          <DSectionHead eyebrow="Services" title="Price list." text="Prices in USD, tax included. Duration is chair time." />
          <ul className="grid gap-x-16 md:grid-cols-2">
            {services.map((s) => (
              <li key={s.name} className="flex items-baseline gap-4 border-b border-d-line py-5">
                <span className="d-display text-3xl">{s.name}</span>
                <span className="text-sm opacity-60">{s.duration}</span>
                <span className="mx-1 flex-1 border-b border-dotted border-current/30" aria-hidden />
                <span className="d-display text-3xl text-d-accent">${s.price}</span>
              </li>
            ))}
          </ul>
        </DContainer>
      </DSection>
      <DSection id="book" tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Book" title="Pick your chair." />
          <BookingPicker services={services} staff={barbers} provider="your booking provider (Booksy, Fresha, Square…)" />
        </DContainer>
      </DSection>
      <DSection id="team">
        <DContainer>
          <DSectionHead eyebrow="Barbers" title="The hands behind the chair." />
          <div className="grid gap-6 sm:grid-cols-3">
            {barbers.map((b) => (
              <article key={b.name}>
                <div className="aspect-[4/5] overflow-hidden rounded-d"><ArtPortrait {...b.art} /></div>
                <h3 className="d-display mt-4 text-4xl">{b.name}</h3>
                <p className="text-sm opacity-65">{b.role}</p>
              </article>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="gallery" tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Gallery" title="Fresh this week." />
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {[3, 8, 11, 14, 17, 20, 23, 26].map((s, i) => (
              <div key={s} className="aspect-square overflow-hidden rounded-d">
                <ArtPortrait bg={["#2A2A2A", "#3A3226", "#262B30", "#30261F"][i % 4]!} skin={["#B98463", "#8E5C40", "#E2B796", "#C6906B"][i % 4]!} hair="#0D0D0D" cloth={["#E9B730", "#F1EEE7", "#2E2E2E", "#B3261E"][i % 4]!} seed={s} />
              </div>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="visit">
        <DContainer className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <DTitle size="xl">Calle Ficticia 12, Malasaña.</DTitle>
            <dl className="mt-10 space-y-3 text-[15px]">
              {[["Tue – Fri", "10:00 – 20:00"], ["Saturday", "09:00 – 18:00"], ["Sun – Mon", "Closed"]].map(([d, h]) => (
                <div key={d} className="flex justify-between border-b border-d-line pb-3"><dt className="opacity-70">{d}</dt><dd>{h}</dd></div>
              ))}
            </dl>
          </div>
          <div className="aspect-[4/3] overflow-hidden rounded-d md:col-span-7"><ArtMap bg="#1A1A1A" road="#E9B730" block="#232323" pin="#F1EEE7" /></div>
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="Barbershop in Malasaña, Madrid. Cuts, fades, beards and shaves."
        columns={[
          { title: "Shop", items: ["Services", "Book", "Products"] },
          { title: "Contact", items: ["hola@fadeandco.example", "+34 900 000 000"] },
        ]}
        note="© 2026 Fade & Co."
        big="Fade&Co."
      />
    </>
  );
}
