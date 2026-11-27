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
          { label: "Carta", href: "#menu" },
          { label: "Historia", href: "#story" },
          { label: "Eventos", href: "#events" },
          { label: "Cómo llegar", href: "#visit" },
        ]}
        cta={{ label: "Reservar mesa", href: "#book" }}
      />
      <DSection className="pt-10 pb-16 md:pt-14 md:pb-24">
        <DContainer className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-d-line px-4 py-2 text-sm">
              <span className="size-2 rounded-full bg-emerald-600" /> Abierto hoy · 12 a 16 h / 20 a 00 h
            </p>
            <DTitle as="h1" size="xl" className="mt-8">
              Almuerzos largos, cenas <em className="text-d-accent">sin apuro.</em>
            </DTitle>
            <p className="mt-8 max-w-md text-lg leading-relaxed opacity-80">
              Cocina de estación a la leña, vinos naturales y una mesa que es tuya toda la noche. Palermo, desde 2011.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <DButton href="#book" variant="accent">Reservar mesa</DButton>
              <DButton href="#menu" variant="outline">Ver la carta</DButton>
            </div>
          </div>
          <div className="relative lg:col-span-6">
            <div className="aspect-[5/4] overflow-hidden rounded-d">
              <ArtPlate table="#7A3E24" plate="#F4ECDF" food={["#C8692F", "#5E7A3A", "#E9C46A"]} seed={12} />
            </div>
            <div className="absolute -bottom-6 left-4 max-w-[260px] rounded-d bg-d-bg p-5 shadow-xl shadow-black/10 md:-left-8">
              <DEyebrow>Hoy</DEyebrow>
              <p className="d-display mt-2 text-2xl">Trucha a la leña</p>
              <p className="mt-1 text-sm opacity-70">Manteca noisette, alcaparras, limón asado · $ 26.000</p>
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
            <DEyebrow>Nuestra historia</DEyebrow>
            <DTitle size="lg" className="mt-5">Lo mejor de la comida es lo que pasa después.</DTitle>
            <p className="mt-6 max-w-lg leading-relaxed opacity-80">
              La <em>sobremesa</em> es ese rato en que nos quedamos en la mesa después de comer: charlando, riendo, pidiendo otra botella.
              Cocinamos para ese momento: productos de pequeños productores, una carta que cambia con el mercado y nadie que te apure.
            </p>
          </div>
        </DContainer>
      </DSection>
      <DSection id="menu">
        <DContainer>
          <DSectionHead eyebrow="Carta" title="Esta semana en la leña." text="La carta cambia con el mercado. Precios en pesos, servicio de mesa incluido." />
          <MenuBoard
            categories={[
              { id: "entradas", name: "Entradas", items: [
                { name: "Burrata y tomates", desc: "Tomates reliquia, aceite de albahaca, pan de masa madre", price: 14500, tags: ["V"] },
                { name: "Provoleta a la parrilla", desc: "Orégano, ají molido, miel de Entre Ríos", price: 12000, tags: ["V", "GF"] },
                { name: "Empanadas de carne", desc: "Cortada a cuchillo, al horno de barro", price: 4200, tags: [] },
                { name: "Puerros asados", desc: "Romesco, avellanas, hierbas", price: 11000, tags: ["VG", "V", "GF"] },
              ]},
              { id: "principales", name: "Principales", items: [
                { name: "Trucha a la leña", desc: "Manteca noisette, alcaparras, limón asado", price: 26000, tags: ["GF"] },
                { name: "Asado de tira, 12 horas", desc: "Puré de papa ahumada, chimichurri", price: 32000, tags: ["GF"] },
                { name: "Calabaza y farro", desc: "Manteca, salvia, pecorino", price: 19500, tags: ["V"] },
                { name: "Milanesa de hongos", desc: "Apio nabo, echalotes encurtidos", price: 21000, tags: ["VG", "V"] },
              ]},
              { id: "postres", name: "Postres", items: [
                { name: "Flan con dulce de leche", desc: "Crema batida, caramelo quemado", price: 8500, tags: ["V", "GF"] },
                { name: "Chocolate y oliva", desc: "Sal marina, crocante de masa madre", price: 9000, tags: ["VG", "V"] },
              ]},
              { id: "vinos", name: "Vinos", items: [
                { name: "Malbec, Valle de Uco", desc: "Copa — natural, sin filtrar", price: 9500, tags: ["VG", "GF", "V"] },
                { name: "Torrontés, Cafayate", desc: "Copa — floral y fresco", price: 8500, tags: ["VG", "GF", "V"] },
              ]},
            ]}
          />
        </DContainer>
      </DSection>
      <DSection id="book" tone="surface">
        <DContainer className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <DEyebrow>Reservas</DEyebrow>
            <DTitle size="xl" className="mt-5">Guardate un lugar.</DTitle>
            <p className="mt-6 max-w-sm leading-relaxed opacity-80">Mesas de hasta 12 personas online. Para grupos más grandes o eventos privados, escribinos y armamos la noche juntos.</p>
            <p className="mt-8 text-sm opacity-70">O llamanos al +54 11 0000 0000</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <ReservationPicker times={["12:30", "13:15", "14:00", "20:00", "20:45", "21:30", "22:15", "23:00"]} provider="tu sistema de reservas (TheFork, WhatsApp u otro)" />
          </div>
        </DContainer>
      </DSection>
      <DSection id="events">
        <DContainer>
          <DSectionHead eyebrow="Eventos" title="Mesas largas y noches largas." />
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { t: "Noche de vinos naturales", d: "Jueves · 20 h", s: 5, c: ["#6E2F2A", "#D98E4A", "#F2D7A0"] as [string, string, string], tb: "#2A1810" },
              { t: "Domingos de asado", d: "Domingos · 13 h", s: 8, c: ["#B5562E", "#E3B65A", "#7C8F4E"] as [string, string, string], tb: "#7A3E24" },
              { t: "Eventos privados", d: "Hasta 28 personas", s: 15, c: ["#C8692F", "#5E7A3A", "#E9C46A"] as [string, string, string], tb: "#3F4A2E" },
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
            <DTitle size="xl">Vení con hambre.</DTitle>
            <p className="mt-6 opacity-80">Honduras 0000, Palermo · Buenos Aires</p>
            <table className="mt-10 w-full text-left text-[15px]">
              <tbody>
                {[["Lunes", "Cerrado"], ["Mar a jue", "12–16 h · 20–00 h"], ["Vie y sáb", "12–16 h · 20–01 h"], ["Domingo", "12–17 h"]].map(([d, h]) => (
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
        tagline="Cocina de estación, vinos naturales y mesas largas en Palermo, Buenos Aires."
        columns={[
          { title: "Dónde", items: ["Honduras 0000", "Palermo, Buenos Aires"] },
          { title: "Contacto", items: ["hola@sobremesa.example", "+54 11 0000 0000"] },
          { title: "Seguinos", items: ["Instagram", "Newsletter"] },
        ]}
        note="© 2026 Sobremesa"
      />
    </>
  );
}
