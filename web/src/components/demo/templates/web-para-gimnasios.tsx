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
const D = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const k = (day: string, time: string, name: string, type: string, coach: string, level: string, duration = "50 min") => ({ day, time, name, type, coach, level, duration });

export function Page() {
  return (
    <>
      <DNav
        brand={<Brand />}
        links={[
          { label: "Clases", href: "#classes" },
          { label: "Horarios", href: "#schedule" },
          { label: "Planes", href: "#plans" },
          { label: "Profes", href: "#coaches" },
        ]}
        cta={{ label: "Clase gratis", href: "#trial" }}
      />
      <DSection className="pt-8 pb-16 md:pt-12">
        <DContainer className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <DEyebrow>Fuerza · Acondicionamiento · Movilidad</DEyebrow>
            <DTitle as="h1" size="hero" className="mt-6 text-[clamp(4.5rem,2rem+9vw,11rem)]">
              Entrená con <span className="text-d-accent">intención.</span>
            </DTitle>
            <p className="mt-8 max-w-md text-lg opacity-80">Clases guiadas en grupos chicos. Un programa que progresa cada semana, no rutinas al azar.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <DButton href="#trial" variant="accent">Pedí tu clase gratis</DButton>
              <DButton href="#schedule" variant="outline">Ver horarios</DButton>
            </div>
          </div>
          <div className="aspect-[4/5] overflow-hidden rounded-d lg:col-span-5">
            <ArtMotion bg="#141813" fg="#EEF2E8" accent="#BFFF3C" />
          </div>
        </DContainer>
        <DContainer className="mt-14">
          <dl className="grid grid-cols-2 border-y border-d-line md:grid-cols-4">
            {[["42", "clases por semana"], ["12", "personas por clase"], ["6", "profes certificados"], ["6–23 h", "abierto todos los días"]].map(([v, l]) => (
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
          <DSectionHead eyebrow="Clases" title="Cuatro formas de entrenar." />
          <div className="grid gap-4 md:grid-cols-4">
            {[["Fuerza", "De la técnica básica con barra a levantamientos avanzados, en bloques de 6 semanas."], ["Motor", "Intervalos y acondicionamiento en bici, remo y trineo."], ["Híbrido", "Fuerza y acondicionamiento en la misma hora."], ["Movilidad", "Recuperate, soltá el cuerpo, movete mejor."]].map(([t, x]) => (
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
          <DSectionHead eyebrow="Horarios" title="Esta semana." text="Reservá tu lugar desde la app de socios." />
          <ScheduleBoard
            days={D}
            classes={[
              k("Lun", "06:00", "Fuerza", "Fuerza", "Ana", "Todos los niveles"), k("Lun", "07:15", "Motor", "Motor", "Leo", "Todos los niveles", "45 min"),
              k("Lun", "12:30", "Híbrido", "Híbrido", "Sami", "Intermedio"), k("Lun", "18:00", "Fuerza", "Fuerza", "Ana", "Intermedio"),
              k("Lun", "19:15", "Movilidad", "Movilidad", "Mía", "Todos los niveles", "40 min"),
              k("Mar", "06:00", "Motor", "Motor", "Leo", "Todos los niveles", "45 min"), k("Mar", "12:30", "Fuerza", "Fuerza", "Ana", "Inicial"),
              k("Mar", "18:00", "Híbrido", "Híbrido", "Sami", "Todos los niveles"), k("Mar", "19:15", "Fuerza", "Fuerza", "Ivo", "Avanzado"),
              k("Mié", "06:00", "Híbrido", "Híbrido", "Sami", "Todos los niveles"), k("Mié", "07:15", "Movilidad", "Movilidad", "Mía", "Todos los niveles", "40 min"),
              k("Mié", "18:00", "Motor", "Motor", "Leo", "Intermedio", "45 min"), k("Mié", "19:15", "Fuerza", "Fuerza", "Ana", "Todos los niveles"),
              k("Jue", "06:00", "Fuerza", "Fuerza", "Ivo", "Intermedio"), k("Jue", "12:30", "Motor", "Motor", "Leo", "Todos los niveles", "45 min"),
              k("Jue", "18:00", "Híbrido", "Híbrido", "Sami", "Avanzado"),
              k("Vie", "06:00", "Motor", "Motor", "Leo", "Todos los niveles", "45 min"), k("Vie", "12:30", "Híbrido", "Híbrido", "Sami", "Todos los niveles"),
              k("Vie", "18:00", "Fuerza", "Fuerza", "Ana", "Todos los niveles"),
              k("Sáb", "09:00", "Híbrido", "Híbrido", "Sami", "Todos los niveles", "60 min"), k("Sáb", "10:30", "Movilidad", "Movilidad", "Mía", "Todos los niveles", "40 min"),
            ]}
          />
        </DContainer>
      </DSection>
      <DSection id="plans" tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Planes" title="Elegí tu ritmo." text="Sin matrícula. Das de baja cuando quieras con 30 días de aviso." />
          <PlanToggle
            cta="Empezá con una clase gratis"
            plans={[
              { name: "2 por semana", monthly: 45000, yearly: 36000, blurb: "Para armar el hábito.", features: ["8 clases por mes", "App de socios", "Seguimiento de progreso"] },
              { name: "Libre", monthly: 65000, yearly: 52000, blurb: "El plan más elegido.", features: ["Clases ilimitadas", "Sala libre", "Revisión trimestral con tu profe"], highlight: true },
              { name: "Con coach", monthly: 120000, yearly: 96000, blurb: "Clases + entrenamiento 1 a 1.", features: ["Clases ilimitadas", "2 sesiones personales por mes", "Programa a medida"] },
            ]}
          />
        </DContainer>
      </DSection>
      <DSection id="coaches">
        <DContainer>
          <DSectionHead eyebrow="Profes" title="Te entrenan, no te miran." />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[["Ana", "Jefa de fuerza", 3], ["Leo", "Acondicionamiento", 9], ["Sami", "Híbrido", 6], ["Mía", "Movilidad", 12]].map(([n, r, s], i) => (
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
            <DTitle size="xl">La primera clase corre por nuestra cuenta.</DTitle>
            <p className="mt-6 max-w-sm">Contanos tu objetivo y te sugerimos la clase y el profe ideales.</p>
          </div>
          <div className="md:col-span-7">
            <DemoForm
              submitLabel="Quiero mi clase gratis"
              fields={[
                { name: "name", label: "Nombre", type: "text", required: true },
                { name: "email", label: "Email", type: "email", required: true },
                { name: "goal", label: "Objetivo principal", type: "chips", options: ["Ganar fuerza", "Bajar de peso", "Moverme mejor", "Entrenar para un deporte"] },
                { name: "phone", label: "Celular", type: "tel" },
                { name: "when", label: "Horario preferido", type: "select", options: ["Temprano", "Mediodía", "Tarde-noche", "Fin de semana"] },
              ]}
            />
          </div>
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="Fuerza y acondicionamiento guiados, en grupos chicos. Abierto todos los días."
        columns={[
          { title: "Entrená", items: ["Clases", "Horarios", "Planes"] },
          { title: "Dónde", items: ["Av. Cabildo 0000, Belgrano", "hola@repclub.example"] },
        ]}
        note="© 2026 Rep Club"
        big="Rep/Club"
      />
    </>
  );
}
