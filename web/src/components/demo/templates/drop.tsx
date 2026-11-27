import { ArtGarment, type ArtSpec } from "../art";
import { DButton, DContainer, DEyebrow, DFooter, DMarquee, DNav, DSection, DSectionHead, DTitle, type DemoTheme } from "../kit";
import { Countdown, DemoForm, ShopGrid, type ShopProduct } from "../interactive";

export const theme: DemoTheme = {
  bg: "#EDEDEA",
  fg: "#0B0B0B",
  muted: "#5e5e5b",
  surface: "#E2E2DE",
  line: "rgba(11,11,11,0.14)",
  accent: "#E1FF00",
  accentFg: "#0B0B0B",
  display: "'Anton', sans-serif",
  body: "var(--font-geist-mono), monospace",
  radius: "0px",
  displayWeight: 400,
  displayTransform: "uppercase",
  displayTracking: "0",
  displayLineHeight: "0.88",
};

const Brand = () => <span className="d-display text-3xl tracking-wide">Nocturn</span>;
const light = (c: string) => c === "#F1EFE8" || c === "#E1FF00" || c === "#C9C3B4";
const garment = (type: "tee" | "hoodie" | "cap" | "pants", color: string, print?: string, bg = "#DADAD5"): ArtSpec => ({
  kind: "garment",
  garment: type,
  color,
  bg,
  print,
  printColor: light(color) ? "#0B0B0B" : "#F1EFE8",
});

const BLACK = { name: "Black", hex: "#141414" };
const BONE = { name: "Bone", hex: "#F1EFE8" };
const OLIVE = { name: "Olive", hex: "#4B5136" };
const VOLT = { name: "Volt", hex: "#E1FF00" };
const STONE = { name: "Stone", hex: "#C9C3B4" };
const NAVY = { name: "Navy", hex: "#1D2740" };

const products: ShopProduct[] = [
  { id: "h1", name: "After Hours Hoodie", price: 120, category: "Hoodies", colors: [BLACK, OLIVE, BONE], art: garment("hoodie", BLACK.hex, "NOCTURN"), tag: "Drop 07" },
  { id: "t1", name: "Signal Tee", price: 48, category: "Tees", colors: [BONE, BLACK, VOLT], art: garment("tee", BONE.hex, "07"), tag: "New" },
  { id: "c1", name: "Night Shift Cap", price: 42, category: "Headwear", colors: [BLACK, STONE, NAVY], art: garment("cap", BLACK.hex, "N") },
  { id: "p1", name: "Cargo Pant 02", price: 135, category: "Bottoms", colors: [OLIVE, BLACK, STONE], art: garment("pants", OLIVE.hex) },
  { id: "t2", name: "Static Tee", price: 52, category: "Tees", colors: [BLACK, NAVY], art: garment("tee", BLACK.hex, "STATIC") },
  { id: "h2", name: "Late Zip Hoodie", price: 135, category: "Hoodies", colors: [STONE, BLACK], art: garment("hoodie", STONE.hex), tag: "Drop 07" },
  { id: "c2", name: "Logo Beanie Cap", price: 38, category: "Headwear", colors: [VOLT, BLACK], art: garment("cap", VOLT.hex, "N") },
  { id: "p2", name: "Track Pant", price: 98, category: "Bottoms", colors: [BLACK, NAVY], art: garment("pants", BLACK.hex) },
];

export function Page() {
  return (
    <>
      <div className="overflow-hidden bg-d-fg py-2 text-xs text-d-bg">
        <div className="flex w-max animate-marquee gap-12 whitespace-nowrap">
          {Array.from({ length: 2 }).flatMap((_, k) =>
            ["Drop 07 — After Hours — lands Friday 18:00", "Free shipping over $150", "Worldwide delivery", "Restocks announced by email first"].map((t) => (
              <span key={t + k} className="uppercase tracking-[0.18em]">✦ {t}</span>
            )),
          )}
        </div>
      </div>
      <DNav
        brand={<Brand />}
        links={[
          { label: "Shop", href: "#shop" },
          { label: "Drop 07", href: "#drop" },
          { label: "Lookbook", href: "#lookbook" },
          { label: "About", href: "#about" },
        ]}
        cta={{ label: "Bag", href: "#shop" }}
      />
      <section id="drop" className="border-b border-d-line">
        <DContainer className="grid gap-8 py-10 md:py-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <DEyebrow>Season 03 · Drop 07</DEyebrow>
            <DTitle as="h1" size="hero" className="mt-6 text-[clamp(4.5rem,2rem+11vw,13rem)]">
              After<br />Hours
            </DTitle>
            <p className="mt-6 max-w-sm text-sm leading-relaxed opacity-75">Heavyweight cotton, garment-dyed in small batches. 300 pieces per colorway, no restocks.</p>
            <Countdown weekday={5} hour={18} className="mt-8" />
            <div className="mt-8 flex flex-wrap gap-3">
              <DButton href="#notify" variant="accent">Notify me</DButton>
              <DButton href="#shop" variant="outline">Shop current</DButton>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 lg:col-span-6">
            <div className="col-span-2 aspect-[16/10] overflow-hidden"><ArtGarment garment="hoodie" color="#141414" bg="#E1FF00" print="NOCTURN" /></div>
            <div className="aspect-square overflow-hidden"><ArtGarment garment="tee" color="#F1EFE8" bg="#C9C3B4" print="07" printColor="#0B0B0B" /></div>
            <div className="aspect-square overflow-hidden"><ArtGarment garment="cap" color="#141414" bg="#DADAD5" print="N" /></div>
          </div>
        </DContainer>
      </section>
      <DMarquee items={["Nocturn", "✦", "After Hours", "✦", "Drop 07", "✦", "Small batch", "✦"]} className="bg-d-accent text-d-accent-fg" />
      <DSection id="shop">
        <DContainer>
          <DSectionHead eyebrow="Shop" title="Current collection." text="Prices in USD. Duties calculated at checkout." />
          <ShopGrid products={products} categories={["Tees", "Hoodies", "Headwear", "Bottoms"]} />
        </DContainer>
      </DSection>
      <DSection id="lookbook" tone="inverse">
        <DContainer>
          <DSectionHead eyebrow="Lookbook" title="Shot at 3 a.m." />
          <div className="grid gap-2 md:grid-cols-12">
            <div className="aspect-[4/5] overflow-hidden md:col-span-7"><ArtGarment garment="hoodie" color="#4B5136" bg="#1A1A1A" print="AFTER HOURS" /></div>
            <div className="grid gap-2 md:col-span-5">
              <div className="aspect-[4/3] overflow-hidden"><ArtGarment garment="tee" color="#141414" bg="#E1FF00" print="STATIC" /></div>
              <div className="aspect-[4/3] overflow-hidden"><ArtGarment garment="pants" color="#C9C3B4" bg="#2A2A2A" /></div>
            </div>
          </div>
        </DContainer>
      </DSection>
      <DSection id="about">
        <DContainer className="grid gap-10 md:grid-cols-12">
          <DEyebrow className="md:col-span-3">About</DEyebrow>
          <p className="d-display text-4xl md:col-span-9 md:text-6xl">Clothes for the hours after the city goes quiet. Designed in Buenos Aires, made in small runs.</p>
        </DContainer>
      </DSection>
      <DSection id="notify" tone="surface">
        <DContainer className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <DTitle size="xl">First to know.</DTitle>
            <p className="mt-4 text-sm opacity-70">Drops and restocks go to the list 24 hours early.</p>
          </div>
          <div className="md:col-span-6">
            <DemoForm submitLabel="Subscribe" provider="Klaviyo or Shopify Email" fields={[{ name: "email", label: "Email", type: "email", required: true, span: 2 }]} />
          </div>
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="Streetwear in small batches. Drops, not seasons."
        columns={[
          { title: "Shop", items: ["Tees", "Hoodies", "Headwear", "Bottoms"] },
          { title: "Help", items: ["Shipping", "Returns", "Size guide", "Contact"] },
        ]}
        note="© 2026 Nocturn"
        big="Nocturn"
      />
    </>
  );
}
