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

const AMBER = { name: "Vidrio ámbar", hex: "#B8743F" };
const ROSE = { name: "Rosa", hex: "#D9A497" };
const CLEAR = { name: "Esmerilado", hex: "#E7DED4" };
const SAGE = { name: "Salvia", hex: "#A8B29A" };

const products: ShopProduct[] = [
  { id: "s1", name: "Sérum Barrera", price: 32000, category: "Barrera", colors: [AMBER], art: bottle("dropper", AMBER.hex, "barrera"), meta: "Ceramidas 3% · 30 ml", tag: "El más vendido (demo)" },
  { id: "s2", name: "Crema Rocío", price: 29000, category: "Hidratación", colors: [CLEAR], art: bottle("jar", CLEAR.hex, "rocío"), meta: "Escualano + péptidos · 50 ml" },
  { id: "s3", name: "Gotas Luz C", price: 36000, category: "Luminosidad", colors: [AMBER], art: bottle("dropper", "#C98A3E", "luz"), meta: "Vitamina C 15% · 30 ml" },
  { id: "s4", name: "Limpiador Suave", price: 19000, category: "Barrera", colors: [ROSE, SAGE], art: bottle("pump", ROSE.hex, "limpia"), meta: "Gel pH 5,5 · 150 ml" },
  { id: "s5", name: "Bruma Hialurónica", price: 21000, category: "Hidratación", colors: [SAGE, CLEAR], art: bottle("pump", SAGE.hex, "bruma"), meta: "3 pesos de ácido hialurónico · 100 ml" },
  { id: "s6", name: "Retinal Noche", price: 42000, category: "Luminosidad", colors: [AMBER], art: bottle("dropper", "#8C5A3A", "noche"), meta: "Retinal 0,1% · 30 ml", tag: "Nuevo" },
  { id: "s7", name: "Protector FPS 50", price: 25000, category: "Barrera", colors: [CLEAR], art: bottle("tube", CLEAR.hex, "fps 50"), meta: "Mineral · 50 ml" },
  { id: "s8", name: "Bálsamo Labial", price: 9500, category: "Hidratación", colors: [ROSE], art: bottle("tube", ROSE.hex, "labios"), meta: "Karité + avena · 15 ml" },
];

export function Page() {
  return (
    <>
      <div className="bg-d-accent py-2 text-center text-xs text-d-accent-fg">Muestras gratis con cada rutina · Envíos a todo el país</div>
      <DNav
        layout="center"
        brand={<Brand />}
        links={[
          { label: "Tienda", href: "#shop" },
          { label: "Rutinas", href: "#routine" },
          { label: "Ingredientes", href: "#ingredients" },
          { label: "Test", href: "#quiz" },
        ]}
        cta={{ label: "Carrito", href: "#shop" }}
      />
      <DSection className="pt-10 md:pt-14">
        <DContainer className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <DEyebrow>Cuidado de la piel · Sin fragancia</DEyebrow>
            <DTitle as="h1" size="xl" className="mt-6">
              Cosmética que se <em className="text-d-accent">explica</em> sola.
            </DTitle>
            <p className="mt-7 max-w-md text-lg leading-relaxed opacity-80">Cada fórmula muestra sus activos, en qué porcentaje y para qué están. Nada que necesite diccionario.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <DButton href="#routine" variant="accent">Comprá la rutina</DButton>
              <DButton href="#quiz" variant="outline">Hacé el test de 30 segundos</DButton>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:col-span-7">
            <div className="aspect-[3/4] overflow-hidden rounded-d"><ArtBottle shape="dropper" glass="#B8743F" label="#F7EFE8" cap="#38251F" bg="#E2C8B8" text="barrera" /></div>
            <div className="mt-16 aspect-[3/4] overflow-hidden rounded-d"><ArtBottle shape="jar" glass="#E7DED4" label="#F7EFE8" cap="#9C4F42" bg="#D9A497" text="rocío" /></div>
          </div>
        </DContainer>
      </DSection>
      <DSection id="shop" tone="surface">
        <DContainer>
          <DSectionHead eyebrow="Comprá por necesidad" title="Empezá por lo que tu piel necesita." />
          <ShopGrid products={products} categories={["Hidratación", "Luminosidad", "Barrera"]} />
        </DContainer>
      </DSection>
      <DSection id="ingredients">
        <DContainer>
          <DSectionHead eyebrow="Sérum Barrera — qué tiene" title="Tres activos. Nada de relleno." text="La lista INCI completa en cada ficha, desde los metacampos del producto." />
          <div className="grid gap-4 md:grid-cols-3">
            {[["Ceramidas", "3%", "Reconstruyen la barrera que retiene el agua."], ["Niacinamida", "4%", "Calma el enrojecimiento y empareja el tono."], ["Pantenol", "2%", "Suaviza y ayuda a reparar."]].map(([n, p, x]) => (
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
          <DSectionHead eyebrow="Rutinas" title="Cuatro pasos, dos veces por día." />
          <RoutineToggle
            routines={{
              AM: [
                { step: "Limpiar", product: "Limpiador Suave", note: "60 segundos, con agua tibia" },
                { step: "Tratar", product: "Gotas Luz C", note: "3 o 4 gotas sobre la piel seca" },
                { step: "Hidratar", product: "Crema Rocío", note: "Una cantidad del tamaño de una arveja" },
                { step: "Proteger", product: "Protector FPS 50", note: "El largo de dos dedos" },
              ],
              PM: [
                { step: "Limpiar", product: "Limpiador Suave", note: "Doble limpieza si usaste protector" },
                { step: "Tratar", product: "Retinal Noche", note: "Empezá 2 o 3 noches por semana" },
                { step: "Reparar", product: "Sérum Barrera", note: "Presionalo sobre la piel húmeda" },
                { step: "Sellar", product: "Crema Rocío", note: "Una capa más generosa a la noche" },
              ],
            }}
          />
        </DContainer>
      </DSection>
      <DSection id="quiz">
        <DContainer className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <DTitle size="lg">¿No sabés por dónde empezar?</DTitle>
            <p className="mt-5 max-w-sm opacity-75">Dos preguntas, una recomendación. Sin dejar tu email.</p>
          </div>
          <div className="md:col-span-7">
            <MiniQuiz
              questions={[
                { q: "¿Qué es lo que más te molesta?", options: [{ label: "Tirantez o descamación", value: "dry" }, { label: "Piel opaca o tono desparejo", value: "dull" }, { label: "Enrojecimiento o sensibilidad", value: "sensitive" }, { label: "Granitos", value: "oily" }] },
                { q: "¿Cómo sentís la piel al mediodía?", options: [{ label: "Tirante", value: "a" }, { label: "Cómoda", value: "b" }, { label: "Con brillo", value: "c" }, { label: "Depende", value: "d" }] },
              ]}
              results={{
                dry: { name: "Crema Rocío + Sérum Barrera", text: "Reponen lípidos y retienen el agua: las dos cosas que le faltan a la piel seca." },
                dull: { name: "Gotas Luz C", text: "Vitamina C a la mañana para dar luz, y protector solar para mantener el resultado." },
                sensitive: { name: "Sérum Barrera", text: "Ceramidas y niacinamida para calmar y reconstruir, sin fragancia." },
                oily: { name: "Limpiador Suave + Retinal Noche", text: "Una limpieza suave y un retinal de inicio gradual para mantener los poros limpios." },
              }}
            />
          </div>
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="Cuidado de la piel sin fragancia, con cada porcentaje en la etiqueta."
        columns={[
          { title: "Tienda", items: ["Hidratación", "Luminosidad", "Barrera", "Rutinas"] },
          { title: "Ayuda", items: ["Envíos", "Cambios", "Contacto"] },
        ]}
        note="© 2026 Ritual Skin"
      />
    </>
  );
}
