import { ArtPortrait } from "../art";
import { DContainer, DEyebrow, DFooter, DNav, DSection, DSectionHead, DTitle, type DemoTheme } from "../kit";
import { FilterGallery } from "../interactive";

export const theme: DemoTheme = {
  bg: "#F3F2EE",
  fg: "#141414",
  muted: "#666662",
  surface: "#E8E6E0",
  line: "rgba(20,20,20,0.12)",
  accent: "#4F46E5",
  accentFg: "#FFFFFF",
  display: "var(--font-instrument-serif), serif",
  body: "var(--font-geist-sans), sans-serif",
  radius: "6px",
  displayWeight: 400,
  displayTracking: "-0.025em",
  displayLineHeight: "1",
};

const Brand = () => <span className="text-[15px] font-medium tracking-tight">Julia Ferrari</span>;

export function Page() {
  return (
    <>
      <DNav
        brand={<Brand />}
        badge={
          <span className="hidden items-center gap-2 rounded-full border border-d-line px-3 py-1 text-xs sm:inline-flex">
            <span className="size-1.5 rounded-full bg-emerald-500" /> Disponible desde marzo 2027
          </span>
        }
        links={[
          { label: "Trabajos", href: "#work" },
          { label: "Sobre mí", href: "#about" },
          { label: "Servicios", href: "#services" },
          { label: "Notas", href: "#notes" },
        ]}
        cta={{ label: "Escribime", href: "#contact" }}
      />
      <DSection className="pt-16 pb-10 md:pt-28 md:pb-16">
        <DContainer>
          <DTitle as="h1" size="xl" className="max-w-[18ch]">
            Julia Ferrari diseña software <em className="text-d-accent">sereno</em> para trabajos complicados.
          </DTitle>
          <div className="mt-14 grid gap-8 border-t border-d-line pt-8 text-sm sm:grid-cols-3">
            <div><p className="opacity-55">Hoy</p><p className="mt-1">Líder de diseño en Cuaderno</p></div>
            <div><p className="opacity-55">Antes</p><p className="mt-1">Kiro Labs, Atlas Salud, freelance</p></div>
            <div><p className="opacity-55">Foco</p><p className="mt-1">Productos B2B, sistemas de diseño, onboarding</p></div>
          </div>
        </DContainer>
      </DSection>
      <DSection id="work" className="pt-6">
        <DContainer>
          <FilterGallery
            tags={["Producto", "Marca", "Web"]}
            items={[
              { title: "Cuaderno", meta: "Producto · 2026", tag: "Producto", art: { kind: "ui", bg: "#DAD7CF", panel: "#FBFAF7", fg: "#141414", accent: "#4F46E5", variant: 2 } },
              { title: "Atlas Salud", meta: "Producto · 2025", tag: "Producto", art: { kind: "ui", bg: "#1E2430", panel: "#F4F3EF", fg: "#1E2430", accent: "#5DD3B6", variant: 0 } },
              { title: "Ossa Café", meta: "Marca · 2024", tag: "Marca", art: { kind: "type", text: "Os", bg: "#C6643A", fg: "#F4EBDD" } },
              { title: "Kiro Labs", meta: "Web · 2024", tag: "Web", art: { kind: "ui", bg: "#E9E1F7", panel: "#FFFFFF", fg: "#231942", accent: "#7B5CFA", variant: 1 } },
              { title: "Tren del Sur", meta: "Marca · 2023", tag: "Marca", art: { kind: "orbs", bg: "#10151F", colors: ["#3B6EF5", "#9BB4FF", "#F2F0EA"], seed: 6 } },
              { title: "Tessel", meta: "Web · 2023", tag: "Web", art: { kind: "ui", bg: "#CFE3D8", panel: "#FAFAF7", fg: "#14261C", accent: "#2E8B57", variant: 0 } },
            ]}
          />
        </DContainer>
      </DSection>
      <DSection tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Caso de estudio — Cuaderno" title="Bajar el onboarding de 9 pasos a 3." />
          <div className="grid gap-8 md:grid-cols-4">
            {[
              ["Contexto", "Cuaderno ayuda a equipos de inspección a cargar informes en obra. Los equipos nuevos abandonaban antes del primer informe."],
              ["Problema", "El onboarding pedía todo de entrada: roles, plantillas, integraciones, antes de mostrar ningún valor."],
              ["Enfoque", "Llevamos cada configuración al momento en que hacía falta e hicimos que el primer informe fuera el onboarding."],
              ["Resultado", "La activación en la primera semana pasó del 31% al 58% en dos trimestres."],
            ].map(([t, x]) => (
              <div key={t} className="border-t border-d-line pt-5">
                <p className="text-sm opacity-55">{t}</p>
                <p className="mt-3 leading-relaxed">{x}</p>
              </div>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="about">
        <DContainer className="grid gap-12 md:grid-cols-12">
          <div className="aspect-[4/5] overflow-hidden rounded-d md:col-span-4">
            <ArtPortrait bg="#D6D3CB" skin="#E2B999" hair="#2A1D16" cloth="#141414" accent="#BFC4E8" seed={3} />
          </div>
          <div className="md:col-span-7 md:col-start-6">
            <DEyebrow>Sobre mí</DEyebrow>
            <DTitle size="lg" className="mt-5">Doce años haciendo que herramientas difíciles parezcan obvias.</DTitle>
            <p className="mt-6 max-w-xl leading-relaxed opacity-80">Trabajo con equipos de producto en las partes del software que todos evitan: configuración, permisos, reportes. Me gusta la investigación que termina en una decisión y los sistemas de diseño que me sobreviven.</p>
            <ul id="services" className="mt-12 grid gap-px overflow-hidden rounded-d border border-d-line bg-d-line sm:grid-cols-3">
              {["Diseño de producto", "Sistemas de diseño", "Auditorías de UX"].map((s) => (
                <li key={s} className="bg-d-bg p-5">
                  <p className="d-display text-2xl">{s}</p>
                </li>
              ))}
            </ul>
          </div>
        </DContainer>
      </DSection>
      <DSection id="notes" tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Notas" title="Escribo, de vez en cuando." />
          <ul className="border-t border-d-line">
            {[["Los estados vacíos son onboarding", "Oct 2026"], ["En defensa de los dashboards aburridos", "Jul 2026"], ["Permisos y UX, desde cero", "Mar 2026"]].map(([t, d]) => (
              <li key={t} className="flex items-baseline justify-between gap-6 border-b border-d-line py-6">
                <span className="d-display text-2xl md:text-3xl">{t}</span>
                <span className="shrink-0 text-sm opacity-55">{d}</span>
              </li>
            ))}
          </ul>
        </DContainer>
      </DSection>
      <DSection id="contact">
        <DContainer>
          <DEyebrow>Contacto</DEyebrow>
          <a href="#contact" className="d-display mt-6 block text-[clamp(2.5rem,1rem+6vw,7rem)] leading-none underline decoration-d-line decoration-2 underline-offset-[0.12em] hover:decoration-current">
            hola@juliaferrari.example
          </a>
          <p className="mt-6 opacity-70">Tomo proyectos desde marzo de 2027 · Desde Buenos Aires, para todo el país.</p>
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="Diseñadora de producto. Software sereno para trabajos complicados."
        columns={[
          { title: "En otros lados", items: ["LinkedIn", "Behance", "Dribbble"] },
          { title: "Descargar", items: ["CV (PDF)"] },
        ]}
        note="© 2026 Julia Ferrari"
      />
    </>
  );
}
