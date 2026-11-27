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

const Brand = () => <span className="d-display text-2xl tracking-wide">Lena Ortiz</span>;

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
            { label: "Galleries", href: "#galleries" },
            { label: "Films", href: "#films" },
            { label: "Packages", href: "#packages" },
            { label: "Inquire", href: "#inquire" },
          ]}
        />
      </div>
      <section className="relative h-[92vh] min-h-[620px]">
        <div className="absolute inset-0">
          <ArtLandscape sky={["#2C3550", "#E9A76B"]} sun="#FBD9A0" layers={["#4E4058", "#3A2F45", "#231C2B", "#120E16"]} seed={14} water />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/70" />
        <DContainer className="relative flex h-full flex-col items-center justify-end pb-16 text-center md:pb-24">
          <DEyebrow>Weddings · Portraits · Editorial</DEyebrow>
          <DTitle as="h1" size="hero" className="mt-6">
            Light, <em>held</em> still.
          </DTitle>
          <div className="mt-10 flex gap-3">
            <DButton href="#galleries" variant="light">View galleries</DButton>
            <DButton href="#inquire" variant="outline">Check your date</DButton>
          </div>
        </DContainer>
      </section>
      <DSection>
        <DContainer className="grid gap-10 md:grid-cols-12">
          <DEyebrow className="md:col-span-3">Based in Barcelona, traveling worldwide</DEyebrow>
          <p className="d-display text-3xl leading-tight md:col-span-8 md:text-5xl">
            I photograph people as they are when they forget the camera is there — quiet moments, real light, nothing staged that does not need to be.
          </p>
        </DContainer>
      </DSection>
      <DSection id="galleries" className="pt-0">
        <DContainer>
          <FilterGallery
            layout="masonry"
            tags={["Weddings", "Portraits", "Editorial", "Landscape"]}
            items={[
              { title: "Clara & Joan — Empordà", meta: "Wedding", tag: "Weddings", tall: true, art: land(["#F2C9A0", "#F7E7D3"], "#FFF3DF", ["#B88A6A", "#8E6A52", "#5D4536"], 3) },
              { title: "Studio, February", meta: "Portrait", tag: "Portraits", art: face("#2A2622", "#C99877", "#1B1512", "#463A30", 4, "#5B4A3A") },
              { title: "Coastline issue", meta: "Editorial", tag: "Editorial", art: land(["#9FB3C4", "#E6E1D6"], "#F7F2E8", ["#6D7F8E", "#4F5F6C", "#2F3A43"], 8, true) },
              { title: "Pyrenees, dawn", meta: "Landscape", tag: "Landscape", tall: true, art: land(["#3B4A6B", "#E8B08A"], "#FCE1BE", ["#59506A", "#3E3850", "#262236"], 21) },
              { title: "Inés", meta: "Portrait", tag: "Portraits", tall: true, art: face("#C7B8A6", "#E0B293", "#3A2A20", "#1F1B18", 7, "#8D7A66") },
              { title: "Sofía & Marc — Sitges", meta: "Wedding", tag: "Weddings", art: land(["#E9B7A0", "#F5E3D6"], "#FFF0E2", ["#C08A7A", "#93665A", "#5E4039"], 31, true) },
              { title: "Desert story", meta: "Editorial", tag: "Editorial", art: land(["#E6B37E", "#F4DDB8"], "#FFF1D6", ["#C88B57", "#A86E44", "#7A4D2E"], 17) },
              { title: "Ríos", meta: "Portrait", tag: "Portraits", art: face("#3A3F44", "#B88468", "#121010", "#5A6670", 12, "#2A2E33") },
            ]}
          />
        </DContainer>
      </DSection>
      <DSection id="films" tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Films" title="Short films, cut like memories." />
          <div className="grid gap-4 md:grid-cols-3">
            {[land(["#1E2535", "#6C5A7A"], "#E8C7D8", ["#3A3450", "#262238", "#141220"], 5), land(["#5C6E7E", "#D8CBB8"], "#F5EADB", ["#475566", "#323D4A", "#1E252E"], 9, true), land(["#7A4A3A", "#E9B48A"], "#FFE1C2", ["#5C3A30", "#3F2822", "#241714"], 11)].map((a, i) => (
              <figure key={i} className="group relative aspect-video overflow-hidden rounded-d">
                <ArtLandscape {...a} />
                <span className="absolute inset-0 grid place-items-center">
                  <span className="grid size-16 place-items-center rounded-full border border-white/50 bg-black/20 text-white backdrop-blur transition-transform group-hover:scale-110" aria-hidden>▶</span>
                </span>
                <figcaption className="absolute bottom-3 left-4 text-sm text-white/90">{["Ana & Leo · 3:12", "Coastline · 1:48", "Atlas · 2:30"][i]}</figcaption>
              </figure>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="packages">
        <DContainer>
          <DSectionHead eyebrow="Packages" title="Clear packages, no surprises." text="All packages include an online gallery, high-resolution files and a print release." />
          <div className="grid gap-px overflow-hidden rounded-d border border-d-line bg-d-line md:grid-cols-3">
            {[
              { n: "Elopement", p: "€1,900", d: ["Up to 4 hours", "One location", "250+ edited images"] },
              { n: "Wedding", p: "€3,600", d: ["Up to 10 hours", "Second shooter", "600+ edited images", "Engagement session"] },
              { n: "Story", p: "€5,200", d: ["Full day + welcome dinner", "Photo + short film", "Printed album"] },
            ].map((k) => (
              <article key={k.n} className="bg-d-bg p-8">
                <h3 className="d-display text-4xl">{k.n}</h3>
                <p className="mt-6 text-2xl text-d-accent">from {k.p}</p>
                <ul className="mt-8 space-y-2 text-sm opacity-80">{k.d.map((x) => <li key={x}>— {x}</li>)}</ul>
              </article>
            ))}
          </div>
          <div className="mt-24">
            <DQuote quote="We cried looking at the gallery. She saw moments we didn't even know happened." name="Sample couple" role="Wedding in Empordà (demo content)" />
          </div>
        </DContainer>
      </DSection>
      <DSection id="inquire" tone="surface">
        <DContainer className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <DTitle size="xl">Check your date.</DTitle>
            <p className="mt-6 max-w-sm opacity-75">I take a limited number of weddings each year. Tell me about yours and I'll reply within two days.</p>
          </div>
          <div className="md:col-span-7">
            <DemoForm
              dark
              submitLabel="Send inquiry"
              fields={[
                { name: "names", label: "Your names", type: "text", required: true },
                { name: "email", label: "Email", type: "email", required: true },
                { name: "date", label: "Date", type: "date" },
                { name: "venue", label: "Venue / location", type: "text" },
                { name: "type", label: "Type of event", type: "chips", options: ["Wedding", "Elopement", "Portrait", "Editorial"] },
                { name: "story", label: "Tell me about it", type: "textarea" },
              ]}
            />
          </div>
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="Photographer for weddings, portraits and editorial work. Barcelona and worldwide."
        columns={[
          { title: "Work", items: ["Galleries", "Films", "Packages"] },
          { title: "Contact", items: ["studio@lenaortiz.example", "Instagram"] },
        ]}
        note="© 2026 Lena Ortiz"
      />
    </>
  );
}
