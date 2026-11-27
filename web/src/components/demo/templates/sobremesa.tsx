import { ArtMap, ArtPlate } from "../art";
import { DButton, DContainer, DEyebrow, DFooter, DNav, DSection, DSectionHead, DTitle, type DemoTheme } from "../kit";
import { MenuBoard, ReservationPicker } from "../interactive";

export const theme: DemoTheme = {
  bg: "#F2E8D8",
  fg: "#2A1810",
  muted: "#6b5446",
  surface: "#E9DAC3",
  line: "rgba(42,24,16,0.14)",
  accent: "#B4452A",
  accentFg: "#FBF4EA",
  display: "'Fraunces', serif",
  body: "'Manrope', sans-serif",
  radius: "20px",
  displayWeight: 400,
  displayTracking: "-0.03em",
  displayLineHeight: "0.95",
};

const Brand = () => <span className="d-display text-2xl italic">Sobremesa</span>;

export function Page() {
  return (
    <>
      <DNav
        layout="center"
        brand={<Brand />}
        links={[
          { label: "Menu", href: "#menu" },
          { label: "Our story", href: "#story" },
          { label: "Events", href: "#events" },
          { label: "Visit", href: "#visit" },
        ]}
        cta={{ label: "Book a table", href: "#book" }}
      />
      <DSection className="pt-10 pb-16 md:pt-14 md:pb-24">
        <DContainer className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-d-line px-4 py-2 text-sm">
              <span className="size-2 rounded-full bg-emerald-600" /> Open today · 12–16h / 20–00h
            </p>
            <DTitle as="h1" size="xl" className="mt-8">
              Long lunches, <em className="text-d-accent">slow</em> dinners.
            </DTitle>
            <p className="mt-8 max-w-md text-lg leading-relaxed opacity-80">
              Seasonal cooking from the wood fire, natural wines and a table that's yours for the evening. Palermo, since 2011.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <DButton href="#book" variant="accent">Book a table</DButton>
              <DButton href="#menu" variant="outline">See the menu</DButton>
            </div>
          </div>
          <div className="relative lg:col-span-6">
            <div className="aspect-[5/4] overflow-hidden rounded-d">
              <ArtPlate table="#7A3E24" plate="#F4ECDF" food={["#C8692F", "#5E7A3A", "#E9C46A"]} seed={12} />
            </div>
            <div className="absolute -bottom-6 left-4 max-w-[260px] rounded-d bg-d-bg p-5 shadow-xl shadow-black/10 md:-left-8">
              <DEyebrow>Tonight</DEyebrow>
              <p className="d-display mt-2 text-2xl">Wood-fired trout</p>
              <p className="mt-1 text-sm opacity-70">Brown butter, capers, charred lemon · $26</p>
            </div>
          </div>
        </DContainer>
      </DSection>
      <DSection id="story" tone="surface">
        <DContainer className="grid gap-12 md:grid-cols-12 md:items-center">
          <div className="grid grid-cols-2 gap-4 md:col-span-5">
            <div className="aspect-square overflow-hidden rounded-d"><ArtPlate table="#3F4A2E" plate="#EFE6D6" food={["#B5562E", "#E3B65A", "#7C8F4E"]} seed={3} showCutlery={false} /></div>
            <div className="mt-12 aspect-square overflow-hidden rounded-d"><ArtPlate table="#C9B08C" plate="#F7F1E6" food={["#6E2F2A", "#D98E4A", "#F2D7A0"]} seed={21} showCutlery={false} /></div>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <DEyebrow>Our story</DEyebrow>
            <DTitle size="lg" className="mt-5">The best part of the meal is what happens after it.</DTitle>
            <p className="mt-6 max-w-lg leading-relaxed opacity-80">
              In Spanish, <em>sobremesa</em> is the time you stay at the table after eating — talking, laughing, ordering one more bottle.
              We cook for that moment: produce from small farms, a menu that changes with the market, and no one rushing you out.
            </p>
          </div>
        </DContainer>
      </DSection>
      <DSection id="menu">
        <DContainer>
          <DSectionHead eyebrow="Menu" title="This week at the fire." text="Our menu changes with the market. Prices in USD, service not included." />
          <MenuBoard
            categories={[
              { id: "starters", name: "Starters", items: [
                { name: "Burrata & tomatoes", desc: "Heirloom tomatoes, basil oil, toasted sourdough", price: 14, tags: ["V"] },
                { name: "Grilled provoleta", desc: "Oregano, chili flakes, honey from Entre Ríos", price: 12, tags: ["V", "GF"] },
                { name: "Beef empanadas", desc: "Hand-cut, baked in the wood oven", price: 9, tags: [] },
                { name: "Charred leeks", desc: "Romesco, hazelnuts, herbs", price: 11, tags: ["VG", "V", "GF"] },
              ]},
              { id: "mains", name: "Mains", items: [
                { name: "Wood-fired trout", desc: "Brown butter, capers, charred lemon", price: 26, tags: ["GF"] },
                { name: "Short rib, 12 hours", desc: "Smoked potato purée, chimichurri", price: 32, tags: ["GF"] },
                { name: "Squash & farro", desc: "Brown butter, sage, pecorino", price: 21, tags: ["V"] },
                { name: "Mushroom milanesa", desc: "Celeriac, pickled shallots", price: 22, tags: ["VG", "V"] },
              ]},
              { id: "desserts", name: "Desserts", items: [
                { name: "Dulce de leche flan", desc: "Whipped cream, burnt sugar", price: 9, tags: ["V", "GF"] },
                { name: "Chocolate & olive oil", desc: "Sea salt, sourdough crumb", price: 10, tags: ["VG", "V"] },
              ]},
              { id: "wine", name: "Wine", items: [
                { name: "Malbec, Valle de Uco", desc: "Glass / bottle — natural, unfiltered", price: 11, tags: ["VG", "GF", "V"] },
                { name: "Torrontés, Cafayate", desc: "Glass / bottle — floral, bright", price: 10, tags: ["VG", "GF", "V"] },
              ]},
            ]}
          />
        </DContainer>
      </DSection>
      <DSection id="book" tone="surface">
        <DContainer className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <DEyebrow>Reservations</DEyebrow>
            <DTitle size="xl" className="mt-5">Save us a seat.</DTitle>
            <p className="mt-6 max-w-sm leading-relaxed opacity-80">Tables for up to 12 online. For larger groups and private dining, write to us and we'll plan the evening together.</p>
            <p className="mt-8 text-sm opacity-70">Or call +54 11 0000 0000</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <ReservationPicker times={["12:30", "13:15", "14:00", "20:00", "20:45", "21:30", "22:15", "23:00"]} provider="your booking provider (OpenTable, TheFork, Resy…)" />
          </div>
        </DContainer>
      </DSection>
      <DSection id="events">
        <DContainer>
          <DSectionHead eyebrow="Events" title="Long tables & late nights." />
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { t: "Natural wine night", d: "Thursdays · 20h", s: 5, c: ["#6E2F2A", "#D98E4A", "#F2D7A0"] as [string, string, string], tb: "#2A1810" },
              { t: "Asado Sundays", d: "Sundays · 13h", s: 8, c: ["#B5562E", "#E3B65A", "#7C8F4E"] as [string, string, string], tb: "#7A3E24" },
              { t: "Private dining", d: "Up to 28 guests", s: 15, c: ["#C8692F", "#5E7A3A", "#E9C46A"] as [string, string, string], tb: "#3F4A2E" },
            ].map((e) => (
              <article key={e.t}>
                <div className="aspect-[4/3] overflow-hidden rounded-d"><ArtPlate table={e.tb} plate="#F4ECDF" food={e.c} seed={e.s} /></div>
                <h3 className="d-display mt-5 text-3xl">{e.t}</h3>
                <p className="mt-1 opacity-70">{e.d}</p>
              </article>
            ))}
          </div>
        </DContainer>
      </DSection>
      <DSection id="visit" tone="inverse">
        <DContainer className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <DTitle size="xl">Come hungry.</DTitle>
            <p className="mt-6 opacity-80">Honduras 0000, Palermo · Buenos Aires</p>
            <table className="mt-10 w-full text-left text-[15px]">
              <tbody>
                {[["Mon", "Closed"], ["Tue – Thu", "12–16h · 20–00h"], ["Fri – Sat", "12–16h · 20–01h"], ["Sun", "12–17h"]].map(([d, h]) => (
                  <tr key={d} className="border-b border-current/15">
                    <th scope="row" className="py-3 font-normal opacity-70">{d}</th>
                    <td className="py-3 text-right">{h}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="aspect-[4/3] overflow-hidden rounded-d md:col-span-7">
            <ArtMap bg="#3A2418" road="#F2E8D8" block="#4A3022" pin="#E07A3F" />
          </div>
        </DContainer>
      </DSection>
      <DFooter
        brand={<Brand />}
        tagline="Seasonal cooking, natural wine and long tables in Palermo, Buenos Aires."
        columns={[
          { title: "Visit", items: ["Honduras 0000", "Palermo, Buenos Aires"] },
          { title: "Contact", items: ["hola@sobremesa.example", "+54 11 0000 0000"] },
          { title: "Follow", items: ["Instagram", "Newsletter"] },
        ]}
        note="© 2026 Sobremesa"
      />
    </>
  );
}
