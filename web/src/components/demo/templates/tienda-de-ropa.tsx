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

const Brand = () => <span className="d-display text-3xl tracking-wide">Nocturno</span>;
const light = (c: string) => c === "#F1EFE8" || c === "#E1FF00" || c === "#C9C3B4";
const garment = (type: "tee" | "hoodie" | "cap" | "pants", color: string, print?: string, bg = "#DADAD5"): ArtSpec => ({
  kind: "garment",
  garment: type,
  color,
  bg,
  print,
  printColor: light(color) ? "#0B0B0B" : "#F1EFE8",
});

const BLACK = { name: "Negro", hex: "#141414" };
const BONE = { name: "Hueso", hex: "#F1EFE8" };
const OLIVE = { name: "Oliva", hex: "#4B5136" };
const VOLT = { name: "Flúor", hex: "#E1FF00" };
const STONE = { name: "Piedra", hex: "#C9C3B4" };
const NAVY = { name: "Azul marino", hex: "#1D2740" };

const products: ShopProduct[] = [
  { id: "h1", name: "Buzo Después de Hora", price: 89000, category: "Buzos", colors: [BLACK, OLIVE, BONE], art: garment("hoodie", BLACK.hex, "NOCTURNO"), tag: "Drop 07" },
  { id: "t1", name: "Remera Señal", price: 34000, category: "Remeras", colors: [BONE, BLACK, VOLT], art: garment("tee", BONE.hex, "07"), tag: "Nuevo" },
  { id: "c1", name: "Gorra Turno Noche", price: 29000, category: "Gorras", colors: [BLACK, STONE, NAVY], art: garment("cap", BLACK.hex, "N") },
  { id: "p1", name: "Cargo 02", price: 98000, category: "Pantalones", colors: [OLIVE, BLACK, STONE], art: garment("pants", OLIVE.hex) },
  { id: "t2", name: "Remera Estática", price: 36000, category: "Remeras", colors: [BLACK, NAVY], art: garment("tee", BLACK.hex, "ESTÁTICA") },
  { id: "h2", name: "Buzo con Cierre", price: 99000, category: "Buzos", colors: [STONE, BLACK], art: garment("hoodie", STONE.hex), tag: "Drop 07" },
  { id: "c2", name: "Gorra Logo", price: 27000, category: "Gorras", colors: [VOLT, BLACK], art: garment("cap", VOLT.hex, "N") },
  { id: "p2", name: "Jogging", price: 72000, category: "Pantalones", colors: [BLACK, NAVY], art: garment("pants", BLACK.hex) },
];

export function Page() {
  return (
    <>
      <div className="overflow-hidden bg-d-fg py-2 text-xs text-d-bg">
        <div className="flex w-max animate-marquee gap-12 whitespace-nowrap">
          {Array.from({ length: 2 }).flatMap((_, k) =>
            ["Drop 07 — Después de hora — sale el viernes a las 18", "Envío gratis desde $ 150.000", "Envíos a todo el país", "3 cuotas sin interés"].map((t) => (
              <span key={t + k} className="uppercase tracking-[0.18em]">✦ {t}</span>
            )),
          )}
        </div>
      </div>
      <DNav
        brand={<Brand />}
        links={[
          { label: "Tienda", href: "#shop" },
          { label: "Drop 07", href: "#drop" },
          { label: "Lookbook", href: "#lookbook" },
          { label: "Nosotros", href: "#about" },
        ]}
        cta={{ label: "Carrito", href: "#shop" }}
      />
      <section id="drop" className="border-b border-d-line">
        <DContainer className="grid gap-8 py-10 md:py-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <DEyebrow>Temporada 03 · Drop 07</DEyebrow>
            <DTitle as="h1" size="hero" className="mt-6 text-[clamp(4.5rem,2rem+11vw,13rem)]">
              Después<br />de hora
            </DTitle>
            <p className="mt-6 max-w-sm text-sm leading-relaxed opacity-75">Algodón pesado, teñido en prenda y en tandas chicas. 300 unidades por color, sin reposiciones.</p>
            <Countdown weekday={5} hour={18} className="mt-8" />
            <div className="mt-8 flex flex-wrap gap-3">
              <DButton href="#notify" variant="accent">Avisame</DButton>
              <DButton href="#shop" variant="outline">Ver la tienda</DButton>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 lg:col-span-6">
            <div className="col-span-2 aspect-[16/10] overflow-hidden"><ArtGarment garment="hoodie" color="#141414" bg="#E1FF00" print="NOCTURNO" /></div>
            <div className="aspect-square overflow-hidden"><ArtGarment garment="tee" color="#F1EFE8" bg="#C9C3B4" print="07" printColor="#0B0B0B" /></div>
            <div className="aspect-square overflow-hidden"><ArtGarment garment="cap" color="#141414" bg="#DADAD5" print="N" /></div>
          </div>
        </DContainer>
      </section>
      <DMarquee items={["Nocturno", "✦", "Después de hora", "✦", "Drop 07", "✦", "Tandas chicas", "✦"]} className="bg-d-accent text-d-accent-fg" />
      <DSection id="shop">
        <DContainer>
          <DSectionHead eyebrow="Tienda" title="Colección actual." text="Precios finales en pesos. Hasta 3 cuotas sin interés." />
          <ShopGrid products={products} categories={["Remeras", "Buzos", "Gorras", "Pantalones"]} />
        </DContainer>
      </DSection>
      <DSection id="lookbook" tone="inverse">
        <DContainer>
          <DSectionHead eyebrow="Lookbook" title="Fotografiado a las 3 de la mañana." />
          <div className="grid gap-2 md:grid-cols-12">
            <div className="aspect-[4/5] overflow-hidden md:col-span-7"><ArtGarment garment="hoodie" color="#4B5136" bg="#1A1A1A" print="DE NOCHE" /></div>
            <div className="grid gap-2 md:col-span-5">
              <div className="aspect-[4/3] overflow-hidden"><ArtGarment garment="tee" color="#141414" bg="#E1FF00" print="ESTÁTICA" /></div>
              <div className="aspect-[4/3] overflow-hidden"><ArtGarment garment="pants" color="#C9C3B4" bg="#2A2A2A" /></div>
            </div>
          </div>
        </DContainer>
      </DSection>
      <DSection id="about">
        <DContainer className="grid gap-10 md:grid-cols-12">
          <DEyebrow className="md:col-span-3">Nosotros</DEyebrow>
          <p className="d-display text-4xl md:col-span-9 md:text-6xl">Ropa para las horas en que la ciudad se calla. Diseñada en Buenos Aires, hecha en tandas chicas.</p>
        </DContainer>
      </DSection>
      <DSection id="notify" tone="surface">
        <DContainer className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <DTitle size="xl">Enterate primero.</DTitle>
            <p className="mt-4 text-sm opacity-70">Los lanzamientos le llegan a la lista 24 horas antes.</p>
          </div>
          <div className="md:col-span-6">
            <DemoForm submitLabel="Suscribirme" provider="tu herramienta de email marketing" fields={[{ name: "email", label: "Email", type: "email", required: true, span: 2 }]} />
          </div>
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="Streetwear en tandas chicas. Lanzamientos, no temporadas."
        columns={[
          { title: "Tienda", items: ["Remeras", "Buzos", "Gorras", "Pantalones"] },
          { title: "Ayuda", items: ["Envíos", "Cambios", "Guía de talles", "Contacto"] },
        ]}
        note="© 2026 Nocturno"
        big="Nocturno"
      />
    </>
  );
}
