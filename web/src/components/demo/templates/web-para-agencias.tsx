import { Art, ArtOrbs, ArtType, ArtUI } from "../art";
import { DButton, DContainer, DEyebrow, DFooter, DMarquee, DNav, DNumbered, DQuote, DSection, DSectionHead, DTitle, type DemoTheme } from "../kit";
import { DemoForm } from "../interactive";

export const theme: DemoTheme = {
  bg: "#ECEAE4",
  fg: "#111113",
  muted: "#5f5e66",
  surface: "#E2DFD7",
  line: "rgba(17,17,19,0.12)",
  accent: "#2F44FF",
  accentFg: "#F4F3EF",
  display: "'Bricolage Grotesque', sans-serif",
  body: "var(--font-geist-sans), sans-serif",
  radius: "14px",
  displayWeight: 600,
  displayTracking: "-0.05em",
  displayLineHeight: "0.9",
};

const Brand = () => (
  <span className="d-display flex items-center gap-2 text-2xl">
    <span className="size-3 rounded-full bg-d-accent" /> Norte
  </span>
);

const cases = [
  { title: "Halden", meta: "Identidad · Web", result: "+38% de consultas calificadas", art: <ArtType text="Hd" bg="#1A1B4B" fg="#F0EDE6" accent="#2F44FF" /> },
  { title: "Kiro Labs", meta: "Sitio de producto", result: "2,4× pedidos de demo", art: <ArtUI bg="#D9D5CB" panel="#F7F5F0" fg="#111113" accent="#2F44FF" variant={0} /> },
  { title: "Ossa Café", meta: "Sistema de marca", result: "12 locales renovados", art: <ArtOrbs bg="#2B1D14" colors={["#E07A3F", "#F2C48D", "#8A4B2A"]} seed={4} /> },
  { title: "Verve Salud", meta: "Plataforma web", result: "−41% de rebote", art: <ArtUI bg="#1F2B3A" panel="#F2F1EC" fg="#1F2B3A" accent="#5DD3B6" variant={2} /> },
];

export function Page() {
  return (
    <>
      <DNav
        brand={<Brand />}
        links={[
          { label: "Trabajos", href: "#work" },
          { label: "Servicios", href: "#services" },
          { label: "Paquetes", href: "#packages" },
          { label: "Estudio", href: "#process" },
        ]}
        cta={{ label: "Empezar un proyecto", href: "#brief" }}
      />
      <DSection className="pt-12 pb-14 md:pt-16 md:pb-20">
        <DContainer>
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-emerald-500" /> Tomando proyectos para marzo 2027
            </span>
            <span className="opacity-60">Marca · Web · Motion — Buenos Aires / Córdoba</span>
          </div>
          <DTitle as="h1" size="hero" className="mt-10 max-w-[13ch] md:mt-14">
            Creamos marcas que <span className="text-d-accent">mueven</span> mercados.
          </DTitle>
          <div className="mt-12 grid gap-10 md:mt-16 md:grid-cols-12 md:items-end">
            <p className="max-w-sm text-[17px] leading-relaxed opacity-75 md:col-span-4">
              Norte es un estudio independiente para empresas con ambición. Estrategia, identidad y web como un solo
              sistema, medido por lo que trae.
            </p>
            <div className="flex flex-wrap gap-3 md:col-span-4 lg:flex-nowrap">
              <DButton href="#brief" variant="accent">Empezar un proyecto</DButton>
              <DButton href="#work" variant="outline">Ver trabajos</DButton>
            </div>
            <div className="grid grid-cols-3 gap-2 md:col-span-4">
              {cases.slice(0, 3).map((c) => (
                <div key={c.title} className="aspect-[4/5] overflow-hidden rounded-d">{c.art}</div>
              ))}
            </div>
          </div>
        </DContainer>
      </DSection>
      <DMarquee items={["Halden", "Kiro Labs", "Ossa Café", "Verve Salud", "Altamira", "Nómade", "Lumen", "Cuaderno"]} />
      <DSection id="work">
        <DContainer>
          <DSectionHead eyebrow="Trabajos" title="Primero el resultado. Después el oficio." text="Cada caso arranca con el número que le importaba al cliente y después muestra cómo llegamos." />
          <div className="grid gap-x-6 gap-y-14 md:grid-cols-2">
            {cases.map((c, i) => (
              <a key={c.title} href="#work" className={`group block ${i % 2 === 1 ? "md:mt-24" : ""}`}>
                <div className="aspect-[4/3] overflow-hidden rounded-d">
                  <div className="h-full transition-transform duration-700 group-hover:scale-[1.03]">{c.art}</div>
                </div>
                <div className="mt-5 flex items-baseline justify-between gap-4">
                  <h3 className="d-display text-3xl">{c.title}</h3>
                  <span className="text-sm opacity-60">{c.meta}</span>
                </div>
                <p className="mt-2 text-d-accent">{c.result}</p>
              </a>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="services" tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Servicios" title="Un estudio, un sistema." />
          <DNumbered
            items={[
              { title: "Estrategia de marca", text: "Posicionamiento, nombre y mensajes: las decisiones de las que depende todo lo demás.", meta: "2–4 semanas" },
              { title: "Identidad visual", text: "Logo, tipografía, color y movimiento, documentados como un sistema que tu equipo puede usar.", meta: "4–8 semanas" },
              { title: "Sitios web", text: "Diseño y desarrollo en Framer, con un CMS que maneja tu equipo.", meta: "4–10 semanas" },
              { title: "Contenido y motion", text: "Videos de lanzamiento, sistemas para redes y visuales de producto.", meta: "Mensual" },
            ]}
          />
        </DContainer>
      </DSection>
      <DSection id="packages">
        <DContainer>
          <DSectionHead eyebrow="Paquetes" title="Alcance claro. Precios honestos." text="Paquetes cerrados para los proyectos más comunes. Todo lo demás arranca con un brief." />
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { name: "Sprint", price: "$ 2,8 M", time: "3 semanas", items: ["Taller de posicionamiento", "Guía de mensajes", "Dirección visual"] },
              { name: "Lanzamiento", price: "$ 6,5 M", time: "8 semanas", items: ["Sistema de identidad", "Web en Framer (8 páginas)", "Piezas de lanzamiento"], hl: true },
              { name: "Socio", price: "$ 1,9 M/mes", time: "Mensual", items: ["Equipo de diseño dedicado", "Plan de web y contenido", "Revisiones semanales"] },
            ].map((p) => (
              <article key={p.name} className={`flex flex-col rounded-d p-7 ${p.hl ? "bg-d-fg text-d-bg" : "border border-d-line"}`}>
                <div className="flex items-center justify-between">
                  <h3 className="d-display text-3xl">{p.name}</h3>
                  <span className="text-sm opacity-60">{p.time}</span>
                </div>
                <p className="d-display mt-10 text-5xl">{p.price}</p>
                <ul className="mt-8 flex-1 space-y-3 text-sm">
                  {p.items.map((it) => (
                    <li key={it} className="flex gap-3 border-t border-current/15 pt-3">
                      <span aria-hidden>+</span>
                      {it}
                    </li>
                  ))}
                </ul>
                <a href="#brief" className={`mt-8 flex h-12 items-center justify-center rounded-d ${p.hl ? "bg-d-accent text-d-accent-fg" : "bg-d-fg text-d-bg"}`}>
                  Elegir {p.name}
                </a>
              </article>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="process" tone="inverse">
        <DContainer>
          <DEyebrow>Cómo trabajamos</DEyebrow>
          <div className="mt-10 grid gap-10 md:grid-cols-4">
            {["Brief y diagnóstico", "Estrategia", "Sistema de diseño", "Desarrollo y lanzamiento"].map((s, i) => (
              <div key={s} className="border-t border-current/20 pt-6">
                <span className="text-sm opacity-60">0{i + 1}</span>
                <h3 className="d-display mt-4 text-3xl">{s}</h3>
              </div>
            ))}
          </div>
          <div className="mt-24">
            <DQuote quote="No solo rediseñaron la web: cambiaron cómo vendemos. La página de paquetes cierra ventas sola." name="Cliente de ejemplo" role="Director, empresa ficticia" />
          </div>
        </DContainer>
      </DSection>
      <DSection id="brief">
        <DContainer className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <DTitle size="xl">Contanos tu proyecto.</DTitle>
            <p className="mt-6 max-w-sm opacity-75">Cuatro preguntas, dos minutos. Te respondemos en un día hábil con los próximos pasos, o con una recomendación si no somos el estudio indicado.</p>
            <div className="mt-10 aspect-video overflow-hidden rounded-d">
              <Art kind="orbs" bg="#1A1B4B" colors={["#2F44FF", "#9AA6FF", "#F0EDE6"]} seed={9} />
            </div>
          </div>
          <div className="md:col-span-7">
            <DemoForm
              submitLabel="Enviar brief"
              fields={[
                { name: "name", label: "Nombre", type: "text", required: true },
                { name: "email", label: "Email laboral", type: "email", required: true },
                { name: "type", label: "Tipo de proyecto", type: "chips", options: ["Marca", "Web", "Marca + Web", "Mensual"] },
                { name: "budget", label: "Presupuesto", type: "chips", options: ["< $ 2 M", "$ 2–5 M", "$ 5–10 M", "$ 10 M+"] },
                { name: "timeline", label: "Plazo", type: "select", options: ["Lo antes posible", "1–3 meses", "3–6 meses", "Explorando"], placeholder: "¿Cuándo querés lanzar?" },
                { name: "company", label: "Empresa", type: "text" },
                { name: "details", label: "¿Qué tenemos que saber?", type: "textarea" },
              ]}
            />
          </div>
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="Estudio independiente de marca y web. Estrategia, identidad y web como un solo sistema."
        columns={[
          { title: "Estudio", items: ["Trabajos", "Servicios", "Paquetes", "Búsquedas"] },
          { title: "Contacto", items: ["hola@norte.example", "+54 11 0000 0000"] },
          { title: "Social", items: ["Instagram", "LinkedIn", "Dribbble"] },
        ]}
        note="© 2026 Estudio Norte"
        big="Norte"
      />
    </>
  );
}
