import { ArtBottle, type ArtSpec } from "../art";
import { DButton, DContainer, DEyebrow, DFooter, DNav, DSection, DSectionHead, DTitle, type DemoTheme } from "../kit";
import { MiniQuiz, RoutineToggle, ShopGrid, type ShopProduct } from "../interactive";

export const theme: DemoTheme = {
  bg: "#F3EAE3",
  fg: "#38251F",
  muted: "#7a6259",
  surface: "#EADBD0",
  line: "rgba(56,37,31,0.13)",
  accent: "#9C4F42",
  accentFg: "#FBF5F0",
  display: "'Bodoni Moda', serif",
  body: "'Manrope', sans-serif",
  radius: "22px",
  displayWeight: 500,
  displayTracking: "-0.025em",
  displayLineHeight: "1",
};

const Brand = () => <span className="d-display text-2xl italic">Ritual</span>;
const bottle = (shape: "dropper" | "jar" | "tube" | "pump", glass: string, text: string, bg = "#E6D5C8"): ArtSpec => ({
  kind: "bottle",
  shape,
  glass,
  label: "#F7EFE8",
  cap: "#38251F",
  bg,
  text,
});

const AMBER = { name: "Amber glass", hex: "#B8743F" };
const ROSE = { name: "Rose", hex: "#D9A497" };
const CLEAR = { name: "Frosted", hex: "#E7DED4" };
const SAGE = { name: "Sage", hex: "#A8B29A" };

const products: ShopProduct[] = [
  { id: "s1", name: "Barrier Serum", price: 42, category: "Barrier", colors: [AMBER], art: bottle("dropper", AMBER.hex, "barrier"), meta: "Ceramides 3% · 30 ml", tag: "Bestseller (demo)" },
  { id: "s2", name: "Dew Cream", price: 38, category: "Hydration", colors: [CLEAR], art: bottle("jar", CLEAR.hex, "dew"), meta: "Squalane + peptides · 50 ml" },
  { id: "s3", name: "C-Glow Drops", price: 46, category: "Radiance", colors: [AMBER], art: bottle("dropper", "#C98A3E", "glow"), meta: "Vitamin C 15% · 30 ml" },
  { id: "s4", name: "Soft Cleanser", price: 26, category: "Barrier", colors: [ROSE, SAGE], art: bottle("pump", ROSE.hex, "clean"), meta: "pH 5.5 gel · 150 ml" },
  { id: "s5", name: "Hyaluronic Mist", price: 28, category: "Hydration", colors: [SAGE, CLEAR], art: bottle("pump", SAGE.hex, "mist"), meta: "3 weights HA · 100 ml" },
  { id: "s6", name: "Night Retinal", price: 54, category: "Radiance", colors: [AMBER], art: bottle("dropper", "#8C5A3A", "night"), meta: "Retinal 0.1% · 30 ml", tag: "New" },
  { id: "s7", name: "Daily SPF 50", price: 32, category: "Barrier", colors: [CLEAR], art: bottle("tube", CLEAR.hex, "spf"), meta: "Mineral · 50 ml" },
  { id: "s8", name: "Lip Balm", price: 14, category: "Hydration", colors: [ROSE], art: bottle("tube", ROSE.hex, "lip"), meta: "Shea + oat · 15 ml" },
];

export function Page() {
  return (
    <>
      <div className="bg-d-accent py-2 text-center text-xs text-d-accent-fg">Free samples with every routine · Carbon-neutral shipping</div>
      <DNav
        layout="center"
        brand={<Brand />}
        links={[
          { label: "Shop", href: "#shop" },
          { label: "Routines", href: "#routine" },
          { label: "Ingredients", href: "#ingredients" },
          { label: "Quiz", href: "#quiz" },
        ]}
        cta={{ label: "Bag", href: "#shop" }}
      />
      <DSection className="pt-10 md:pt-14">
        <DContainer className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <DEyebrow>Clinical skincare · Fragrance-free</DEyebrow>
            <DTitle as="h1" size="xl" className="mt-6">
              Skincare that <em className="text-d-accent">explains</em> itself.
            </DTitle>
            <p className="mt-7 max-w-md text-lg leading-relaxed opacity-80">Every formula lists its actives, their percentages and why they're there. Nothing you need a dictionary for.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <DButton href="#routine" variant="accent">Shop the routine</DButton>
              <DButton href="#quiz" variant="outline">Take the 30-second quiz</DButton>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:col-span-7">
            <div className="aspect-[3/4] overflow-hidden rounded-d"><ArtBottle shape="dropper" glass="#B8743F" label="#F7EFE8" cap="#38251F" bg="#E2C8B8" text="barrier" /></div>
            <div className="mt-16 aspect-[3/4] overflow-hidden rounded-d"><ArtBottle shape="jar" glass="#E7DED4" label="#F7EFE8" cap="#9C4F42" bg="#D9A497" text="dew" /></div>
          </div>
        </DContainer>
      </DSection>
      <DSection id="shop" tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Shop by concern" title="Start with what your skin needs." />
          <ShopGrid products={products} categories={["Hydration", "Radiance", "Barrier"]} />
        </DContainer>
      </DSection>
      <DSection id="ingredients">
        <DContainer>
          <DSectionHead eyebrow="Barrier Serum — what's inside" title="Three actives. Zero filler." text="Full INCI list on every product page, sourced from product metafields in the theme." />
          <div className="grid gap-4 md:grid-cols-3">
            {[["Ceramides", "3%", "Rebuild the lipid barrier that keeps water in."], ["Niacinamide", "4%", "Calms redness and evens tone."], ["Panthenol", "2%", "Soothes and supports repair."]].map(([n, p, x]) => (
              <article key={n} className="rounded-d border border-d-line p-7">
                <p className="d-display text-6xl text-d-accent">{p}</p>
                <h3 className="d-display mt-6 text-3xl">{n}</h3>
                <p className="mt-3 opacity-75">{x}</p>
              </article>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="routine" tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Routines" title="Four steps, twice a day." />
          <RoutineToggle
            routines={{
              AM: [
                { step: "Cleanse", product: "Soft Cleanser", note: "60 seconds, lukewarm water" },
                { step: "Treat", product: "C-Glow Drops", note: "3–4 drops on dry skin" },
                { step: "Hydrate", product: "Dew Cream", note: "A pea-sized amount" },
                { step: "Protect", product: "Daily SPF 50", note: "Two finger lengths" },
              ],
              PM: [
                { step: "Cleanse", product: "Soft Cleanser", note: "Double cleanse if wearing SPF" },
                { step: "Treat", product: "Night Retinal", note: "Start 2–3 nights a week" },
                { step: "Repair", product: "Barrier Serum", note: "Press in while damp" },
                { step: "Seal", product: "Dew Cream", note: "Thicker layer at night" },
              ],
            }}
          />
        </DContainer>
      </DSection>
      <DSection id="quiz">
        <DContainer className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <DTitle size="lg">Not sure where to start?</DTitle>
            <p className="mt-5 max-w-sm opacity-75">Two questions, one recommendation. No email required.</p>
          </div>
          <div className="md:col-span-7">
            <MiniQuiz
              questions={[
                { q: "What bothers you most?", options: [{ label: "Tightness or flaking", value: "dry" }, { label: "Dullness or uneven tone", value: "dull" }, { label: "Redness or sensitivity", value: "sensitive" }, { label: "Breakouts", value: "oily" }] },
                { q: "How does your skin feel by midday?", options: [{ label: "Tight", value: "a" }, { label: "Comfortable", value: "b" }, { label: "Shiny", value: "c" }, { label: "It depends", value: "d" }] },
              ]}
              results={{
                dry: { name: "Dew Cream + Barrier Serum", text: "Replenish lipids and lock in water — the two things dry skin is missing." },
                dull: { name: "C-Glow Drops", text: "Vitamin C in the morning for brightness, SPF to keep the results." },
                sensitive: { name: "Barrier Serum", text: "Ceramides and niacinamide to calm and rebuild, without fragrance." },
                oily: { name: "Soft Cleanser + Night Retinal", text: "Gentle cleansing and a slow-start retinal to keep pores clear." },
              }}
            />
          </div>
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="Clinical, fragrance-free skincare with every percentage on the label."
        columns={[
          { title: "Shop", items: ["Hydration", "Radiance", "Barrier", "Routines"] },
          { title: "Help", items: ["Shipping", "Returns", "Contact"] },
        ]}
        note="© 2026 Ritual Skin"
      />
    </>
  );
}
