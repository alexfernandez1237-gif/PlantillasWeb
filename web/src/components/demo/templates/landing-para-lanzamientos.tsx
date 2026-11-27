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
          { label: "Funciones", href: "#features" },
          { label: "Privacidad", href: "#faq" },
          { label: "Prensa", href: "#press" },
        ]}
        cta={{ label: "Lista de espera", href: "#waitlist" }}
      />
      <section id="waitlist" className="relative overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-[-20%] h-[900px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(124,156,255,0.28),transparent_60%)]" />
        <DContainer className="relative flex flex-col items-center pt-16 text-center md:pt-24">
          <span className="rounded-full border border-d-line px-4 py-1.5 text-sm opacity-80">Muy pronto · iOS y Android</span>
          <DTitle as="h1" size="xl" className="mt-8 max-w-[16ch]">El tiempo, por fin de tu lado.</DTitle>
          <p className="mt-6 max-w-lg text-lg opacity-75">Lumen es un calendario tranquilo que organiza tu día alrededor de lo importante y protege el resto en silencio.</p>
          <Countdown weekday={5} hour={17} className="mt-10" />
          <div className="mt-10 w-full max-w-md text-left">
            <DemoForm submitLabel="Quiero acceso anticipado" provider="tu herramienta de email marketing (Mailchimp, Brevo…)" fields={[{ name: "email", label: "Email", type: "email", required: true, placeholder: "vos@empresa.com", span: 2 }]} />
          </div>
          <div className="mt-12 aspect-square w-full max-w-[560px]">
            <ArtPhone bg="#070A12" frame="#1A1F2E" screen="#1C2540" fg="#E8ECF6" accent="#7C9CFF" glow="#3B4F9A" />
          </div>
        </DContainer>
      </section>
      <DSection id="features">
        <DContainer className="space-y-24">
          {[
            { t: "Organiza tu día con un toque.", x: "Lumen lee tus compromisos y te propone un plan realista, con pausas incluidas.", v: 0 },
            { t: "Bloques de foco que se defienden solos.", x: "Ninguna reunión cae en tu tiempo de concentración sin preguntarte.", v: 2 },
            { t: "Una semana que se entiende.", x: "Una sola vista para el trabajo, la vida y eso que venís postergando.", v: 1 },
          ].map((f, i) => (
            <div key={f.t} className="grid items-center gap-10 md:grid-cols-2">
              <div className={i % 2 ? "md:order-2" : ""}>
                <DEyebrow>Función 0{i + 1}</DEyebrow>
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
          <DSectionHead eyebrow="Prensa" title="¿Vas a escribir sobre Lumen?" text="Logos, capturas, fotos del equipo y una descripción en un párrafo, en una sola descarga." />
          <div className="grid gap-4 md:grid-cols-3">
            {["Logos e íconos", "Capturas", "Ficha de datos"].map((x) => (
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
          <div className="md:col-span-4"><DTitle size="lg">Antes de que preguntes.</DTitle></div>
          <DFaq
            className="md:col-span-8"
            items={[
              { q: "¿Cuándo sale Lumen?", a: "Las invitaciones de acceso anticipado salen por tandas antes del lanzamiento. Sumate a la lista para recibir la tuya." },
              { q: "¿Funciona con mi calendario?", a: "Sí: los calendarios de Google, iCloud y Outlook se sincronizan en los dos sentidos." },
              { q: "¿Y la privacidad?", a: "Los datos de tu calendario quedan en tus dispositivos y se sincronizan con cifrado de punta a punta." },
              { q: "¿Va a tener un plan gratis?", a: "Sí. La planificación y los bloques de foco son gratis para siempre; las funciones para equipos son pagas." },
            ]}
          />
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="Un calendario tranquilo para gente con la vida llena."
        columns={[
          { title: "Producto", items: ["Funciones", "Lista de espera", "Prensa"] },
          { title: "Empresa", items: ["Nosotros", "Privacidad", "hola@lumen.example"] },
        ]}
        note="© 2026 Lumen Labs"
      />
    </>
  );
}
