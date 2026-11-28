"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  BookOpen,
  CalendarDays,
  Camera,
  ChartLine,
  CreditCard,

  Gauge,
  House,
  LayoutGrid,
  ListChecks,
  Scale,
  UserRound,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";

export type NavKey = "home" | "train" | "routines" | "exercises" | "progress" | "weight" | "composition" | "photos" | "classes" | "trainers" | "membership" | "profile";
const ITEMS: { key: NavKey; href: string; label: string; icon: LucideIcon; section: string }[] = [
  { key: "home", href: "/app", label: "Inicio", icon: House, section: "General" },
  { key: "train", href: "/app/entrenar", label: "Entrenar", icon: Activity, section: "Entrenamiento" },
  { key: "routines", href: "/app/rutinas", label: "Rutinas", icon: ListChecks, section: "Entrenamiento" },
  { key: "exercises", href: "/app/ejercicios", label: "Ejercicios", icon: BookOpen, section: "Entrenamiento" },
  { key: "progress", href: "/app/progreso", label: "Progreso", icon: ChartLine, section: "Entrenamiento" },
  { key: "weight", href: "/app/peso", label: "Peso y medidas", icon: Scale, section: "Cuerpo" },
  { key: "composition", href: "/app/composicion", label: "Composición", icon: Gauge, section: "Cuerpo" },
  { key: "photos", href: "/app/fotos", label: "Fotos", icon: Camera, section: "Cuerpo" },
  { key: "classes", href: "/app/clases", label: "Clases", icon: CalendarDays, section: "Gimnasio" },
  { key: "trainers", href: "/app/turnos", label: "Turnos", icon: UsersRound, section: "Gimnasio" },
  { key: "membership", href: "/app/membresia", label: "Membresía", icon: CreditCard, section: "Cuenta" },
  { key: "profile", href: "/app/perfil", label: "Perfil y QR", icon: UserRound, section: "Cuenta" },
];

const isActive = (pathname: string, href: string) => (href === "/app" ? pathname === "/app" : pathname.startsWith(href));

export function AppSidebar({ enabled }: { enabled: NavKey[] }) {
  const pathname = usePathname();
  const items = ITEMS.filter((i) => enabled.includes(i.key));
  const sections = [...new Set(items.map((i) => i.section))];
  return (
    <nav aria-label="App del socio" className="space-y-6">
      {sections.map((sec) => (
        <div key={sec}>
          <p className="eyebrow mb-2 px-3 text-[10px] text-muted">{sec}</p>
          <ul className="space-y-0.5">
            {items
              .filter((i) => i.section === sec)
              .map(({ key, href, label, icon: Icon }) => {
                const active = isActive(pathname, href);
                return (
                  <li key={key}>
                    <Link href={href} aria-current={active ? "page" : undefined} className={cn("flex items-center gap-3 rounded-btn px-3 py-2 text-sm transition-colors", active ? "bg-accent/12 font-semibold text-accent" : "text-fg/75 hover:bg-surface-2 hover:text-fg")}>
                      <Icon className="size-4.5" />
                      {label}
                    </Link>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Barra inferior para celulares (5 accesos + "Más"). */
export function AppBottomNav({ enabled }: { enabled: NavKey[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const main: NavKey[] = ["home", "train", "progress", "classes"];
  const mainItems = ITEMS.filter((i) => main.includes(i.key) && enabled.includes(i.key));
  const more = ITEMS.filter((i) => !main.includes(i.key) && enabled.includes(i.key));
  return (
    <>
      <nav aria-label="Navegación principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {mainItems.map(({ key, href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <li key={key}>
                <Link href={href} aria-current={active ? "page" : undefined} className={cn("flex flex-col items-center gap-1 py-2.5 text-[10.5px]", active ? "text-accent" : "text-fg/60")}>
                  <Icon className="size-5" />
                  {label.split(" ")[0]}
                </Link>
              </li>
            );
          })}
          <li>
            <button type="button" onClick={() => setOpen(true)} className={cn("flex w-full flex-col items-center gap-1 py-2.5 text-[10.5px]", open ? "text-accent" : "text-fg/60")} aria-expanded={open} aria-controls="mas-menu">
              <LayoutGrid className="size-5" />
              Más
            </button>
          </li>
        </ul>
      </nav>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Más secciones">
          <button type="button" className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} aria-label="Cerrar" />
          <div id="mas-menu" className="absolute inset-x-0 bottom-0 animate-rise rounded-t-[24px] border-t border-line bg-surface px-4 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] pt-3">
            <div className="mb-3 flex items-center justify-between px-2">
              <p className="font-semibold">Más secciones</p>
              <button type="button" onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-full bg-surface-2" aria-label="Cerrar">
                <X className="size-4" />
              </button>
            </div>
            <ul className="grid grid-cols-3 gap-2">
              {more.map(({ key, href, label, icon: Icon }) => (
                <li key={key}>
                  <Link href={href} className={cn("flex flex-col items-center gap-2 rounded-card border border-line px-2 py-4 text-center text-xs", isActive(pathname, href) ? "border-accent/50 text-accent" : "text-fg/80")}>
                    <Icon className="size-5" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}

