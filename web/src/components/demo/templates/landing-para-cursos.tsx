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

const Brand = () => <span className="d-display text-xl">Cobrá Bien</span>;
const weeks = [
  { q: "Semana 1 — Conocé tus números", a: "Costo de funcionamiento, horas facturables y el precio mínimo por debajo del cual perdés plata. Clases: 4 · Encuentro en vivo: martes 19 h." },
  { q: "Semana 2 — De horas a resultados", a: "Conversaciones de valor, alcance por resultados y las tres preguntas que cambian cualquier proyecto. Clases: 5 · Encuentro en vivo + casos." },
  { q: "Semana 3 — Paquetes y propuestas", a: "Convertí servicios en paquetes, escribí propuestas que venden solas y anclá con opciones. Clases: 4 · Revisión de propuestas." },
  { q: "Semana 4 — Subir precios sin perder clientes", a: "Guiones para clientes actuales, cuándo hacerlo y cómo responder objeciones. Clases: 3 · Encuentro de cierre." },
];

export function Page() {
  return (
    <>
      <DNav
        brand={<Brand />}
        links={[
          { label: "Temario", href: "#curriculum" },
          { label: "Docente", href: "#instructor" },
          { label: "Precios", href: "#pricing" },
          { label: "Preguntas", href: "#faq" },
        ]}
        cta={{ label: "Inscribirme", href: "#pricing" }}
      />
      <DSection className="pt-12 md:pt-20">
        <DContainer className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-d-accent/10 px-4 py-1.5 text-sm text-d-accent">
              Próxima cohorte · marzo 2027 · 40 lugares
            </span>
            <DTitle as="h1" size="xl" className="mt-8">
              Dejá de adivinar cuánto cobrar.
            </DTitle>
            <p className="mt-7 max-w-lg text-lg leading-relaxed opacity-75">
              Un programa de cuatro semanas para diseñadores independientes que quieren cobrar por valor, escribir propuestas que vendan y subir sus precios con confianza.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <DButton href="#pricing" variant="accent">Sumarme a la cohorte</DButton>
              <DButton href="#curriculum" variant="outline">Ver el temario</DButton>
            </div>
            <p className="mt-8 text-sm opacity-60">Encuentros en vivo · Grabaciones · Plantillas · Comunidad de por vida</p>
          </div>
          <div className="relative lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden rounded-d">
              <ArtUI bg="#DCD5F7" panel="#FFFFFF" fg="#1B1736" accent="#5B3CF0" variant={1} />
            </div>
            <div className="absolute -bottom-5 right-6 rounded-d bg-d-fg px-5 py-4 text-d-bg shadow-xl">
              <p className="text-xs opacity-70">Semana 2 · Clase 3</p>
              <p className="font-medium">La conversación de valor</p>
            </div>
          </div>
        </DContainer>
      </DSection>
      <DSection tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Resultados" title="Con qué te vas." />
          <div className="grid gap-4 md:grid-cols-3">
            {[["Tu precio mínimo", "Vas a saber el número por debajo del cual un proyecto te hace perder plata, y vas a dejar de cotizar por debajo."], ["Tres paquetes", "Servicios armados que podés enviar mañana, con alcance y precio."], ["Un sistema de propuestas", "Una propuesta reutilizable que vende antes de la llamada."]].map(([t, x], i) => (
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
            <DEyebrow>Temario</DEyebrow>
            <DTitle size="lg" className="mt-5">Cuatro semanas, una decisión por semana.</DTitle>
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
            <DEyebrow>Tu docente</DEyebrow>
            <DTitle size="lg" className="mt-5">Inés Calderón</DTitle>
            <p className="mt-6 max-w-xl text-lg leading-relaxed opacity-80">Quince años al frente de un estudio de marca independiente. Les enseñó a poner precios a diseñadores de toda Latinoamérica. Cree que la mayoría está a una buena conversación de duplicar lo que cobra.</p>
          </div>
        </DContainer>
      </DSection>
      <DSection id="pricing">
        <DContainer>
          <DSectionHead eyebrow="Precios" title="Elegí cómo aprender." text="Garantía de 14 días: hacé la primera semana y, si no es para vos, te devolvemos todo." />
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { n: "Grabado", p: 290000, d: ["Todas las clases grabadas", "Plantillas y ejercicios", "Acceso a la comunidad"] },
              { n: "Cohorte", p: 690000, d: ["Todo lo del grabado", "4 encuentros en vivo", "Revisión de tu propuesta", "Casos en grupos chicos"], hl: true },
              { n: "Equipo", p: 1800000, d: ["Hasta 5 personas", "Encuentro inicial privado", "Diagnóstico de precios del estudio"] },
            ].map((t) => (
              <article key={t.n} className={`flex flex-col rounded-d p-8 ${t.hl ? "bg-d-accent text-d-accent-fg" : "border border-d-line"}`}>
                <h3 className="d-display text-3xl">{t.n}</h3>
                <p className="d-display mt-8 whitespace-nowrap text-5xl">$ {t.p.toLocaleString("es-AR")}</p>
                <ul className="mt-8 flex-1 space-y-3">{t.d.map((x) => <li key={x} className="flex gap-3"><span aria-hidden>✓</span>{x}</li>)}</ul>
                <a href="#pricing" className={`mt-10 flex h-12 items-center justify-center rounded-d ${t.hl ? "bg-d-bg text-d-fg" : "bg-d-fg text-d-bg"}`}>Inscribirme</a>
              </article>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="faq" tone="surface">
        <DContainer className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4"><DTitle size="lg">Preguntas frecuentes.</DTitle></div>
          <DFaq
            className="md:col-span-8"
            items={[
              { q: "¿Cuánto tiempo lleva?", a: "Entre 3 y 4 horas por semana: un encuentro en vivo, clases cortas y un ejercicio." },
              { q: "¿Qué pasa si me pierdo un encuentro?", a: "Todos quedan grabados y disponibles dentro de las 24 horas." },
              { q: "¿Es para principiantes?", a: "Es para diseñadores con al menos un año trabajando con clientes. Necesitás proyectos reales donde aplicarlo." },
              { q: "¿Puedo pagar en cuotas?", a: "Sí, con Mercado Pago, según las cuotas disponibles para tu tarjeta." },
            ]}
          />
        </DContainer>
      </DSection>
      <DSection tone="inverse">
        <DContainer className="flex flex-col items-start justify-between gap-10 md:flex-row md:items-end">
          <div>
            <DEyebrow>El precio de preventa termina en</DEyebrow>
            <Countdown weekday={0} hour={23} className="mt-6" />
          </div>
          <DButton href="#pricing" variant="accent">Reservar mi lugar</DButton>
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="Un curso en cohortes sobre precios para diseñadores independientes."
        columns={[
          { title: "Curso", items: ["Temario", "Precios", "Preguntas"] },
          { title: "Contacto", items: ["hola@cobrabien.example"] },
        ]}
        note="© 2026 Cobrá Bien"
      />
    </>
  );
}
