import { ArtLandscape } from "../art";
import { DButton, DContainer, DEyebrow, DFooter, DNav, DQuote, DSection, DSectionHead, DTitle, type DemoTheme } from "../kit";
import { DemoForm, FilterGallery } from "../interactive";

export const theme: DemoTheme = {
  bg: "#0E0D0B",
  fg: "#EFE7DA",
  muted: "#a39a8c",
  surface: "#191714",
  line: "rgba(239,231,218,0.14)",
  accent: "#C9A46A",
  accentFg: "#0E0D0B",
  display: "'Cormorant Garamond', serif",
  body: "var(--font-geist-sans), sans-serif",
  radius: "2px",
  displayWeight: 500,
  displayTracking: "-0.015em",
  displayLineHeight: "0.92",
};

const Brand = () => <span className="d-display text-2xl tracking-wide">Luna Ortiz</span>;

const land = (sky: [string, string], sun: string, layers: string[], seed: number, water = false) => ({ kind: "landscape" as const, sky, sun, layers, seed, water });
const face = (bg: string, skin: string, hair: string, cloth: string, seed: number, accent?: string) => ({ kind: "portrait" as const, bg, skin, hair, cloth, seed, accent });

export function Page() {
  return (
    <>
      <div className="absolute inset-x-0 top-0 z-30">
        <DNav
          layout="center"
          className="border-transparent"
          brand={<Brand />}
          links={[
            { label: "Galerías", href: "#galleries" },
            { label: "Videos", href: "#films" },
            { label: "Paquetes", href: "#packages" },
            { label: "Consultas", href: "#inquire" },
          ]}
        />
      </div>
      <section className="relative h-[92vh] min-h-[620px]">
        <div className="absolute inset-0">
          <ArtLandscape sky={["#2C3550", "#E9A76B"]} sun="#FBD9A0" layers={["#4E4058", "#3A2F45", "#231C2B", "#120E16"]} seed={14} water />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/70" />
        <DContainer className="relative flex h-full flex-col items-center justify-end pb-16 text-center md:pb-24">
          <DEyebrow>Bodas · Retratos · Editorial</DEyebrow>
          <DTitle as="h1" size="hero" className="mt-6">
            La luz, <em>quieta.</em>
          </DTitle>
          <div className="mt-10 flex gap-3">
            <DButton href="#galleries" variant="light">Ver galerías</DButton>
            <DButton href="#inquire" variant="outline">Consultar fecha</DButton>
          </div>
        </DContainer>
      </section>
      <DSection>
        <DContainer className="grid gap-10 md:grid-cols-12">
          <DEyebrow className="md:col-span-3">Desde Mendoza, para todo el país</DEyebrow>
          <p className="d-display text-3xl leading-tight md:col-span-8 md:text-5xl">
            Fotografío a las personas como son cuando se olvidan de la cámara: momentos tranquilos, luz real y nada armado que no haga falta.
          </p>
        </DContainer>
      </DSection>
      <DSection id="galleries" className="pt-0">
        <DContainer>
          <FilterGallery
            layout="masonry"
            tags={["Bodas", "Retratos", "Editorial", "Paisaje"]}
            items={[
              { title: "Clara y Juan — Chacras de Coria", meta: "Boda", tag: "Bodas", tall: true, art: land(["#F2C9A0", "#F7E7D3"], "#FFF3DF", ["#B88A6A", "#8E6A52", "#5D4536"], 3) },
              { title: "Estudio, febrero", meta: "Retrato", tag: "Retratos", art: face("#2A2622", "#C99877", "#1B1512", "#463A30", 4, "#5B4A3A") },
              { title: "Edición costa", meta: "Editorial", tag: "Editorial", art: land(["#9FB3C4", "#E6E1D6"], "#F7F2E8", ["#6D7F8E", "#4F5F6C", "#2F3A43"], 8, true) },
              { title: "Cordillera, amanecer", meta: "Paisaje", tag: "Paisaje", tall: true, art: land(["#3B4A6B", "#E8B08A"], "#FCE1BE", ["#59506A", "#3E3850", "#262236"], 21) },
              { title: "Inés", meta: "Retrato", tag: "Retratos", tall: true, art: face("#C7B8A6", "#E0B293", "#3A2A20", "#1F1B18", 7, "#8D7A66") },
              { title: "Sofía y Marcos — Cafayate", meta: "Boda", tag: "Bodas", art: land(["#E9B7A0", "#F5E3D6"], "#FFF0E2", ["#C08A7A", "#93665A", "#5E4039"], 31, true) },
              { title: "Historia del desierto", meta: "Editorial", tag: "Editorial", art: land(["#E6B37E", "#F4DDB8"], "#FFF1D6", ["#C88B57", "#A86E44", "#7A4D2E"], 17) },
              { title: "Ríos", meta: "Retrato", tag: "Retratos", art: face("#3A3F44", "#B88468", "#121010", "#5A6670", 12, "#2A2E33") },
            ]}
          />
        </DContainer>
      </DSection>
      <DSection id="films" tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Videos" title="Películas cortas, editadas como recuerdos." />
          <div className="grid gap-4 md:grid-cols-3">
            {[land(["#1E2535", "#6C5A7A"], "#E8C7D8", ["#3A3450", "#262238", "#141220"], 5), land(["#5C6E7E", "#D8CBB8"], "#F5EADB", ["#475566", "#323D4A", "#1E252E"], 9, true), land(["#7A4A3A", "#E9B48A"], "#FFE1C2", ["#5C3A30", "#3F2822", "#241714"], 11)].map((a, i) => (
              <figure key={i} className="group relative aspect-video overflow-hidden rounded-d">
                <ArtLandscape {...a} />
                <span className="absolute inset-0 grid place-items-center">
                  <span className="grid size-16 place-items-center rounded-full border border-white/50 bg-black/20 text-white backdrop-blur transition-transform group-hover:scale-110" aria-hidden>▶</span>
                </span>
                <figcaption className="absolute bottom-3 left-4 text-sm text-white/90">{["Ana y Leo · 3:12", "Costa · 1:48", "Atlas · 2:30"][i]}</figcaption>
              </figure>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="packages">
        <DContainer>
          <DSectionHead eyebrow="Paquetes" title="Paquetes claros, sin sorpresas." text="Todos incluyen galería online, archivos en alta resolución y autorización de impresión." />
          <div className="grid gap-px overflow-hidden rounded-d border border-d-line bg-d-line md:grid-cols-3">
            {[
              { n: "Civil", p: "$ 950.000", d: ["Hasta 4 horas", "Una locación", "Más de 250 fotos editadas"] },
              { n: "Boda", p: "$ 1.900.000", d: ["Hasta 10 horas", "Segundo fotógrafo", "Más de 600 fotos editadas", "Sesión preboda"] },
              { n: "Historia", p: "$ 2.800.000", d: ["Día completo + cena de bienvenida", "Fotos + video corto", "Álbum impreso"] },
            ].map((k) => (
              <article key={k.n} className="bg-d-bg p-8">
                <h3 className="d-display text-4xl">{k.n}</h3>
                <p className="mt-6 text-2xl text-d-accent">desde {k.p}</p>
                <ul className="mt-8 space-y-2 text-sm opacity-80">{k.d.map((x) => <li key={x}>— {x}</li>)}</ul>
              </article>
            ))}
          </div>
          <div className="mt-24">
            <DQuote quote="Lloramos mirando la galería. Vio momentos que ni sabíamos que habían pasado." name="Pareja de ejemplo" role="Boda en Chacras de Coria (contenido de demostración)" />
          </div>
        </DContainer>
      </DSection>
      <DSection id="inquire" tone="surface">
        <DContainer className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <DTitle size="xl">Consultá tu fecha.</DTitle>
            <p className="mt-6 max-w-sm opacity-75">Tomo una cantidad limitada de bodas por año. Contame de la tuya y te respondo en dos días.</p>
          </div>
          <div className="md:col-span-7">
            <DemoForm
              dark
              submitLabel="Enviar consulta"
              fields={[
                { name: "names", label: "Sus nombres", type: "text", required: true },
                { name: "email", label: "Email", type: "email", required: true },
                { name: "date", label: "Fecha", type: "date" },
                { name: "venue", label: "Lugar", type: "text" },
                { name: "type", label: "Tipo de evento", type: "chips", options: ["Boda", "Civil", "Retrato", "Editorial"] },
                { name: "story", label: "Contame", type: "textarea" },
              ]}
            />
          </div>
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="Fotógrafa de bodas, retratos y producciones editoriales. Mendoza y todo el país."
        columns={[
          { title: "Trabajo", items: ["Galerías", "Videos", "Paquetes"] },
          { title: "Contacto", items: ["hola@lunaortiz.example", "Instagram"] },
        ]}
        note="© 2026 Luna Ortiz"
      />
    </>
  );
}
