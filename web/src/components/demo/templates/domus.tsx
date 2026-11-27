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
  L("1", "Casa Alameda", "Belgrano", "buy", "House", 690000, 4, 3, 280, 0, "New"),
  L("2", "Torre Parque 12B", "Palermo", "buy", "Apartment", 385000, 3, 2, 124, 3),
  L("3", "Loft Ribera", "San Telmo", "buy", "Loft", 245000, 1, 1, 86, 2),
  L("4", "Casa Jardín", "Núñez", "buy", "House", 520000, 3, 2, 210, 1, "Price drop"),
  L("5", "Plaza 5A", "Recoleta", "buy", "Apartment", 455000, 2, 2, 110, 3),
  L("6", "Estudio Cobre", "Palermo", "buy", "Loft", 198000, 1, 1, 64, 2),
  L("7", "Casa Sauce", "Belgrano", "rent", "House", 3900, 4, 3, 260, 1),
  L("8", "Torre Río 8C", "Núñez", "rent", "Apartment", 1850, 2, 1, 78, 3, "Furnished"),
  L("9", "Loft Fábrica", "San Telmo", "rent", "Loft", 1450, 1, 1, 70, 2),
  L("10", "Parque 3B", "Palermo", "rent", "Apartment", 2300, 3, 2, 105, 0),
];

const areas = ["Belgrano", "Palermo", "Recoleta", "Núñez", "San Telmo"];

export function Page() {
  return (
    <>
      <DNav
        brand={<Brand />}
        links={[
          { label: "Buy", href: "#listings" },
          { label: "Rent", href: "#listings" },
          { label: "Sell", href: "#sell" },
          { label: "Agents", href: "#agents" },
        ]}
        cta={{ label: "Book a valuation", href: "#sell" }}
      />
      <section className="relative bg-[linear-gradient(#D7E1DE,#EFEBE1)]">
        <div className="absolute inset-y-0 right-0 w-full md:w-[72%]">
          <ArtHouse sky={["#D7E1DE", "#EFEBE1"]} wall="#ECE6D8" dark="#24332D" glass="#93AEA9" ground="#5F7E5F" variant={0} />
        </div>
        <div className="absolute inset-y-0 left-0 hidden w-[55%] bg-gradient-to-r from-[#D9E2DF] via-[#D9E2DF]/80 to-transparent md:block" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 to-transparent" />
        <DContainer className="relative flex min-h-[640px] flex-col justify-between py-12 md:min-h-[760px] md:py-16">
          <div className="max-w-2xl">
            <DEyebrow>Independent agency · Buenos Aires</DEyebrow>
            <DTitle as="h1" size="xl" className="mt-6">Find the home that fits the life you want.</DTitle>
          </div>
          <div className="max-w-4xl">
            <ListingSearch areas={areas} />
          </div>
        </DContainer>
      </section>
      <DSection id="listings">
        <DContainer>
          <DSectionHead eyebrow="Listings" title="Homes, curated by people who live here." text="Every property is visited, photographed and written up by one of our agents." />
          <ListingsBoard listings={listings} />
        </DContainer>
      </DSection>
      <DSection tone="surface">
        <DContainer className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="aspect-[4/3] overflow-hidden rounded-d lg:col-span-7">
            <ArtHouse variant={2} {...palettes[2]!} />
          </div>
          <div className="lg:col-span-5">
            <DEyebrow>Featured</DEyebrow>
            <DTitle size="lg" className="mt-5">Casa Alameda</DTitle>
            <p className="mt-4 leading-relaxed opacity-80">A 1960s modernist house, restored with a new garden pavilion and a pool. Quiet street, five minutes from Barrancas.</p>
            <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-d border border-d-line bg-d-line text-sm">
              {[["Price", "$690,000"], ["Surface", "280 m²"], ["Bedrooms", "4"], ["Lot", "420 m²"], ["Built", "1964 · renovated 2025"], ["Expenses", "$180 / mo"]].map(([k, v]) => (
                <div key={k} className="bg-d-bg p-4">
                  <dt className="opacity-60">{k}</dt>
                  <dd className="mt-1 font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex gap-3">
              <DButton variant="accent" href="#sell">Request a visit</DButton>
              <DButton variant="outline" href="#listings">Floor plan</DButton>
            </div>
          </div>
        </DContainer>
      </DSection>
      <DSection id="agents">
        <DContainer>
          <DSectionHead eyebrow="Agents" title="Three people. Every street." />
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
            <DTitle size="xl">What is your home worth?</DTitle>
            <p className="mt-6 max-w-sm opacity-80">A free, written valuation within 72 hours, based on recent sales on your street.</p>
          </div>
          <div className="md:col-span-7">
            <DemoForm
              dark
              submitLabel="Request valuation"
              fields={[
                { name: "name", label: "Name", type: "text", required: true },
                { name: "email", label: "Email", type: "email", required: true },
                { name: "address", label: "Property address", type: "text", required: true, span: 2 },
                { name: "type", label: "Property type", type: "chips", options: ["House", "Apartment", "Loft", "Land"] },
                { name: "notes", label: "Anything we should know?", type: "textarea" },
              ]}
            />
          </div>
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="An independent real estate agency in Buenos Aires. Buying, selling and renting — with fewer, better listings."
        columns={[
          { title: "Explore", items: ["For sale", "For rent", "Sell", "Agents"] },
          { title: "Office", items: ["Av. del Libertador 0000", "Mon–Fri 9–19h"] },
          { title: "Contact", items: ["hola@domus.example", "+54 11 0000 0000"] },
        ]}
        note="© 2026 Domus Propiedades"
      />
    </>
  );
}
