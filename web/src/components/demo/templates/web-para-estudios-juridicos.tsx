import { ArtArch, ArtPortrait } from "../art";
import { DButton, DContainer, DEyebrow, DFooter, DNav, DSection, DSectionHead, DTitle, type DemoTheme } from "../kit";
import { DemoForm } from "../interactive";

export const theme: DemoTheme = {
  bg: "#F2EFE9",
  fg: "#1C2132",
  muted: "#5d6170",
  surface: "#E8E3D9",
  line: "rgba(28,33,50,0.14)",
  accent: "#8A6A3E",
  accentFg: "#F7F4EE",
  display: "'Newsreader', serif",
  body: "var(--font-geist-sans), sans-serif",
  radius: "2px",
  displayWeight: 400,
  displayTracking: "-0.025em",
  displayLineHeight: "1.02",
};

const Brand = () => (
  <span className="d-display text-2xl">
    Herrera <span className="italic text-d-accent">&</span> Moreno
  </span>
);

const areas = [
  ["Societario", "Operaciones, gobierno corporativo y acuerdos de socios para fundadores y empresas familiares."],
  ["Litigios", "Juicios comerciales y arbitrajes, desde la primera carta documento hasta la sentencia."],
  ["Laboral", "Contratos, reestructuraciones e investigaciones internas."],
  ["Inmobiliario", "Compras, desarrollos y alquileres para inversores y desarrolladores."],
  ["Impuestos", "Planificación y controversias tributarias ante ARCA y fiscos provinciales."],
  ["Familia y sucesiones", "Sucesiones, fideicomisos y planificación patrimonial para familias."],
];

export function Page() {
  return (
    <>
      <div className="border-b border-d-line bg-d-fg py-2 text-center text-xs text-d-bg">Oficinas en Buenos Aires y Córdoba · +54 11 0000 0000</div>
      <DNav
        brand={<Brand />}
        links={[
          { label: "Áreas de práctica", href: "#practice" },
          { label: "Equipo", href: "#people" },
          { label: "Publicaciones", href: "#insights" },
          { label: "Oficinas", href: "#offices" },
        ]}
        cta={{ label: "Pedir una consulta", href: "#consult" }}
      />
      <DSection className="pt-12 md:pt-16">
        <DContainer className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <DEyebrow>Abogados · Desde 1998</DEyebrow>
            <DTitle as="h1" size="xl" className="mt-6">
              Asesoramiento para decisiones que <em className="text-d-accent">no tienen</em> vuelta atrás.
            </DTitle>
            <p className="mt-8 max-w-lg text-lg leading-relaxed opacity-75">
              Un estudio dirigido por sus socios que asesora a empresas, inversores y familias en los asuntos que las definen, con la reserva que requieren.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <DButton href="#consult" variant="solid">Pedir una consulta</DButton>
              <DButton href="#practice" variant="outline">Áreas de práctica</DButton>
            </div>
          </div>
          <div className="aspect-[4/5] overflow-hidden rounded-d lg:col-span-5">
            <ArtArch bg="#C9BEA9" wall="#E6DFD2" shade="#1C2132" accent="#8A6A3E" count={3} />
          </div>
        </DContainer>
      </DSection>
      <DSection id="practice" tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Áreas de práctica" title="Profundidad donde importa." />
          <div className="grid gap-px overflow-hidden border border-d-line bg-d-line md:grid-cols-3">
            {areas.map(([t, x], i) => (
              <a key={t} href="#practice" className="group bg-d-bg p-8 transition-colors hover:bg-d-surface">
                <span className="text-sm text-d-accent">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="d-display mt-6 text-3xl">{t}</h3>
                <p className="mt-3 text-[15px] leading-relaxed opacity-70">{x}</p>
                <span className="mt-6 inline-block text-sm opacity-60 transition-transform group-hover:translate-x-1">Ver más →</span>
              </a>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="people">
        <DContainer>
          <DSectionHead eyebrow="Equipo" title="Socios que atienden el teléfono." />
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {[["Elena Herrera", "Socia directora · Societario", 4], ["Martín Moreno", "Socio · Litigios", 9], ["Sofía Arce", "Socia · Impuestos", 1], ["Diego Ruiz", "Consultor · Inmobiliario", 14]].map(([n, r, s], i) => (
              <article key={String(n)}>
                <div className="aspect-[4/5] overflow-hidden rounded-d">
                  <ArtPortrait bg={["#D9D2C4", "#CFD3DA", "#D6CFC6", "#D2D6CF"][i]!} skin={["#E0B496", "#C38B67", "#E7C2A3", "#B57F5E"][i]!} hair={["#3B2B22", "#141414", "#6A4630", "#1E1A17"][i]!} cloth="#1C2132" seed={Number(s)} />
                </div>
                <h3 className="d-display mt-4 text-2xl">{n}</h3>
                <p className="text-sm opacity-65">{r}</p>
              </article>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="insights" tone="inverse">
        <DContainer>
          <DSectionHead eyebrow="Publicaciones" title="Qué cambió y qué significa para vos." />
          <ul className="border-t border-current/15">
            {[["Acuerdos de socios: lo que conviene revisar", "Societario", "Nov 2026"], ["Cláusulas de arbitraje que funcionan", "Litigios", "Sep 2026"], ["Planificación sucesoria para empresas familiares", "Familia y sucesiones", "Jun 2026"]].map(([t, c, d]) => (
              <li key={t} className="grid gap-2 border-b border-current/15 py-7 md:grid-cols-12 md:items-baseline">
                <span className="text-sm opacity-60 md:col-span-2">{c}</span>
                <span className="d-display text-2xl md:col-span-8 md:text-3xl">{t}</span>
                <span className="text-sm opacity-60 md:col-span-2 md:text-right">{d}</span>
              </li>
            ))}
          </ul>
        </DContainer>
      </DSection>
      <DSection id="consult">
        <DContainer className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <DTitle size="lg">Pedí una consulta confidencial.</DTitle>
            <p className="mt-6 max-w-sm leading-relaxed opacity-75">Contanos lo que te resulte cómodo. Antes de cualquier conversación de fondo verificamos que no haya conflicto de intereses.</p>
          </div>
          <div className="md:col-span-7">
            <DemoForm
              submitLabel="Enviar consulta"
              fields={[
                { name: "name", label: "Nombre y apellido", type: "text", required: true },
                { name: "email", label: "Email", type: "email", required: true },
                { name: "company", label: "Empresa (si corresponde)", type: "text" },
                { name: "matter", label: "Tipo de asunto", type: "select", options: areas.map((a) => a[0]!), placeholder: "Elegí un área" },
                { name: "parties", label: "Otras partes involucradas (para verificar conflictos)", type: "text", span: 2 },
                { name: "summary", label: "Resumen breve", type: "textarea" },
              ]}
            />
          </div>
        </DContainer>
      </DSection>
      <DSection id="offices" tone="surface">
        <DContainer className="grid gap-6 md:grid-cols-2">
          {[["Buenos Aires", "Av. Corrientes 0000, piso 12", "Lun a vie, 9 a 19 h"], ["Córdoba", "Bv. San Juan 0000", "Lun a vie, 9 a 18 h"]].map(([c, a, h]) => (
            <div key={c} className="border-t border-d-line pt-6">
              <h3 className="d-display text-4xl">{c}</h3>
              <p className="mt-4 opacity-75">{a}</p>
              <p className="opacity-60">{h}</p>
            </div>
          ))}
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="Un estudio jurídico dirigido por sus socios, para empresas, inversores y familias."
        columns={[
          { title: "Estudio", items: ["Áreas de práctica", "Equipo", "Trabajá con nosotros"] },
          { title: "Contacto", items: ["contacto@herreramoreno.example", "+54 11 0000 0000"] },
        ]}
        note="© 2026 Herrera & Moreno Abogados"
      />
    </>
  );
}
