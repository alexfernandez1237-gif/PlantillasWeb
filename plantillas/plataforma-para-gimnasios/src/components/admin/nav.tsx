"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BadgePercent,
  BookOpen,
  CalendarClock,
  CalendarDays,

  CreditCard,
  Gauge,
  LayoutTemplate,
  ListChecks,
  Menu,
  Palette,
  ScanLine,
  ShieldCheck,
  ToggleRight,
  UserCog,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";

export type AdminNavKey = "dash" | "members" | "checkin" | "plans" | "payments" | "classes" | "trainers" | "appointments" | "routines" | "exercises" | "content" | "brand" | "features" | "audit";
const ITEMS: { key: AdminNavKey; href: string; label: string; icon: LucideIcon; section: string }[] = [
  { key: "dash", href: "/admin", label: "Resumen", icon: Gauge, section: "General" },
  { key: "members", href: "/admin/socios", label: "Socios", icon: Users, section: "General" },
  { key: "checkin", href: "/admin/checkin", label: "Check-in", icon: ScanLine, section: "General" },
  { key: "plans", href: "/admin/planes", label: "Planes y promos", icon: BadgePercent, section: "Comercial" },
  { key: "payments", href: "/admin/pagos", label: "Pagos", icon: CreditCard, section: "Comercial" },
  { key: "classes", href: "/admin/clases", label: "Clases", icon: CalendarDays, section: "Operación" },
  { key: "appointments", href: "/admin/turnos", label: "Turnos", icon: CalendarClock, section: "Operación" },
  { key: "trainers", href: "/admin/entrenadores", label: "Entrenadores", icon: UserCog, section: "Operación" },
  { key: "routines", href: "/admin/rutinas", label: "Rutinas", icon: ListChecks, section: "Entrenamiento" },
  { key: "exercises", href: "/admin/ejercicios", label: "Ejercicios", icon: BookOpen, section: "Entrenamiento" },
  { key: "content", href: "/admin/contenido", label: "Contenido del sitio", icon: LayoutTemplate, section: "Sitio y marca" },
  { key: "brand", href: "/admin/marca", label: "Marca y colores", icon: Palette, section: "Sitio y marca" },
  { key: "features", href: "/admin/funciones", label: "Funciones", icon: ToggleRight, section: "Sistema" },
  { key: "audit", href: "/admin/auditoria", label: "Auditoría", icon: ShieldCheck, section: "Sistema" },
];
const active = (p: string, href: string) => (href === "/admin" ? p === "/admin" : p.startsWith(href));

function List({ enabled }: { enabled: AdminNavKey[] }) {
  const pathname = usePathname();
  const items = ITEMS.filter((i) => enabled.includes(i.key));
  return (
    <nav aria-label="Panel de administración" className="space-y-5">
      {[...new Set(items.map((i) => i.section))].map((sec) => (
        <div key={sec}>
          <p className="eyebrow mb-1.5 px-3 text-[10px] text-muted">{sec}</p>
          <ul className="space-y-0.5">
            {items
              .filter((i) => i.section === sec)
              .map(({ key, href, label, icon: Icon }) => (
                <li key={key}>
                  <Link href={href} aria-current={active(pathname, href) ? "page" : undefined} className={cn("flex items-center gap-3 rounded-btn px-3 py-2 text-sm", active(pathname, href) ? "bg-accent/12 font-semibold text-accent" : "text-fg/75 hover:bg-surface-2 hover:text-fg")}>
                    <Icon className="size-4.5" />
                    {label}
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function AdminSidebar({ enabled }: { enabled: AdminNavKey[] }) {
  return <List enabled={enabled} />;
}

export function AdminMobileNav({ enabled }: { enabled: AdminNavKey[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-full border border-line lg:hidden" aria-label="Abrir menú" aria-expanded={open}>
        <Menu className="size-5" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menú del panel">
          <button type="button" className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} aria-label="Cerrar" />
          <div className="absolute inset-y-0 left-0 w-72 animate-[fade_.2s_ease] overflow-y-auto border-r border-line bg-surface p-4">
            <button type="button" onClick={() => setOpen(false)} className="mb-4 ml-auto grid size-9 place-items-center rounded-full bg-surface-2" aria-label="Cerrar">
              <X className="size-4" />
            </button>
            <List enabled={enabled} />
          </div>
        </div>
      )}
    </>
  );
}

