"use client";

/**
 * Widgets interactivos de las demos: muestran cómo se comporta cada plantilla.
 * Nada de esto envía datos: los formularios y reservas son explícitamente de demostración
 * y le cuentan al visitante con qué servicio se conecta la plantilla real.
 */
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { cn } from "@/lib/format";
import { Art, type ArtSpec } from "./art";

/* ───────────────────────── Mobile menu ───────────────────────── */
export function DemoMenuToggle({ links, cta }: { links: { label: string; href: string }[]; cta?: { label: string; href: string } }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        onClick={() => setOpen((o) => !o)}
        className="grid size-10 place-items-center rounded-full border border-d-line"
      >
        <span className="relative block h-3 w-4">
          <span className={cn("absolute left-0 h-px w-4 bg-current transition-transform", open ? "top-1.5 rotate-45" : "top-0")} />
          <span className={cn("absolute left-0 h-px w-4 bg-current transition-transform", open ? "top-1.5 -rotate-45" : "top-3")} />
        </span>
      </button>
      {open && (
        <div className="absolute inset-x-0 top-full border-b border-d-line bg-d-bg px-5 pb-6 pt-2 shadow-xl">
          <nav aria-label="Menú móvil" className="flex flex-col">
            {links.map((l) => (
              <a key={l.label} href={l.href} onClick={() => setOpen(false)} className="border-b border-d-line py-4 text-lg">
                {l.label}
              </a>
            ))}
          </nav>
          {cta && (
            <a href={cta.href} onClick={() => setOpen(false)} className="mt-5 flex h-12 items-center justify-center rounded-d bg-d-fg text-d-bg">
              {cta.label}
            </a>
          )}
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── Shared bits ───────────────────────── */
function Pill({ active, onClick, children, className }: { active: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "rounded-full border px-4 py-2 text-sm transition-colors",
        active ? "border-d-fg bg-d-fg text-d-bg" : "border-d-line hover:border-current/50",
        className,
      )}
    >
      {children}
    </button>
  );
}

function DemoNotice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="mt-4 rounded-d border border-dashed border-current/30 px-4 py-3 text-sm opacity-80">
      {children}
    </p>
  );
}

/* ───────────────────────── Restaurant menu ───────────────────────── */
export type Diet = "V" | "VG" | "GF";
const dietLabels: Record<Diet, string> = { V: "Vegetariano", VG: "Vegano", GF: "Sin TACC" };

export function MenuBoard({
  categories,
}: {
  categories: { id: string; name: string; items: { name: string; desc: string; price: number; tags: Diet[] }[] }[];
}) {
  const [active, setActive] = useState(categories[0]?.id ?? "");
  const [diets, setDiets] = useState<Diet[]>([]);
  const category = categories.find((c) => c.id === active) ?? categories[0];
  const items = (category?.items ?? []).filter((it) => diets.every((d) => it.tags.includes(d)));
  return (
    <div>
      <div className="flex flex-col gap-6 border-b border-d-line pb-6 md:flex-row md:items-center md:justify-between">
        <div role="tablist" aria-label="Secciones de la carta" className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c.id}
              role="tab"
              type="button"
              aria-selected={c.id === active}
              onClick={() => setActive(c.id)}
              className={cn(
                "d-display rounded-full px-4 py-2 text-lg transition-colors",
                c.id === active ? "bg-d-fg text-d-bg" : "hover:bg-d-surface",
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm" aria-label="Filtros por dieta">
          <span className="mr-1 opacity-60">Filtrar:</span>
          {(Object.keys(dietLabels) as Diet[]).map((d) => (
            <Pill key={d} active={diets.includes(d)} onClick={() => setDiets((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]))}>
              {dietLabels[d]}
            </Pill>
          ))}
        </div>
      </div>
      <ul role="tabpanel" className="grid gap-x-16 md:grid-cols-2">
        {items.map((it) => (
          <li key={it.name} className="border-b border-d-line py-6">
            <div className="flex items-baseline gap-3">
              <h4 className="d-display text-2xl">{it.name}</h4>
              <span className="mx-1 flex-1 border-b border-dotted border-current/30" aria-hidden />
              <span className="whitespace-nowrap tabular-nums">$ {it.price.toLocaleString("es-AR")}</span>
            </div>
            <p className="mt-2 max-w-md text-[15px] opacity-70">{it.desc}</p>
            {it.tags.length > 0 && (
              <p className="mt-3 flex gap-2">
                {it.tags.map((t) => (
                  <span key={t} className="rounded-full border border-d-line px-2 py-0.5 text-[11px] font-semibold tracking-wide">
                    {dietLabels[t]}
                  </span>
                ))}
              </p>
            )}
          </li>
        ))}
        {items.length === 0 && <li className="py-10 opacity-70">No hay platos con estos filtros en esta sección.</li>}
      </ul>
    </div>
  );
}

/* ───────────────────────── Próximos días (solo en el cliente, evita diferencias con el SSR) ───────────────────────── */
function useNextDays(count: number) {
  const [days, setDays] = useState<{ key: string; label: string; sub: string }[]>([]);
  useEffect(() => {
    const out: { key: string; label: string; sub: string }[] = [];
    const now = new Date();
    for (let i = 0; i < count; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      out.push({
        key: d.toISOString().slice(0, 10),
        label: i === 0 ? "Hoy" : i === 1 ? "Mañana" : d.toLocaleDateString("es-AR", { weekday: "short" }).replace(".", ""),
        sub: d.toLocaleDateString("es-AR", { day: "numeric", month: "short" }).replace(".", ""),
      });
    }
    setDays(out);
  }, [count]);
  return days;
}

/* ───────────────────────── Reservations ───────────────────────── */
export function ReservationPicker({ times, provider }: { times: string[]; provider: string }) {
  const days = useNextDays(7);
  const [party, setParty] = useState(2);
  const [day, setDay] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const selectedDay = day ?? days[0]?.key ?? null;
  return (
    <div className="rounded-d border border-d-line bg-d-bg p-6 md:p-8">
      <div className="flex items-center justify-between">
        <span className="text-sm opacity-70">Personas</span>
        <div className="flex items-center gap-4">
          <button type="button" aria-label="Menos personas" onClick={() => setParty((p) => Math.max(1, p - 1))} className="grid size-9 place-items-center rounded-full border border-d-line">
            −
          </button>
          <span className="d-display w-6 text-center text-2xl tabular-nums" aria-live="polite">
            {party}
          </span>
          <button type="button" aria-label="Más personas" onClick={() => setParty((p) => Math.min(12, p + 1))} className="grid size-9 place-items-center rounded-full border border-d-line">
            +
          </button>
        </div>
      </div>
      <p className="mt-6 text-sm opacity-70">Día</p>
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
        {days.map((d) => (
          <button
            key={d.key}
            type="button"
            aria-pressed={selectedDay === d.key}
            onClick={() => setDay(d.key)}
            className={cn("min-w-[78px] rounded-d border px-3 py-2.5 text-left text-sm", selectedDay === d.key ? "border-d-fg bg-d-fg text-d-bg" : "border-d-line")}
          >
            <span className="block font-medium">{d.label}</span>
            <span className="block text-xs opacity-70">{d.sub}</span>
          </button>
        ))}
      </div>
      <p className="mt-6 text-sm opacity-70">Horario</p>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {times.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={time === t}
            onClick={() => setTime(t)}
            className={cn("rounded-d border py-2.5 text-sm tabular-nums", time === t ? "border-d-accent bg-d-accent text-d-accent-fg" : "border-d-line")}
          >
            {t}
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={!time}
        onClick={() => setSubmitted(true)}
        className="mt-7 h-12 w-full rounded-d bg-d-fg text-d-bg transition-opacity disabled:opacity-40"
      >
        {time ? `Pedir mesa para ${party} a las ${time}` : "Elegí un horario"}
      </button>
      {submitted && (
        <DemoNotice>
          Esto es una demo: no se hizo ninguna reserva. En la plantilla, este paso se conecta con {provider}.
        </DemoNotice>
      )}
    </div>
  );
}

/* ───────────────────────── Barbershop booking ───────────────────────── */
export function BookingPicker({
  services,
  staff,
  provider,
}: {
  services: { name: string; duration: string; price: number }[];
  staff: { name: string; role: string; art: ArtSpec }[];
  provider: string;
}) {
  const days = useNextDays(6);
  const [service, setService] = useState<number | null>(null);
  const [barber, setBarber] = useState<number | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const slots = ["10:00", "10:45", "11:30", "13:15", "15:00", "16:30", "17:15", "18:45"];
  const step = service === null ? 1 : barber === null ? 2 : !day || !time ? 3 : 4;
  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-10 lg:col-span-8">
        <fieldset>
          <legend className="d-display mb-4 text-2xl">1 · Servicio</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {services.map((s, i) => (
              <button
                key={s.name}
                type="button"
                aria-pressed={service === i}
                onClick={() => setService(i)}
                className={cn("flex items-center justify-between rounded-d border px-5 py-4 text-left", service === i ? "border-d-accent bg-d-accent text-d-accent-fg" : "border-d-line hover:border-current/50")}
              >
                <span>
                  <span className="block font-medium">{s.name}</span>
                  <span className="text-sm opacity-70">{s.duration}</span>
                </span>
                <span className="d-display whitespace-nowrap text-2xl">$ {s.price.toLocaleString("es-AR")}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset disabled={service === null} className="transition-opacity disabled:opacity-40">
          <legend className="d-display mb-4 text-2xl">2 · Barbero</legend>
          <div className="grid grid-cols-3 gap-3">
            {staff.map((b, i) => (
              <button key={b.name} type="button" aria-pressed={barber === i} onClick={() => setBarber(i)} className="group text-left">
                <div className={cn("aspect-[4/5] overflow-hidden rounded-d ring-2 transition", barber === i ? "ring-d-accent" : "ring-transparent")}>
                  <Art {...b.art} />
                </div>
                <span className="mt-2 block text-sm font-medium">{b.name}</span>
                <span className="block text-xs opacity-60">{b.role}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset disabled={barber === null} className="transition-opacity disabled:opacity-40">
          <legend className="d-display mb-4 text-2xl">3 · Día y horario</legend>
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {days.map((d) => (
              <button
                key={d.key}
                type="button"
                aria-pressed={day === d.key}
                onClick={() => setDay(d.key)}
                className={cn("min-w-[84px] rounded-d border px-3 py-2.5 text-left text-sm", day === d.key ? "border-d-fg bg-d-fg text-d-bg" : "border-d-line")}
              >
                <span className="block font-medium">{d.label}</span>
                <span className="block text-xs opacity-70">{d.sub}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {slots.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={time === t}
                onClick={() => setTime(t)}
                className={cn("rounded-d border py-2.5 text-sm tabular-nums", time === t ? "border-d-accent bg-d-accent text-d-accent-fg" : "border-d-line")}
              >
                {t}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <aside className="h-fit rounded-d border border-d-line p-6 lg:sticky lg:top-6 lg:col-span-4">
        <p className="text-xs uppercase tracking-[0.16em] opacity-60">Tu turno · paso {Math.min(step, 4)} de 4</p>
        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between gap-4"><dt className="opacity-60">Servicio</dt><dd>{service !== null ? services[service]?.name : "—"}</dd></div>
          <div className="flex justify-between gap-4"><dt className="opacity-60">Barbero</dt><dd>{barber !== null ? staff[barber]?.name : "—"}</dd></div>
          <div className="flex justify-between gap-4"><dt className="opacity-60">Cuándo</dt><dd>{day && time ? `${days.find((d) => d.key === day)?.label} · ${time}` : "—"}</dd></div>
          <div className="flex justify-between gap-4 border-t border-d-line pt-3 text-base"><dt>Total</dt><dd className="d-display text-2xl">{service !== null ? `$ ${services[service]?.price.toLocaleString("es-AR")}` : "—"}</dd></div>
        </dl>
        <button type="button" disabled={step < 4} onClick={() => setSubmitted(true)} className="mt-6 h-12 w-full rounded-d bg-d-accent text-d-accent-fg transition-opacity disabled:opacity-40">
          Confirmar turno
        </button>
        {submitted && <DemoNotice>Esto es una demo: no se reservó ningún turno. La plantilla lo deriva a {provider}.</DemoNotice>}
      </aside>
    </div>
  );
}

/* ───────────────────────── Gym schedule ───────────────────────── */
export function ScheduleBoard({
  days,
  classes,
}: {
  days: string[];
  classes: { day: string; time: string; name: string; type: string; coach: string; level: string; duration: string }[];
}) {
  const types = useMemo(() => ["Todas", ...Array.from(new Set(classes.map((c) => c.type)))], [classes]);
  const [day, setDay] = useState(days[0] ?? "");
  const [type, setType] = useState("Todas");
  const list = classes.filter((c) => c.day === day && (type === "Todas" || c.type === type));
  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div role="tablist" aria-label="Día" className="no-scrollbar flex gap-1 overflow-x-auto">
          {days.map((d) => (
            <button
              key={d}
              role="tab"
              type="button"
              aria-selected={d === day}
              onClick={() => setDay(d)}
              className={cn("d-display min-w-14 rounded-d px-4 py-3 text-xl", d === day ? "bg-d-accent text-d-accent-fg" : "hover:bg-d-surface")}
            >
              {d}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {types.map((t) => (
            <Pill key={t} active={t === type} onClick={() => setType(t)}>
              {t}
            </Pill>
          ))}
        </div>
      </div>
      <ul role="tabpanel" className="mt-8 border-t border-d-line">
        {list.map((c) => (
          <li key={c.day + c.time + c.name} className="grid grid-cols-12 items-center gap-3 border-b border-d-line py-5">
            <span className="col-span-3 tabular-nums opacity-80 md:col-span-2">{c.time}</span>
            <span className="d-display col-span-9 text-2xl md:col-span-4 md:text-3xl">{c.name}</span>
            <span className="col-span-4 text-sm opacity-70 md:col-span-2">{c.duration}</span>
            <span className="col-span-4 text-sm opacity-70 md:col-span-2">{c.coach}</span>
            <span className="col-span-4 justify-self-end md:col-span-2">
              <span className="rounded-full border border-d-line px-3 py-1 text-xs">{c.level}</span>
            </span>
          </li>
        ))}
        {list.length === 0 && <li className="py-10 opacity-70">No hay clases de este tipo el {day}.</li>}
      </ul>
    </div>
  );
}

/* ───────────────────────── Pricing toggle ───────────────────────── */
export function PlanToggle({
  plans,
  cta,
}: {
  plans: { name: string; monthly: number; yearly: number; blurb: string; features: string[]; highlight?: boolean }[];
  cta: string;
}) {
  const [yearly, setYearly] = useState(true);
  return (
    <div>
      <div className="mb-10 inline-flex rounded-full border border-d-line p-1 text-sm" role="group" aria-label="Período de facturación">
        {[false, true].map((y) => (
          <button key={String(y)} type="button" aria-pressed={yearly === y} onClick={() => setYearly(y)} className={cn("rounded-full px-5 py-2", yearly === y && "bg-d-fg text-d-bg")}>
            {y ? "Anual · ahorrá 20%" : "Mensual"}
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p) => (
          <article key={p.name} className={cn("flex flex-col rounded-d border p-7", p.highlight ? "border-d-accent bg-d-accent text-d-accent-fg" : "border-d-line")}>
            <h3 className="d-display text-3xl">{p.name}</h3>
            <p className="mt-2 text-sm opacity-75">{p.blurb}</p>
            <p className="mt-8 flex items-baseline gap-1">
              <span className="d-display text-5xl tabular-nums">$ {(yearly ? p.yearly : p.monthly).toLocaleString("es-AR")}</span>
              <span className="text-sm opacity-70">/ mes</span>
            </p>
            <p className="mt-1 text-xs opacity-60">{yearly ? "pago anual" : "pago mensual"}</p>
            <ul className="mt-8 flex-1 space-y-3 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex gap-3">
                  <span aria-hidden>→</span>
                  {f}
                </li>
              ))}
            </ul>
            <a href="#trial" className={cn("mt-8 flex h-12 items-center justify-center rounded-d", p.highlight ? "bg-d-accent-fg text-d-accent" : "bg-d-fg text-d-bg")}>
              {cta}
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── Real estate listings ───────────────────────── */
export interface Listing {
  id: string;
  title: string;
  area: string;
  operation: "buy" | "rent";
  type: "House" | "Apartment" | "Loft";
  price: number;
  beds: number;
  baths: number;
  size: number;
  art: ArtSpec;
  tag?: string;
}

const SEARCH_EVENT = "demo:listing-search";

export function ListingSearch({ areas }: { areas: string[] }) {
  const [operation, setOperation] = useState<"buy" | "rent">("buy");
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    window.dispatchEvent(
      new CustomEvent(SEARCH_EVENT, {
        detail: { operation, area: String(data.get("area") ?? ""), type: String(data.get("type") ?? "Any") },
      }),
    );
    document.getElementById("listings")?.scrollIntoView({ behavior: "smooth" });
  }
  return (
    <form onSubmit={onSubmit} className="rounded-d bg-d-bg p-3 text-d-fg shadow-2xl shadow-black/20">
      <div className="mb-3 flex gap-1 px-1" role="group" aria-label="Operación">
        {(["buy", "rent"] as const).map((op) => (
          <button key={op} type="button" aria-pressed={operation === op} onClick={() => setOperation(op)} className={cn("rounded-full px-4 py-1.5 text-sm", operation === op ? "bg-d-fg text-d-bg" : "opacity-70")}>
            {op === "buy" ? "Comprar" : "Alquilar"}
          </button>
        ))}
      </div>
      <div className="grid gap-2 md:grid-cols-[1.3fr_1fr_auto]">
        <label className="flex flex-col rounded-d border border-d-line px-4 py-2.5 text-xs">
          <span className="opacity-60">Barrio</span>
          <select name="area" className="mt-0.5 bg-transparent text-[15px] outline-none">
            <option value="">Todos los barrios</option>
            {areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col rounded-d border border-d-line px-4 py-2.5 text-xs">
          <span className="opacity-60">Tipo de propiedad</span>
          <select name="type" className="mt-0.5 bg-transparent text-[15px] outline-none">
            <option value="Any">Todas</option>
            <option value="House">Casa</option>
            <option value="Apartment">Departamento</option>
            <option value="Loft">Loft</option>
          </select>
        </label>
        <button className="h-14 rounded-d bg-d-accent px-8 text-d-accent-fg md:h-auto">Buscar</button>
      </div>
    </form>
  );
}

export function ListingsBoard({ listings }: { listings: Listing[] }) {
  const [operation, setOperation] = useState<"buy" | "rent">("buy");
  const [type, setType] = useState("Any");
  const [area, setArea] = useState("");
  const [minBeds, setMinBeds] = useState(0);
  const [sort, setSort] = useState<"new" | "price-asc" | "price-desc">("new");
  useEffect(() => {
    const handler = (e: Event) => {
      const d = (e as CustomEvent<{ operation: "buy" | "rent"; area: string; type: string }>).detail;
      setOperation(d.operation);
      setArea(d.area);
      setType(d.type);
    };
    window.addEventListener(SEARCH_EVENT, handler);
    return () => window.removeEventListener(SEARCH_EVENT, handler);
  }, []);
  const results = listings
    .filter((l) => l.operation === operation && (type === "Any" || l.type === type) && (!area || l.area === area) && l.beds >= minBeds)
    .sort((a, b) => (sort === "price-asc" ? a.price - b.price : sort === "price-desc" ? b.price - a.price : 0));
  const fmt = (n: number) => (operation === "rent" ? `$ ${n.toLocaleString("es-AR")}/mes` : `USD ${n.toLocaleString("es-AR")}`);
  const typeLabel: Record<string, string> = { Any: "Todas", House: "Casa", Apartment: "Depto.", Loft: "Loft" };
  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-d-line pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {(["buy", "rent"] as const).map((op) => (
            <Pill key={op} active={operation === op} onClick={() => setOperation(op)}>
              {op === "buy" ? "En venta" : "En alquiler"}
            </Pill>
          ))}
          <span className="mx-2 hidden h-6 w-px bg-d-line sm:block" />
          {["Any", "House", "Apartment", "Loft"].map((t) => (
            <Pill key={t} active={type === t} onClick={() => setType(t)}>
              {typeLabel[t]}
            </Pill>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-2">
            <span className="opacity-60">Dormitorios</span>
            <select value={minBeds} onChange={(e) => setMinBeds(Number(e.target.value))} className="rounded-d border border-d-line bg-transparent px-3 py-2">
              {[0, 1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n === 0 ? "Todos" : `${n}+`}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2">
            <span className="opacity-60">Orden</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="rounded-d border border-d-line bg-transparent px-3 py-2">
              <option value="new">Más nuevas</option>
              <option value="price-asc">Menor precio</option>
              <option value="price-desc">Mayor precio</option>
            </select>
          </label>
        </div>
      </div>
      <p className="mt-6 text-sm opacity-70" aria-live="polite">
        {results.length} {results.length === 1 ? "propiedad" : "propiedades"}
        {area ? ` en ${area}` : ""}
      </p>
      <div className="mt-6 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((l) => (
          <article key={l.id} className="group">
            <div className="relative aspect-[4/3] overflow-hidden rounded-d">
              <div className="h-full transition-transform duration-700 group-hover:scale-[1.04]">
                <Art {...l.art} />
              </div>
              {l.tag && <span className="absolute left-3 top-3 rounded-full bg-d-bg px-3 py-1 text-xs font-medium">{l.tag}</span>}
            </div>
            <div className="mt-4 flex items-start justify-between gap-4">
              <div>
                <h3 className="d-display text-2xl">{l.title}</h3>
                <p className="mt-1 text-sm opacity-65">
                  {l.area} · {typeLabel[l.type]}
                </p>
              </div>
              <p className="d-display whitespace-nowrap text-xl">{fmt(l.price)}</p>
            </div>
            <p className="mt-3 flex gap-4 border-t border-d-line pt-3 text-sm opacity-75">
              <span>{l.beds} dorm.</span>
              <span>{l.baths} baños</span>
              <span>{l.size} m²</span>
            </p>
          </article>
        ))}
      </div>
      {results.length === 0 && (
        <p className="mt-10 rounded-d border border-dashed border-d-line p-8 text-center opacity-75">
          No hay propiedades con estos filtros. Probá con otro barrio o menos dormitorios.
        </p>
      )}
    </div>
  );
}

/* ───────────────────────── Shop grid with bag ───────────────────────── */
export interface ShopProduct {
  id: string;
  name: string;
  price: number;
  category: string;
  colors: { name: string; hex: string }[];
  art: ArtSpec;
  tag?: string;
  meta?: string;
}

function recolor(spec: ArtSpec, hex: string): ArtSpec {
  if (spec.kind === "garment") return { ...spec, color: hex };
  if (spec.kind === "bottle") return { ...spec, glass: hex };
  return spec;
}

export function ShopGrid({ products, categories, cta = "Agregar al carrito" }: { products: ShopProduct[]; categories: string[]; cta?: string }) {
  const [cat, setCat] = useState("Todo");
  const [colors, setColors] = useState<Record<string, number>>({});
  const [bag, setBag] = useState<{ id: string; name: string; price: number }[]>([]);
  const [showNote, setShowNote] = useState(false);
  const list = products.filter((p) => cat === "Todo" || p.category === cat);
  const total = bag.reduce((s, b) => s + b.price, 0);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {["Todo", ...categories].map((c) => (
          <Pill key={c} active={c === cat} onClick={() => setCat(c)}>
            {c}
          </Pill>
        ))}
      </div>
      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4">
        {list.map((p) => {
          const ci = colors[p.id] ?? 0;
          const color = p.colors[ci];
          return (
            <article key={p.id} className="group">
              <div className="relative aspect-[4/5] overflow-hidden rounded-d bg-d-surface">
                <div className="h-full transition-transform duration-700 group-hover:scale-[1.03]">
                  <Art {...(color ? recolor(p.art, color.hex) : p.art)} />
                </div>
                {p.tag && <span className="absolute left-3 top-3 bg-d-fg px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-d-bg">{p.tag}</span>}
                <button
                  type="button"
                  onClick={() => setBag((b) => [...b, { id: p.id, name: `${p.name}${color ? ` — ${color.name}` : ""}`, price: p.price }])}
                  className="absolute inset-x-3 bottom-3 h-11 translate-y-2 rounded-d bg-d-fg text-sm text-d-bg opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 max-lg:translate-y-0 max-lg:opacity-100"
                >
                  {cta}
                </button>
              </div>
              <div className="mt-3 flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[15px] font-medium">{p.name}</h3>
                  <p className="text-sm opacity-60">{p.meta ?? color?.name}</p>
                </div>
                <p className="whitespace-nowrap tabular-nums">$ {p.price.toLocaleString("es-AR")}</p>
              </div>
              {p.colors.length > 1 && (
                <div className="mt-3 flex gap-2" role="group" aria-label={`Colores de ${p.name}`}>
                  {p.colors.map((c, i) => (
                    <button
                      key={c.name}
                      type="button"
                      aria-label={c.name}
                      aria-pressed={i === ci}
                      onClick={() => setColors((s) => ({ ...s, [p.id]: i }))}
                      className={cn("size-5 rounded-full border border-black/15 ring-offset-2 ring-offset-d-bg transition", i === ci && "ring-2 ring-d-fg")}
                      style={{ background: c.hex }}
                    />
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
      {bag.length > 0 && (
        <div className="fixed bottom-24 right-4 z-40 w-[min(360px,calc(100vw-2rem))] rounded-d border border-d-line bg-d-bg p-5 text-d-fg shadow-2xl md:bottom-28 md:right-6" role="region" aria-label="Carrito de la demo">
          <div className="flex items-center justify-between">
            <p className="font-medium">Carrito ({bag.length})</p>
            <button type="button" className="text-sm opacity-60 hover:opacity-100" onClick={() => { setBag([]); setShowNote(false); }}>
              Vaciar
            </button>
          </div>
          <ul className="mt-3 max-h-36 space-y-1.5 overflow-auto text-sm">
            {bag.map((b, i) => (
              <li key={i} className="flex justify-between gap-3">
                <span className="truncate opacity-80">{b.name}</span>
                <span className="whitespace-nowrap tabular-nums">$ {b.price.toLocaleString("es-AR")}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t border-d-line pt-3">
            <span className="text-sm opacity-60">Subtotal</span>
            <span className="d-display text-xl">$ {total.toLocaleString("es-AR")}</span>
          </div>
          <button type="button" onClick={() => setShowNote(true)} className="mt-4 h-11 w-full rounded-d bg-d-accent text-sm text-d-accent-fg">
            Finalizar compra
          </button>
          {showNote && <DemoNotice>Esto es una demo: en el tema real, este botón abre el checkout de la tienda.</DemoNotice>}
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── Countdown ───────────────────────── */
/** Cuenta regresiva al próximo día/hora indicado, en el horario del visitante. */
export function Countdown({ weekday = 5, hour = 18, className }: { weekday?: number; hour?: number; className?: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  let parts = ["--", "--", "--", "--"];
  if (now !== null) {
    const d = new Date(now);
    const target = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour, 0, 0);
    let add = (weekday - d.getDay() + 7) % 7;
    if (add === 0 && d.getTime() >= target.getTime()) add = 7;
    target.setDate(target.getDate() + add);
    const diff = Math.max(0, target.getTime() - now);
    const s = Math.floor(diff / 1000);
    parts = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, "0"));
  }
  const labels = ["Días", "Horas", "Min", "Seg"];
  return (
    <div className={cn("flex gap-2", className)} role="timer" aria-label="Cuenta regresiva">
      {parts.map((p, i) => (
        <div key={labels[i]} className="min-w-[68px] rounded-d border border-current/20 px-3 py-2 text-center">
          <span className="d-display block text-3xl tabular-nums md:text-4xl">{p}</span>
          <span className="text-[10px] uppercase tracking-[0.16em] opacity-60">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

/* ───────────────────────── Demo forms ───────────────────────── */
export interface DemoField {
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "date" | "textarea" | "select" | "chips" | "number";
  options?: string[];
  placeholder?: string;
  required?: boolean;
  span?: 1 | 2;
}

export function DemoForm({
  fields,
  submitLabel,
  provider = "los formularios de Framer o tu herramienta de formularios",
  className,
  dark = false,
}: {
  fields: DemoField[];
  submitLabel: string;
  provider?: string;
  className?: string;
  dark?: boolean;
}) {
  const [chips, setChips] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!e.currentTarget.reportValidity()) return;
    setSent(true);
  }
  const input = cn(
    "w-full rounded-d border bg-transparent px-4 py-3 text-[15px] outline-none transition-colors placeholder:opacity-50 focus:border-current",
    dark ? "border-current/25" : "border-d-line",
  );
  return (
    <form onSubmit={onSubmit} noValidate={false} className={cn("grid gap-4 md:grid-cols-2", className)}>
      {fields.map((f) => (
        <div key={f.name} className={cn(f.span === 2 || f.type === "textarea" || f.type === "chips" ? "md:col-span-2" : "")}>
          {f.type === "chips" ? (
            <fieldset>
              <legend className="mb-2 text-sm opacity-70">{f.label}</legend>
              <div className="flex flex-wrap gap-2">
                {f.options?.map((o) => (
                  <button
                    key={o}
                    type="button"
                    aria-pressed={chips[f.name] === o}
                    onClick={() => setChips((c) => ({ ...c, [f.name]: o }))}
                    className={cn("rounded-full border px-4 py-2 text-sm", chips[f.name] === o ? "border-current bg-d-fg text-d-bg" : "border-current/25")}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : (
            <label className="block">
              <span className="mb-2 block text-sm opacity-70">
                {f.label}
                {f.required && <span aria-hidden> *</span>}
              </span>
              {f.type === "textarea" ? (
                <textarea name={f.name} required={f.required} placeholder={f.placeholder} rows={4} className={input} />
              ) : f.type === "select" ? (
                <select name={f.name} required={f.required} className={input} defaultValue="">
                  <option value="" disabled>
                    {f.placeholder ?? "Elegí una opción"}
                  </option>
                  {f.options?.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input name={f.name} type={f.type} required={f.required} placeholder={f.placeholder} className={input} />
              )}
            </label>
          )}
        </div>
      ))}
      <div className="md:col-span-2">
        <button className="h-12 rounded-d bg-d-accent px-8 text-d-accent-fg transition-opacity hover:opacity-90">{submitLabel}</button>
        {sent && <DemoNotice>Formulario de demo: no se envió nada. En la plantilla, este formulario se conecta con {provider}.</DemoNotice>}
      </div>
    </form>
  );
}

/* ───────────────────────── Filterable gallery ───────────────────────── */
export function FilterGallery({
  items,
  tags,
  layout = "grid",
}: {
  items: { title: string; meta: string; tag: string; art: ArtSpec; tall?: boolean }[];
  tags: string[];
  layout?: "grid" | "masonry";
}) {
  const [tag, setTag] = useState("Todos");
  const list = items.filter((it) => tag === "Todos" || it.tag === tag);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {["Todos", ...tags].map((t) => (
          <Pill key={t} active={t === tag} onClick={() => setTag(t)}>
            {t}
          </Pill>
        ))}
      </div>
      <div className={cn("mt-10", layout === "masonry" ? "columns-1 gap-4 sm:columns-2 lg:columns-3" : "grid gap-x-6 gap-y-12 md:grid-cols-2")}>
        {list.map((it) => (
          <figure key={it.title} className={cn("group", layout === "masonry" && "mb-4 break-inside-avoid")}>
            <div className={cn("overflow-hidden rounded-d", layout === "masonry" ? (it.tall ? "aspect-[3/4]" : "aspect-[4/3]") : "aspect-[16/11]")}>
              <div className="h-full transition-transform duration-700 group-hover:scale-[1.03]">
                <Art {...it.art} />
              </div>
            </div>
            <figcaption className="mt-3 flex items-baseline justify-between gap-4">
              <span className={cn(layout === "masonry" ? "text-sm" : "d-display text-2xl")}>{it.title}</span>
              <span className="text-sm opacity-60">{it.meta}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── Beauty: routine + quiz ───────────────────────── */
export function RoutineToggle({ routines }: { routines: Record<"AM" | "PM", { step: string; product: string; note: string }[]> }) {
  const [time, setTime] = useState<"AM" | "PM">("AM");
  return (
    <div>
      <div className="inline-flex rounded-full border border-d-line p-1" role="group" aria-label="Rutina">
        {(["AM", "PM"] as const).map((t) => (
          <button key={t} type="button" aria-pressed={time === t} onClick={() => setTime(t)} className={cn("rounded-full px-6 py-2 text-sm", time === t && "bg-d-fg text-d-bg")}>
            {t === "AM" ? "Mañana" : "Noche"}
          </button>
        ))}
      </div>
      <ol className="mt-8 grid gap-4 md:grid-cols-4">
        {routines[time].map((s, i) => (
          <li key={s.step} className="rounded-d border border-d-line p-6">
            <span className="text-xs uppercase tracking-[0.16em] opacity-60">Paso {i + 1}</span>
            <p className="d-display mt-4 text-3xl">{s.step}</p>
            <p className="mt-3 font-medium">{s.product}</p>
            <p className="mt-1 text-sm opacity-70">{s.note}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function MiniQuiz({
  questions,
  results,
}: {
  questions: { q: string; options: { label: string; value: string }[] }[];
  results: Record<string, { name: string; text: string }>;
}) {
  const [answers, setAnswers] = useState<string[]>([]);
  const current = questions[answers.length];
  const result = answers.length === questions.length ? results[answers[0] ?? ""] : undefined;
  return (
    <div className="rounded-d border border-d-line p-6 md:p-10" aria-live="polite">
      {current ? (
        <>
          <p className="text-xs uppercase tracking-[0.16em] opacity-60">
            Pregunta {answers.length + 1} de {questions.length}
          </p>
          <p className="d-display mt-4 text-3xl md:text-4xl">{current.q}</p>
          <div className="mt-8 grid gap-2 sm:grid-cols-2">
            {current.options.map((o) => (
              <button key={o.value} type="button" onClick={() => setAnswers((a) => [...a, o.value])} className="rounded-d border border-d-line px-5 py-4 text-left transition-colors hover:border-current">
                {o.label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="text-xs uppercase tracking-[0.16em] opacity-60">Te recomendamos</p>
          <p className="d-display mt-4 text-4xl">{result?.name}</p>
          <p className="mt-3 max-w-lg opacity-75">{result?.text}</p>
          <button type="button" onClick={() => setAnswers([])} className="mt-8 text-sm underline underline-offset-4">
            Empezar de nuevo
          </button>
        </>
      )}
    </div>
  );
}
