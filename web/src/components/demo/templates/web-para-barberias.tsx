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
  { name: "Nico", role: "Degradés y fades", art: { kind: "portrait" as const, bg: "#2A2A2A", skin: "#B98463", hair: "#0D0D0D", cloth: "#E9B730", seed: 2 } },
  { name: "Darío", role: "Barba y afeitado", art: { kind: "portrait" as const, bg: "#3A3226", skin: "#8E5C40", hair: "#151210", cloth: "#F1EEE7", seed: 7 } },
  { name: "Juli", role: "Pelo largo y color", art: { kind: "portrait" as const, bg: "#262B30", skin: "#E2B796", hair: "#6B3B22", cloth: "#2E2E2E", seed: 1 } },
];
const services = [
  { name: "Fade", duration: "45 min", price: 18000 },
  { name: "Corte clásico", duration: "40 min", price: 15000 },
  { name: "Perfilado de barba", duration: "25 min", price: 10000 },
  { name: "Afeitado con toalla", duration: "35 min", price: 14000 },
  { name: "Corte + barba", duration: "60 min", price: 24000 },
  { name: "Corte para chicos", duration: "30 min", price: 12000 },
];

export function Page() {
  return (
    <>
      <DNav
        brand={<Brand />}
        links={[
          { label: "Servicios", href: "#services" },
          { label: "Barberos", href: "#team" },
          { label: "Cortes", href: "#gallery" },
          { label: "Dónde", href: "#visit" },
        ]}
        cta={{ label: "Sacar turno", href: "#book" }}
      />
      <DSection className="pt-10 pb-16 md:pt-14">
        <DContainer className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <DEyebrow>Barbería · Desde 2018 · Villa Crespo</DEyebrow>
            <DTitle as="h1" size="hero" className="mt-6 text-[clamp(4rem,2rem+7vw,9rem)]">
              Cortes prolijos.<br /><span className="text-d-accent">Sin esperas.</span>
            </DTitle>
            <p className="mt-8 max-w-md text-lg opacity-80">Reservá con tu barbero, llegá a horario y salí impecable. Sin turno también, si hay sillón libre.</p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <DButton href="#book" variant="accent">Sacar turno</DButton>
              <span className="text-sm opacity-70">Mar a sáb · 10 a 20 h</span>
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
      <DMarquee items={["Fades", "★", "Barbas", "★", "Afeitado a navaja", "★", "Cortes para chicos", "★", "Perfilados", "★"]} />
      <DSection id="services">
        <DContainer>
          <DSectionHead eyebrow="Servicios" title="Precios." text="Precios finales en pesos. La duración es el tiempo en el sillón." />
          <ul className="grid gap-x-16 md:grid-cols-2">
            {services.map((s) => (
              <li key={s.name} className="flex items-baseline gap-4 border-b border-d-line py-5">
                <span className="d-display text-3xl">{s.name}</span>
                <span className="text-sm opacity-60">{s.duration}</span>
                <span className="mx-1 flex-1 border-b border-dotted border-current/30" aria-hidden />
                <span className="d-display whitespace-nowrap text-3xl text-d-accent">$ {s.price.toLocaleString("es-AR")}</span>
              </li>
            ))}
          </ul>
        </DContainer>
      </DSection>
      <DSection id="book" tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Turnos" title="Elegí tu sillón." />
          <BookingPicker services={services} staff={barbers} provider="tu sistema de turnos o WhatsApp" />
        </DContainer>
      </DSection>
      <DSection id="team">
        <DContainer>
          <DSectionHead eyebrow="Barberos" title="Las manos detrás del sillón." />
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
          <DSectionHead eyebrow="Cortes" title="Lo de esta semana." />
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
            <DTitle size="xl">Av. Corrientes 0000, Villa Crespo.</DTitle>
            <dl className="mt-10 space-y-3 text-[15px]">
              {[["Mar a vie", "10 a 20 h"], ["Sábado", "9 a 18 h"], ["Dom y lun", "Cerrado"]].map(([d, h]) => (
                <div key={d} className="flex justify-between border-b border-d-line pb-3"><dt className="opacity-70">{d}</dt><dd>{h}</dd></div>
              ))}
            </dl>
          </div>
          <div className="aspect-[4/3] overflow-hidden rounded-d md:col-span-7"><ArtMap bg="#1A1A1A" road="#E9B730" block="#232323" pin="#F1EEE7" /></div>
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="Barbería en Villa Crespo, Buenos Aires. Cortes, fades, barbas y afeitado."
        columns={[
          { title: "Barbería", items: ["Servicios", "Turnos", "Productos"] },
          { title: "Contacto", items: ["hola@fadeandco.example", "+54 9 11 0000 0000"] },
        ]}
        note="© 2026 Fade & Co."
        big="Fade&Co."
      />
    </>
  );
}
