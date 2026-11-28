"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const LINKS = [
  { href: "/#nosotros", label: "Nosotros" },
  { href: "/#instalaciones", label: "Instalaciones" },
  { href: "/clases", label: "Clases" },
  { href: "/#entrenadores", label: "Entrenadores" },
  { href: "/membresias", label: "Membresías" },
  { href: "/#contacto", label: "Contacto" },
];

export function SiteHeader({ logo, account, cta }: { logo: React.ReactNode; account: { href: string; label: string }; cta: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className={cn("sticky top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-300", scrolled || open ? "border-b border-line bg-bg/85 backdrop-blur-xl" : "border-b border-transparent")}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 md:h-[72px] md:px-8">
        {logo}
        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={cn("rounded-full px-3.5 py-2 text-[14px] text-fg/75 transition-colors hover:text-fg", pathname === l.href && "text-fg")}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Link href={account.href} className={buttonClass("ghost", "sm")}>
            {account.label}
          </Link>
          <Link href="/membresias" className={buttonClass("primary", "sm")}>
            {cta}
          </Link>
        </div>
        <button type="button" className="grid size-10 place-items-center rounded-full border border-line lg:hidden" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="menu-movil" aria-label={open ? "Cerrar menú" : "Abrir menú"}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <div id="menu-movil" className="h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-bg px-5 pb-10 pt-4 lg:hidden">
          <nav aria-label="Principal (móvil)" className="flex flex-col">
            {LINKS.map((l, i) => (
              <Link key={l.href} href={l.href} className="display animate-rise border-b border-line py-4 text-3xl" style={{ animationDelay: `${i * 40}ms` }}>
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-8 grid gap-3">
            <Link href="/membresias" className={buttonClass("primary", "lg", "w-full")}>
              {cta}
            </Link>
            <Link href={account.href} className={buttonClass("outline", "lg", "w-full")}>
              {account.label}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
