"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/format";
import { IconClose, IconMenu } from "./icons";
import { Logo, type LogoProps } from "./logo";
import { ContactLink } from "./demo";

export interface HeaderProps {
  logo: LogoProps;
  homeHref: string;
  onHome: boolean;
  nav: { id: string; label: string }[];
  reserveLabel: string;
  strings: { openMenu: string; closeMenu: string; navigation: string };
  languages: { code: string; label: string; href: string; active: boolean }[];
  contact: { phoneLabel: string; phoneHref: string; whatsappHref: string; whatsappMessage: string; address: string; whatsappLabel: string };
  status?: React.ReactNode;
}

export function SiteHeader({ logo, homeHref, onHome, nav, reserveLabel, strings, languages, contact, status }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const href = (id: string) => (onHome ? `#${id}` : `${homeHref}#${id}`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Sección activa en la navegación: la que cruza la línea del 40% de la pantalla.
  // En secciones que no están en el menú (ej. reservas) no se marca ninguna.
  useEffect(() => {
    if (!onHome) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      const hit = nav.find((n) => {
        const r = document.getElementById(n.id)?.getBoundingClientRect();
        return r && r.top <= line && r.bottom > line;
      });
      setActive(hit?.id ?? "");
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [nav, onHome]);

  // Menú móvil: bloquea el scroll, cierra con Esc y mantiene el foco adentro
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = panelRef.current?.querySelector<HTMLElement>("a, button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && panelRef.current) {
        const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>("a, button"));
        const firstEl = items[0];
        const lastEl = items[items.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      toggleRef.current?.focus();
    };
  }, [open]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const solid = scrolled || !onHome;

  return (
    <header
      className={cn(
        "print-hidden fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-700",
        solid && !open ? "border-b border-paper/10 bg-ink/85 backdrop-blur-xl" : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-[var(--header-h)] max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
        <a href={onHome ? "#inicio" : homeHref} className="relative z-10 shrink-0" aria-label={logo.name}>
          <Logo {...logo} />
        </a>

        <nav aria-label={strings.navigation} className="hidden lg:block">
          <ul className="flex items-center gap-9">
            {nav.map((item) => (
              <li key={item.id}>
                <a
                  href={href(item.id)}
                  aria-current={active === item.id ? "true" : undefined}
                  className="link-grow text-[13px] tracking-[0.12em] text-paper/80 uppercase transition-colors hover:text-paper aria-[current=true]:text-paper"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="relative z-10 flex items-center gap-5">
          {languages.length > 1 && (
            <ul className="hidden items-center gap-3 text-[12px] tracking-[0.18em] uppercase lg:flex">
              {languages.map((l) => (
                <li key={l.code}>
                  <a
                    href={l.href}
                    hrefLang={l.code}
                    lang={l.code}
                    aria-current={l.active ? "true" : undefined}
                    aria-label={l.label}
                    className={cn("transition-colors", l.active ? "text-accent" : "text-paper/55 hover:text-paper")}
                  >
                    {l.code}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <a href={href("reservas")} className="btn btn-line hidden min-h-11 px-5 text-paper sm:inline-flex" style={{ ["--btn-line-hover" as string]: "var(--c-ink)" }}>
            <span>{reserveLabel}</span>
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="-mr-2 grid size-11 place-items-center text-paper lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? strings.closeMenu : strings.openMenu}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <IconClose size={24} /> : <IconMenu size={24} />}
          </button>
        </div>
      </div>

      {/* Menú móvil */}
      <div
        id="mobile-nav"
        ref={panelRef}
        hidden={!open}
        className="fixed inset-0 top-0 z-0 overflow-y-auto bg-ink lg:hidden"
        role="dialog"
        aria-modal="true"
        aria-label={strings.navigation}
      >
        <div className="flex min-h-dvh flex-col px-6 pt-[calc(var(--header-h)+2.5rem)] pb-10 sm:px-10">
          <nav aria-label={strings.navigation}>
            <ol className="space-y-1">
              {nav.map((item, i) => (
                <li key={item.id} className="fade-in" style={{ ["--d" as string]: `${80 + i * 70}ms` }}>
                  <a href={href(item.id)} onClick={() => setOpen(false)} className="group flex items-baseline gap-5 py-2.5">
                    <span className="numeral text-sm text-accent">{String(i + 1).padStart(2, "0")}</span>
                    <span className="display text-[2.6rem] leading-none transition-colors group-hover:text-accent xs:text-5xl">{item.label}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="fade-in mt-10" style={{ ["--d" as string]: "450ms" }}>
            <a href={href("reservas")} onClick={() => setOpen(false)} className="btn btn-accent w-full">
              <span>{reserveLabel}</span>
            </a>
          </div>

          <div className="fade-in mt-auto space-y-5 pt-12 text-sm text-paper/70" style={{ ["--d" as string]: "550ms" }}>
            {status && <div className="text-paper/85">{status}</div>}
            <p>{contact.address}</p>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <ContactLink href={contact.phoneHref} kind="phone" className="link-line text-paper">
                {contact.phoneLabel}
              </ContactLink>
              <ContactLink href={contact.whatsappHref} kind="whatsapp" message={contact.whatsappMessage} className="link-line text-paper">
                {contact.whatsappLabel}
              </ContactLink>
            </div>
            {languages.length > 1 && (
              <ul className="flex gap-5 pt-2 text-[12px] tracking-[0.18em] uppercase">
                {languages.map((l) => (
                  <li key={l.code}>
                    <a href={l.href} hrefLang={l.code} lang={l.code} aria-current={l.active ? "true" : undefined} className={l.active ? "text-accent" : "text-paper/60"}>
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
