import Image, { getImageProps } from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  AtSign,
  Camera,
  ChartLine,
  Check,
  Clock,
  Dumbbell,
  Flame,
  MapPin,
  MessageCircle,
  Phone,
  QrCode,
  ShieldCheck,
  Timer,
  Trophy,
  UserRoundCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { TenantSettings } from "@/lib/tenant-types";
import { buttonClass } from "@/components/ui/button";
import { Avatar } from "@/components/ui/primitives";
import { MuscleMap } from "@/components/viz/muscle-map";
import { ExercisePictogram } from "@/components/viz/exercise-pictogram";
import { cn } from "@/lib/cn";

export const ICONS: Record<string, LucideIcon> = { dumbbell: Dumbbell, chart: ChartLine, users: Users, trainer: UserRoundCheck, qr: QrCode, shield: ShieldCheck, flame: Flame, trophy: Trophy, timer: Timer, camera: Camera };

const WEEKDAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

export function SectionHead({ eyebrow, title, text, align = "left", action }: { eyebrow: string; title: string; text?: string; align?: "left" | "center"; action?: React.ReactNode }) {
  return (
    <div className={cn("mb-10 flex flex-col gap-5 md:mb-14", align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between")}>
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        <p className="eyebrow text-accent">{eyebrow}</p>
        <h2 className="display mt-4 text-4xl md:text-6xl">{title}</h2>
        {text && <p className="mt-4 text-[15px] leading-relaxed text-muted md:text-base">{text}</p>}
      </div>
      {action}
    </div>
  );
}

/** Portada: imagen a sangre, título enorme y disponibilidad de clases en vivo (desde la base). */
export function Hero({ settings, today }: { settings: TenantSettings; today: { classes: number; spots: number; next: { name: string; time: string; left: number } | null; open: boolean } }) {
  const h = settings.content.hero;
  const common = { alt: "", sizes: "100vw", loading: "eager" as const, fetchPriority: "high" as const };
  const { props: desktop } = getImageProps({ ...common, src: h.image, width: 2000, height: 1250 });
  const { props: mobile } = getImageProps({ ...common, src: h.image.replace(".webp", "-mobile.webp"), width: 900, height: 1400 });
  const words = h.title.split(" ");
  const lastWord = words.pop();
  return (
    <section className="relative -mt-16 flex min-h-[100svh] flex-col overflow-hidden md:-mt-[72px]">
      <picture className="absolute inset-0">
        <source media="(max-width: 767px)" srcSet={mobile.srcSet} />
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img {...desktop} className="size-full object-cover object-center" />
      </picture>
      <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/55 to-bg/30" />
      <div className="absolute inset-0 bg-gradient-to-r from-bg/80 via-bg/20 to-transparent" />
      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-5 pb-14 pt-32 md:px-8 md:pb-20">
        <p className="eyebrow animate-rise text-accent">{h.eyebrow}</p>
        <h1 className="display mt-5 max-w-6xl animate-rise text-[clamp(3rem,8.4vw,8.2rem)] [animation-delay:80ms]">
          {words.join(" ")} <span className="text-accent">{lastWord}</span>
        </h1>
        <p className="mt-6 max-w-xl animate-rise text-base leading-relaxed text-fg/80 [animation-delay:160ms] md:text-lg">{h.subtitle}</p>
        <div className="mt-8 flex animate-rise flex-wrap gap-3 [animation-delay:240ms]">
          <Link href="/membresias" className={buttonClass("primary", "lg")}>
            {h.ctaPrimary} <ArrowRight className="size-4" />
          </Link>
          <Link href="/membresias#comparar" className={buttonClass("outline", "lg", "bg-bg/30 backdrop-blur")}>
            {h.ctaSecondary}
          </Link>
        </div>
        <div className="mt-12 grid max-w-3xl animate-rise grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line [animation-delay:320ms] md:grid-cols-3">
          <div className="bg-bg/70 p-4 backdrop-blur-md">
            <p className="flex items-center gap-2 text-xs text-muted">
              <span className={cn("size-2 rounded-full", today.open ? "bg-ok animate-[pulse-ring_1.6s_ease-out_infinite]" : "bg-muted")} />
              {today.open ? "Abierto ahora" : "Cerrado ahora"}
            </p>
            <p className="num mt-1.5 text-xl font-semibold">{today.classes} clases hoy</p>
          </div>
          <div className="bg-bg/70 p-4 backdrop-blur-md">
            <p className="text-xs text-muted">Cupos libres hoy</p>
            <p className="num mt-1.5 text-xl font-semibold">{today.spots}</p>
          </div>
          <div className="col-span-2 bg-bg/70 p-4 backdrop-blur-md md:col-span-1">
            <p className="text-xs text-muted">Próxima clase</p>
            <p className="mt-1.5 truncate text-[15px] font-semibold">{today.next ? `${today.next.name} · ${today.next.time}` : "Mañana temprano"}</p>
            {today.next && <p className="text-xs text-muted">{today.next.left} lugares disponibles</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden border-y border-line bg-surface py-4" aria-hidden>
      <div className="flex w-max animate-[marquee_38s_linear_infinite] gap-10">
        {row.map((t, i) => (
          <span key={i} className="display flex items-center gap-10 text-2xl text-fg/80 md:text-3xl">
            {t}
            <span className="size-2 rounded-full bg-accent" />
          </span>
        ))}
      </div>
    </div>
  );
}

export function About({ settings }: { settings: TenantSettings }) {
  const a = settings.content.about;
  return (
    <section id="nosotros" className="mx-auto grid max-w-7xl scroll-mt-24 gap-10 px-5 py-24 md:px-8 md:py-32 lg:grid-cols-2 lg:items-center lg:gap-16">
      <div className="relative aspect-[4/5] overflow-hidden rounded-card md:aspect-[16/10] lg:aspect-[4/5]">
        <Image src={a.image} alt="Interior del gimnasio con equipamiento de fuerza" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        <div className="absolute inset-x-4 bottom-4 rounded-btn border border-line bg-bg/75 p-4 backdrop-blur-md">
          <p className="eyebrow text-accent">Método {settings.brand.logoText}</p>
          <p className="mt-1 text-sm text-fg/85">Evaluás, planificás, entrenás y medís. Todo queda registrado en tu app.</p>
        </div>
      </div>
      <div>
        <p className="eyebrow text-accent">{a.eyebrow}</p>
        <h2 className="display mt-4 text-4xl md:text-6xl">{a.title}</h2>
        <p className="mt-6 text-base leading-relaxed text-muted md:text-lg">{a.text}</p>
        <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line">
          {a.stats.map((s) => (
            <div key={s.label} className="bg-bg p-5">
              <dt className="text-xs text-muted">{s.label}</dt>
              <dd className="display mt-2 text-3xl text-fg md:text-4xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function Benefits({ settings }: { settings: TenantSettings }) {
  return (
    <section className="border-y border-line bg-surface/50">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <SectionHead eyebrow="Por qué entrenar acá" title="Todo lo que necesitás para progresar." />
        <ul className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {settings.content.benefits.map((b, i) => {
            const Icon = ICONS[b.icon] ?? Dumbbell;
            return (
              <li key={b.title} className="group relative bg-bg p-7 transition-colors hover:bg-surface md:p-9">
                <span className="num absolute right-6 top-6 text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                <span className="grid size-12 place-items-center rounded-full bg-accent/12 text-accent transition-transform duration-300 group-hover:scale-110">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-6 text-lg font-semibold">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{b.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** Vista previa de la app con componentes reales (datos de ejemplo). */
export function AppShowcase() {
  const features = [
    { icon: Dumbbell, t: "Constructor de rutinas", d: "Full Body, PPL, Upper/Lower, Arnold y más, o desde cero." },
    { icon: Timer, t: "Modo entrenamiento", d: "Temporizador de descanso, registro de cada serie y resumen final." },
    { icon: ChartLine, t: "Progreso real", d: "Peso, medidas, récords, volumen y constancia en gráficos." },
    { icon: Camera, t: "Fotos privadas", d: "Compará frente, perfil y espalda. Solo las ves vos." },
  ];
  return (
    <section className="relative overflow-hidden">
      <div className="grid-bg absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" aria-hidden />
      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 py-24 md:px-8 md:py-32 lg:grid-cols-[1fr_1.05fr] lg:items-center">
        <div>
          <p className="eyebrow text-accent">La app del socio</p>
          <h2 className="display mt-4 text-4xl md:text-6xl">Cada ejercicio, explicado. Cada serie, medida.</h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            Más de 60 ejercicios con el mapa de los músculos que trabajan, la técnica paso a paso y una animación del movimiento. Armá tu rutina, entrená con el celular y mirá cómo progresás.
          </p>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2">
            {features.map(({ icon: Icon, t, d }) => (
              <li key={t} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-accent">
                  <Icon className="size-4.5" />
                </span>
                <div>
                  <p className="font-semibold">{t}</p>
                  <p className="mt-1 text-sm text-muted">{d}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/demo" className={buttonClass("primary", "lg")}>
              Probar la app <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>
        <div className="relative">
          <div className="glow relative mx-auto max-w-[520px] overflow-hidden rounded-[28px] border border-line bg-surface p-5 md:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-accent">Pecho · Compuesto</p>
                <p className="display mt-2 text-2xl">Press de banca con barra</p>
              </div>
              <span className="rounded-full bg-accent/12 px-2.5 py-1 text-[11px] font-semibold text-accent">Intermedio</span>
            </div>
            <div className="mt-5 grid grid-cols-[1.1fr_1fr] gap-4">
              <div className="rounded-card bg-bg/60 p-3">
                <MuscleMap values={{ chest: 1, triceps: 0.5, front_delts: 0.5 }} className="h-60" label="Músculos de press de banca" />
              </div>
              <div className="flex flex-col gap-3">
                <div className="rounded-card bg-bg/60 p-2">
                  <ExercisePictogram pattern="bench" primary="chest" animate className="w-full" title="Animación del press de banca" />
                </div>
                <div className="rounded-card bg-bg/60 p-3">
                  <p className="text-[11px] text-muted">Récord estimado (1RM)</p>
                  <p className="num mt-1 text-2xl font-semibold">
                    72,5 <span className="text-sm text-muted">kg</span>
                  </p>
                  <p className="mt-1 text-[11px] text-ok">+7,5 kg en 8 semanas</p>
                </div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-4 gap-2">
              {[
                ["Serie", "1"],
                ["Kg", "60"],
                ["Reps", "8"],
                ["Descanso", "1:30"],
              ].map(([k, v], i) => (
                <div key={k} className={cn("rounded-btn border border-line p-2.5 text-center", i === 3 && "border-accent/60 bg-accent/10")}>
                  <p className="text-[10px] text-muted">{k}</p>
                  <p className="num mt-0.5 font-semibold">{v}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-center text-[11px] text-muted">Vista previa con datos de ejemplo</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Facilities({ settings }: { settings: TenantSettings }) {
  return (
    <section id="instalaciones" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 md:px-8 md:py-32">
      <SectionHead eyebrow="Instalaciones" title="Espacios pensados para entrenar en serio." />
      <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 lg:grid-cols-4">
        {settings.content.facilities.map((f) => (
          <article key={f.title} className="group relative aspect-[3/4] w-[78vw] shrink-0 snap-start overflow-hidden rounded-card sm:w-[46vw] md:w-auto">
            <Image src={f.image} alt={f.title} fill sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 80vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <h3 className="display text-2xl">{f.title}</h3>
              <p className="mt-2 text-sm text-fg/75">{f.text}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Equipment({ settings }: { settings: TenantSettings }) {
  const e = settings.content.equipment;
  return (
    <section className="border-y border-line bg-surface/50">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-24 md:px-8 md:py-32 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="eyebrow text-accent">Equipamiento</p>
          <h2 className="display mt-4 text-4xl md:text-6xl">{e.title}</h2>
          <p className="mt-5 text-base text-muted md:text-lg">{e.text}</p>
          <ul className="mt-10 divide-y divide-line border-y border-line">
            {e.items.map((it) => (
              <li key={it.name} className="flex items-center justify-between gap-4 py-4">
                <span className="flex items-center gap-3 font-medium">
                  <Check className="size-4 text-accent" />
                  {it.name}
                </span>
                <span className="text-right text-sm text-muted">{it.detail}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative aspect-[5/4] overflow-hidden rounded-card">
          <Image src={e.image} alt="Equipamiento del gimnasio" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
      </div>
    </section>
  );
}

export function ClassesPreview({ types }: { types: { id: string; name: string; description: string; intensity: number; durationMin: number; color: string; image: string | null; perWeek: number }[] }) {
  return (
    <section id="clases" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 md:px-8 md:py-32">
      <SectionHead
        eyebrow="Clases grupales"
        title="Energía de grupo, cupo garantizado."
        text="Reservá tu lugar desde la app. Ves los cupos en tiempo real y podés cancelar hasta una hora antes."
        action={
          <Link href="/clases" className={buttonClass("outline", "md")}>
            Ver horarios <ArrowRight className="size-4" />
          </Link>
        }
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {types.map((c) => (
          <li key={c.id} className="card group relative flex min-h-56 flex-col justify-between overflow-hidden p-6">
            {c.image && (
              <>
                <Image src={c.image} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover opacity-35 transition-opacity duration-500 group-hover:opacity-50" />
                <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/70 to-transparent" />
              </>
            )}
            <div className="relative flex items-center justify-between">
              <span className="size-2.5 rounded-full" style={{ background: c.color }} aria-hidden />
              <span className="text-xs text-muted">{c.perWeek} por semana</span>
            </div>
            <div className="relative">
              <h3 className="display text-2xl">{c.name}</h3>
              <p className="mt-2 text-sm text-muted">{c.description}</p>
              <div className="mt-4 flex items-center gap-3 text-xs text-muted">
                <span className="flex items-center gap-1" aria-label={`Intensidad ${c.intensity} de 3`}>
                  {[1, 2, 3].map((n) => (
                    <span key={n} className={cn("h-1.5 w-4 rounded-full", n <= c.intensity ? "bg-accent" : "bg-fg/15")} />
                  ))}
                </span>
                <span>{c.durationMin} min</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Trainers({ trainers }: { trainers: { id: string; name: string; profile: { title: string; bio: string; specialties: string[]; certifications: string[] } }[] }) {
  return (
    <section id="entrenadores" className="scroll-mt-24 border-y border-line bg-surface/50">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <SectionHead eyebrow="Equipo" title="Entrenadores que te conocen por tu nombre." text="Pedí un turno de asesoramiento desde la app con el entrenador que elijas." />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trainers.map((t) => (
            <li key={t.id} className="card flex flex-col p-6">
              <div className="flex items-center gap-4">
                <Avatar name={t.name} size={56} />
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold">{t.name}</h3>
                  <p className="text-sm text-accent">{t.profile.title}</p>
                </div>
              </div>
              <p className="mt-5 flex-1 text-sm leading-relaxed text-muted">{t.profile.bio}</p>
              <ul className="mt-5 flex flex-wrap gap-1.5">
                {t.profile.specialties.map((s) => (
                  <li key={s} className="rounded-full border border-line px-2.5 py-1 text-xs text-fg/80">
                    {s}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Testimonials({ settings }: { settings: TenantSettings }) {
  const c = settings.content;
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
      <SectionHead eyebrow="Comunidad" title="Lo que dicen los socios." text={c.testimonialsAreSamples ? "Testimonios de ejemplo para la demo. Reemplazalos por opiniones reales de tus socios desde el panel." : undefined} />
      <ul className="grid gap-4 md:grid-cols-3">
        {c.testimonials.map((t) => (
          <li key={t.author} className="card flex flex-col justify-between p-7">
            <blockquote className="text-[17px] leading-relaxed text-fg/90">“{t.quote}”</blockquote>
            <div className="mt-8 flex items-center gap-3">
              <Avatar name={t.author} size={40} />
              <div>
                <p className="text-sm font-semibold">{t.author}</p>
                <p className="text-xs text-muted">{t.detail}</p>
              </div>
              {c.testimonialsAreSamples && <span className="ml-auto rounded-full border border-dashed border-line px-2 py-0.5 text-[10px] text-muted">Ejemplo</span>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Faq({ items, title = "Preguntas frecuentes", eyebrow = "FAQ" }: { items: { q: string; a: string }[]; title?: string; eyebrow?: string }) {
  return (
    <section className="mx-auto grid max-w-7xl gap-10 px-5 py-24 md:px-8 md:py-32 lg:grid-cols-[1fr_1.4fr]">
      <div>
        <p className="eyebrow text-accent">{eyebrow}</p>
        <h2 className="display mt-4 text-4xl md:text-6xl">{title}</h2>
      </div>
      <div className="divide-y divide-line border-y border-line">
        {items.map((f) => (
          <details key={f.q} className="group py-1">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] font-medium [&::-webkit-details-marker]:hidden">
              {f.q}
              <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line text-muted transition-transform duration-300 group-open:rotate-45" aria-hidden>
                +
              </span>
            </summary>
            <p className="pb-6 pr-12 leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Location({ settings, openNow, todayWeekday }: { settings: TenantSettings; openNow: boolean; todayWeekday: number }) {
  const c = settings.contact;
  const wa = c.whatsapp ? `https://wa.me/${c.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Hola ${settings.brand.name}, quiero más información.`)}` : null;
  return (
    <section id="contacto" className="scroll-mt-24 border-t border-line bg-surface/50">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-24 md:px-8 md:py-32 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="eyebrow text-accent">Ubicación y horarios</p>
          <h2 className="display mt-4 text-4xl md:text-6xl">Vení a conocernos.</h2>
          <p className="mt-6 flex items-start gap-3 text-lg">
            <MapPin className="mt-1 size-5 shrink-0 text-accent" />
            <span>
              {c.address}
              <br />
              <span className="text-muted">{c.city}</span>
            </span>
          </p>
          <div className="mt-8 card p-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="flex items-center gap-2 font-semibold">
                <Clock className="size-4 text-accent" /> Horarios
              </p>
              <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", openNow ? "bg-ok/15 text-ok" : "bg-fg/10 text-muted")}>{openNow ? "Abierto ahora" : "Cerrado ahora"}</span>
            </div>
            <dl className="divide-y divide-line text-sm">
              {WEEKDAYS.map((d, i) => {
                const hrs = settings.hours[String(i + 1) as keyof TenantSettings["hours"]];
                return (
                  <div key={d} className={cn("flex justify-between py-2", i + 1 === todayWeekday && "font-semibold text-fg")}>
                    <dt className={i + 1 === todayWeekday ? "" : "text-muted"}>{d}</dt>
                    <dd className="num">{hrs ? `${hrs.open} – ${hrs.close}` : "Cerrado"}</dd>
                  </div>
                );
              })}
            </dl>
            {settings.hoursNote && <p className="mt-3 text-xs text-muted">{settings.hoursNote}</p>}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "md")}>
                <MessageCircle className="size-4" /> WhatsApp
              </a>
            )}
            {c.phone && (
              <a href={`tel:${c.phone.replace(/[^+\d]/g, "")}`} className={buttonClass("outline", "md")}>
                <Phone className="size-4" /> Llamar
              </a>
            )}
            {c.email && (
              <a href={`mailto:${c.email}`} className={buttonClass("outline", "md")}>
                <AtSign className="size-4" /> Email
              </a>
            )}
          </div>
        </div>
        <div className="relative min-h-[360px] overflow-hidden rounded-card border border-line bg-bg">
          <iframe
            title={`Mapa: ${c.address}, ${c.city}`}
            src={`https://www.google.com/maps?q=${encodeURIComponent(c.mapQuery || `${c.address}, ${c.city}`)}&output=embed`}
            className="absolute inset-0 size-full grayscale invert-[0.92] hue-rotate-180"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>
  );
}

export function FinalCta({ settings }: { settings: TenantSettings }) {
  const f = settings.content.finalCta;
  return (
    <section className="relative overflow-hidden">
      <Image src={f.image} alt="" fill sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-bg/70" />
      <div className="relative mx-auto max-w-7xl px-5 py-28 text-center md:px-8 md:py-40">
        <h2 className="display mx-auto max-w-4xl text-5xl md:text-8xl">{f.title}</h2>
        <p className="mx-auto mt-6 max-w-xl text-lg text-fg/80">{f.text}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/membresias" className={buttonClass("primary", "lg")}>
            {settings.content.hero.ctaPrimary} <ArrowRight className="size-4" />
          </Link>
          <Link href="/clases" className={buttonClass("outline", "lg", "bg-bg/30 backdrop-blur")}>
            Ver clases
          </Link>
        </div>
      </div>
    </section>
  );
}
