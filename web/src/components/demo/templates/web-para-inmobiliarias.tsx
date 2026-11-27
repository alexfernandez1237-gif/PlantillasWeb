import { ArtHouse, ArtPortrait, type ArtSpec } from "../art";
import { DButton, DContainer, DEyebrow, DFooter, DNav, DSection, DSectionHead, DTitle, type DemoTheme } from "../kit";
import { DemoForm, ListingSearch, ListingsBoard, type Listing } from "../interactive";

export const theme: DemoTheme = {
  bg: "#F0EEE8",
  fg: "#1C2823",
  muted: "#5a6660",
  surface: "#E3E1D8",
  line: "rgba(28,40,35,0.13)",
  accent: "#2E5A4C",
  accentFg: "#F3F1EA",
  display: "'DM Serif Display', serif",
  body: "'Manrope', sans-serif",
  radius: "10px",
  displayWeight: 400,
  displayTracking: "-0.02em",
  displayLineHeight: "1",
};

const Brand = () => (
  <span className="d-display flex items-baseline gap-1 text-2xl">
    Domus<span className="text-d-accent">.</span>
  </span>
);

const palettes: Omit<Extract<ArtSpec, { kind: "house" }>, "kind" | "variant">[] = [
  { sky: ["#DCE6E4", "#F1EDE3"], wall: "#EDE7DA", dark: "#2B3A34", glass: "#9DB7B3", ground: "#6E8B6B" },
  { sky: ["#F3D9C2", "#F6EEE4"], wall: "#E9E2D4", dark: "#3B2F2A", glass: "#C9A68A", ground: "#7C8C5C" },
  { sky: ["#CFD8E6", "#EEF0F2"], wall: "#F2F0EB", dark: "#1F2A36", glass: "#8FA6C1", ground: "#56705A" },
  { sky: ["#E6E1D3", "#F3F0E8"], wall: "#D9CFBE", dark: "#30302C", glass: "#A9B4A0", ground: "#8A8F62" },
];

const L = (id: string, title: string, area: string, operation: "buy" | "rent", type: Listing["type"], price: number, beds: number, baths: number, size: number, v: number, tag?: string): Listing => ({
  id, title, area, operation, type, price, beds, baths, size, tag,
  art: { kind: "house", variant: v, ...palettes[v % palettes.length]! },
});

const listings: Listing[] = [
  L("1", "Casa Alameda", "Belgrano", "buy", "House", 690000, 4, 3, 280, 0, "Nueva"),
  L("2", "Torre Parque 12B", "Palermo", "buy", "Apartment", 385000, 3, 2, 124, 3),
  L("3", "Loft Ribera", "San Telmo", "buy", "Loft", 245000, 1, 1, 86, 2),
  L("4", "Casa Jardín", "Núñez", "buy", "House", 520000, 3, 2, 210, 1, "Bajó de precio"),
  L("5", "Plaza 5A", "Recoleta", "buy", "Apartment", 455000, 2, 2, 110, 3),
  L("6", "Estudio Cobre", "Palermo", "buy", "Loft", 198000, 1, 1, 64, 2),
  L("7", "Casa Sauce", "Belgrano", "rent", "House", 2900000, 4, 3, 260, 1),
  L("8", "Torre Río 8C", "Núñez", "rent", "Apartment", 1150000, 2, 1, 78, 3, "Amoblado"),
  L("9", "Loft Fábrica", "San Telmo", "rent", "Loft", 850000, 1, 1, 70, 2),
  L("10", "Parque 3B", "Palermo", "rent", "Apartment", 1400000, 3, 2, 105, 0),
];

const areas = ["Belgrano", "Palermo", "Recoleta", "Núñez", "San Telmo"];

export function Page() {
  return (
    <>
      <DNav
        brand={<Brand />}
        links={[
          { label: "Comprar", href: "#listings" },
          { label: "Alquilar", href: "#listings" },
          { label: "Vender", href: "#sell" },
          { label: "Agentes", href: "#agents" },
        ]}
        cta={{ label: "Pedir tasación", href: "#sell" }}
      />
      <section className="relative bg-[linear-gradient(#D7E1DE,#EFEBE1)]">
        <div className="absolute inset-y-0 right-0 w-full md:w-[72%]">
          <ArtHouse sky={["#D7E1DE", "#EFEBE1"]} wall="#ECE6D8" dark="#24332D" glass="#93AEA9" ground="#5F7E5F" variant={0} />
        </div>
        <div className="absolute inset-y-0 left-0 hidden w-[55%] bg-gradient-to-r from-[#D9E2DF] via-[#D9E2DF]/80 to-transparent md:block" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 to-transparent" />
        <DContainer className="relative flex min-h-[640px] flex-col justify-between py-12 md:min-h-[760px] md:py-16">
          <div className="max-w-2xl">
            <DEyebrow>Inmobiliaria independiente · Buenos Aires</DEyebrow>
            <DTitle as="h1" size="xl" className="mt-6">Encontrá la casa que va con la vida que querés.</DTitle>
          </div>
          <div className="max-w-4xl">
            <ListingSearch areas={areas} />
          </div>
        </DContainer>
      </section>
      <DSection id="listings">
        <DContainer>
          <DSectionHead eyebrow="Propiedades" title="Casas elegidas por gente que vive acá." text="Cada propiedad la visita, la fotografía y la describe uno de nuestros agentes." />
          <ListingsBoard listings={listings} />
        </DContainer>
      </DSection>
      <DSection tone="surface">
        <DContainer className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="aspect-[4/3] overflow-hidden rounded-d lg:col-span-7">
            <ArtHouse variant={2} {...palettes[2]!} />
          </div>
          <div className="lg:col-span-5">
            <DEyebrow>Destacada</DEyebrow>
            <DTitle size="lg" className="mt-5">Casa Alameda</DTitle>
            <p className="mt-4 leading-relaxed opacity-80">Una casa moderna de los años 60, restaurada con un nuevo quincho en el jardín y pileta. Calle tranquila, a cinco minutos de las Barrancas.</p>
            <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-d border border-d-line bg-d-line text-sm">
              {[["Precio", "USD 690.000"], ["Superficie", "280 m²"], ["Dormitorios", "4"], ["Lote", "420 m²"], ["Año", "1964 · reciclada en 2025"], ["Expensas", "$ 180.000 / mes"]].map(([k, v]) => (
                <div key={k} className="bg-d-bg p-4">
                  <dt className="opacity-60">{k}</dt>
                  <dd className="mt-1 font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex gap-3">
              <DButton variant="accent" href="#sell">Pedir una visita</DButton>
              <DButton variant="outline" href="#listings">Ver plano</DButton>
            </div>
          </div>
        </DContainer>
      </DSection>
      <DSection id="agents">
        <DContainer>
          <DSectionHead eyebrow="Agentes" title="Tres personas. Todas las calles." />
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              { n: "Clara Ibáñez", r: "Belgrano & Núñez", s: 2, p: ["#C9D3CF", "#E8C6A8", "#2D2620", "#2E5A4C"] },
              { n: "Tomás Rey", r: "Palermo & Recoleta", s: 5, p: ["#D8D1C3", "#C99E7C", "#1C1C1A", "#7A8C6E"] },
              { n: "Lucía Mendez", r: "San Telmo & Centro", s: 8, p: ["#CBD5DF", "#E3B996", "#5A3B26", "#30403A"] },
            ].map((a) => (
              <article key={a.n}>
                <div className="aspect-[4/5] overflow-hidden rounded-d">
                  <ArtPortrait bg={a.p[0]!} skin={a.p[1]!} hair={a.p[2]!} cloth={a.p[3]!} seed={a.s} />
                </div>
                <h3 className="d-display mt-4 text-2xl">{a.n}</h3>
                <p className="text-sm opacity-65">{a.r}</p>
              </article>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="sell" tone="inverse">
        <DContainer className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <DTitle size="xl">¿Cuánto vale tu propiedad?</DTitle>
            <p className="mt-6 max-w-sm opacity-80">Tasación por escrito y sin cargo en 72 horas, basada en ventas recientes de tu cuadra.</p>
          </div>
          <div className="md:col-span-7">
            <DemoForm
              dark
              submitLabel="Pedir tasación"
              fields={[
                { name: "name", label: "Nombre", type: "text", required: true },
                { name: "email", label: "Email", type: "email", required: true },
                { name: "address", label: "Dirección de la propiedad", type: "text", required: true, span: 2 },
                { name: "type", label: "Tipo de propiedad", type: "chips", options: ["Casa", "Departamento", "Loft", "Terreno"] },
                { name: "notes", label: "¿Algo que debamos saber?", type: "textarea" },
              ]}
            />
          </div>
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="Inmobiliaria independiente en Buenos Aires. Compra, venta y alquiler, con menos propiedades y mejor elegidas."
        columns={[
          { title: "Explorá", items: ["En venta", "En alquiler", "Vender", "Agentes"] },
          { title: "Oficina", items: ["Av. del Libertador 0000", "Lun a vie, 9 a 19 h", "Matrícula CUCICBA 0000"] },
          { title: "Contacto", items: ["hola@domus.example", "+54 11 0000 0000"] },
        ]}
        note="© 2026 Domus Propiedades"
      />
    </>
  );
}
