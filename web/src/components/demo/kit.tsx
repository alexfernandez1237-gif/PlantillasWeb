/**
 * Demo kit — themeable building blocks for the live template demos.
 * A demo sets its palette and typography through <DemoShell theme={...}>,
 * and every block reads those values through CSS variables (--d-*).
 */
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/format";
import { DemoMenuToggle } from "./interactive";

export interface DemoTheme {
  bg: string;
  fg: string;
  muted: string;
  surface: string;
  line: string;
  accent: string;
  accentFg: string;
  display: string;
  body: string;
  radius: string;
  displayWeight?: number;
  displayTransform?: "uppercase" | "none";
  displayTracking?: string;
  displayLineHeight?: string;
}

export function DemoShell({ theme, children }: { theme: DemoTheme; children: ReactNode }) {
  const vars = {
    "--d-bg": theme.bg,
    "--d-fg": theme.fg,
    "--d-muted": theme.muted,
    "--d-surface": theme.surface,
    "--d-line": theme.line,
    "--d-accent": theme.accent,
    "--d-accent-fg": theme.accentFg,
    "--d-display": theme.display,
    "--d-body": theme.body,
    "--d-radius": theme.radius,
    "--d-dw": String(theme.displayWeight ?? 600),
    "--d-dt": theme.displayTransform ?? "none",
    "--d-dls": theme.displayTracking ?? "-0.03em",
    "--d-dlh": theme.displayLineHeight ?? "0.95",
  } as CSSProperties;
  return (
    <div style={vars} className="min-h-screen overflow-x-clip bg-d-bg font-d-body text-d-fg antialiased">
      {children}
    </div>
  );
}

export function DContainer({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1320px] px-5 md:px-10", className)}>{children}</div>;
}

export function DSection({
  id,
  children,
  className,
  tone = "base",
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  tone?: "base" | "surface" | "inverse" | "accent";
}) {
  return (
    <section
      id={id}
      className={cn(
        "py-20 md:py-28",
        tone === "surface" && "bg-d-surface",
        tone === "inverse" && "bg-d-fg text-d-bg",
        tone === "accent" && "bg-d-accent text-d-accent-fg",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function DEyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-[11px] font-medium uppercase tracking-[0.16em] opacity-70", className)}>{children}</p>;
}

const titleSizes = {
  hero: "text-[clamp(3rem,1.4rem+7vw,8.5rem)]",
  xl: "text-[clamp(2.4rem,1.4rem+4.2vw,5.5rem)]",
  lg: "text-[clamp(2rem,1.4rem+2.6vw,3.75rem)]",
  md: "text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)]",
  sm: "text-xl md:text-2xl",
};

export function DTitle({
  as: Tag = "h2",
  size = "lg",
  children,
  className,
}: {
  as?: "h1" | "h2" | "h3" | "p";
  size?: keyof typeof titleSizes;
  children: ReactNode;
  className?: string;
}) {
  return <Tag className={cn("d-display text-balance", titleSizes[size], className)}>{children}</Tag>;
}

export function DButton({
  href = "#",
  variant = "solid",
  children,
  className,
}: {
  href?: string;
  variant?: "solid" | "accent" | "outline" | "ghost" | "light";
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 rounded-d px-6 text-[15px] font-medium transition-[transform,opacity,background-color] duration-300 hover:-translate-y-0.5",
        variant === "solid" && "bg-d-fg text-d-bg hover:opacity-90",
        variant === "accent" && "bg-d-accent text-d-accent-fg hover:opacity-90",
        variant === "outline" && "border border-current/25 hover:border-current/60",
        variant === "ghost" && "px-0 underline decoration-current/30 underline-offset-4 hover:decoration-current",
        variant === "light" && "bg-d-bg text-d-fg hover:opacity-90",
        className,
      )}
    >
      {children}
    </a>
  );
}

export function DChip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border border-d-line px-3 py-1 text-xs font-medium", className)}>
      {children}
    </span>
  );
}

export function DArt({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("overflow-hidden rounded-d", className)}>{children}</div>;
}

export interface NavLink {
  label: string;
  href: string;
}

export function DNav({
  brand,
  links,
  cta,
  layout = "split",
  badge,
  className,
}: {
  brand: ReactNode;
  links: NavLink[];
  cta?: NavLink;
  layout?: "split" | "center";
  badge?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("relative z-30 border-b border-d-line", className)}>
      <DContainer className="flex h-[72px] items-center justify-between gap-6">
        {layout === "center" ? (
          <>
            <nav aria-label="Principal" className="hidden flex-1 items-center gap-7 text-sm md:flex">
              {links.slice(0, Math.ceil(links.length / 2)).map((l) => (
                <a key={l.label} href={l.href} className="opacity-80 transition-opacity hover:opacity-100">
                  {l.label}
                </a>
              ))}
            </nav>
            <a href="#top" className="shrink-0">{brand}</a>
            <div className="hidden flex-1 items-center justify-end gap-7 text-sm md:flex">
              {links.slice(Math.ceil(links.length / 2)).map((l) => (
                <a key={l.label} href={l.href} className="opacity-80 transition-opacity hover:opacity-100">
                  {l.label}
                </a>
              ))}
              {cta && (
                <a href={cta.href} className="rounded-d bg-d-fg px-4 py-2 text-d-bg">
                  {cta.label}
                </a>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-4">
              <a href="#top" className="shrink-0">{brand}</a>
              {badge}
            </div>
            <nav aria-label="Principal" className="hidden items-center gap-8 text-sm md:flex">
              {links.map((l) => (
                <a key={l.label} href={l.href} className="opacity-80 transition-opacity hover:opacity-100">
                  {l.label}
                </a>
              ))}
            </nav>
            {cta ? (
              <a href={cta.href} className="hidden rounded-d bg-d-fg px-5 py-2.5 text-sm font-medium text-d-bg md:inline-flex">
                {cta.label}
              </a>
            ) : (
              <span className="hidden md:block" />
            )}
          </>
        )}
        <DemoMenuToggle links={links} cta={cta} />
      </DContainer>
    </header>
  );
}

export function DMarquee({ items, className }: { items: string[]; className?: string }) {
  const row = [...items, ...items];
  return (
    <div className={cn("overflow-hidden border-y border-d-line py-6", className)} aria-hidden>
      <div className="flex w-max animate-marquee gap-14 whitespace-nowrap">
        {row.map((item, i) => (
          <span key={i} className="d-display text-2xl opacity-70 md:text-3xl">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export function DNumbered({
  items,
  className,
}: {
  items: { title: string; text: string; meta?: string }[];
  className?: string;
}) {
  return (
    <ol className={cn("border-t border-d-line", className)}>
      {items.map((item, i) => (
        <li key={item.title} className="grid gap-3 border-b border-d-line py-8 md:grid-cols-12 md:items-baseline md:gap-6">
          <span className="text-sm tabular-nums opacity-60 md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
          <h3 className="d-display text-3xl md:col-span-5 md:text-4xl">{item.title}</h3>
          <p className="max-w-md text-[15px] leading-relaxed opacity-75 md:col-span-4">{item.text}</p>
          {item.meta && <p className="text-sm opacity-60 md:col-span-2 md:text-right">{item.meta}</p>}
        </li>
      ))}
    </ol>
  );
}

export function DStats({ items, className }: { items: { value: string; label: string }[]; className?: string }) {
  return (
    <dl className={cn("grid grid-cols-2 gap-px overflow-hidden rounded-d border border-d-line bg-d-line md:grid-cols-4", className)}>
      {items.map((s) => (
        <div key={s.label} className="bg-d-bg p-6 md:p-8">
          <dt className="text-sm opacity-60">{s.label}</dt>
          <dd className="d-display mt-3 text-4xl md:text-5xl">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function DQuote({ quote, name, role, className }: { quote: string; name: string; role: string; className?: string }) {
  return (
    <figure className={cn("max-w-4xl", className)}>
      <blockquote className="d-display text-[clamp(1.75rem,1.2rem+2vw,3.25rem)] leading-[1.08]">“{quote}”</blockquote>
      <figcaption className="mt-8 text-sm">
        <span className="font-medium">{name}</span>
        <span className="opacity-60"> — {role}</span>
      </figcaption>
    </figure>
  );
}

export function DFaq({ items, className }: { items: { q: string; a: string }[]; className?: string }) {
  return (
    <div className={cn("border-t border-d-line", className)}>
      {items.map((item) => (
        <details key={item.q} data-accordion className="group border-b border-d-line">
          <summary className="flex list-none items-center justify-between gap-6 py-6 text-lg font-medium md:text-xl">
            {item.q}
            <span aria-hidden className="accordion-icon text-2xl font-light">+</span>
          </summary>
          <div className="accordion-body">
            <div>
              <p className="max-w-2xl pb-6 leading-relaxed opacity-75">{item.a}</p>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}

export function DFooter({
  brand,
  tagline,
  columns,
  note,
  big,
}: {
  brand: ReactNode;
  tagline: string;
  columns: { title: string; items: string[] }[];
  note: string;
  big?: string;
}) {
  return (
    <footer className="border-t border-d-line pt-16 pb-10">
      <DContainer>
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            {brand}
            <p className="mt-4 max-w-sm text-sm leading-relaxed opacity-70">{tagline}</p>
          </div>
          {columns.map((col) => (
            <div key={col.title} className="md:col-span-2">
              <p className="text-xs uppercase tracking-[0.14em] opacity-55">{col.title}</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.items.map((it) => (
                  <li key={it} className="opacity-80">
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {big && (
          <p className="d-display mt-16 select-none text-[clamp(4rem,2rem+12vw,16rem)] leading-[0.8] opacity-90" aria-hidden>
            {big}
          </p>
        )}
        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-d-line pt-6 text-xs opacity-60 md:flex-row">
          <span>{note}</span>
          <span>Contenido de demostración: negocio ficticio. Plantilla de Plinto.</span>
        </div>
      </DContainer>
    </footer>
  );
}

/** Two-column header used at the top of most demo sections. */
export function DSectionHead({
  eyebrow,
  title,
  text,
  action,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  text?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-12 grid gap-6 md:mb-16 md:grid-cols-12 md:items-end", className)}>
      <div className="md:col-span-7">
        {eyebrow && <DEyebrow className="mb-5">{eyebrow}</DEyebrow>}
        <DTitle size="lg">{title}</DTitle>
      </div>
      <div className="md:col-span-5 md:justify-self-end">
        {text && <p className="max-w-md text-[15px] leading-relaxed opacity-75">{text}</p>}
        {action && <div className="mt-5">{action}</div>}
      </div>
    </div>
  );
}
