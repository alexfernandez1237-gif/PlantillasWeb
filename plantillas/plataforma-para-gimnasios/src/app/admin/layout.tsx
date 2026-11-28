import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { requireStaffPage } from "@/server/staff";
import { isAdmin } from "@/server/auth";
import { demoEnabled } from "@/server/tenant";
import { logoutAction } from "@/server/actions/auth";
import { Logo } from "@/components/brand/logo";
import { DemoBanner } from "@/components/demo-banner";
import { Avatar, Badge } from "@/components/ui/primitives";
import { AdminMobileNav, AdminSidebar, type AdminNavKey } from "@/components/admin/nav";

export const metadata: Metadata = { title: { default: "Panel", template: "%s · Panel" }, robots: { index: false, follow: false } };
const ROLE = { owner: "Dueño", admin: "Administración", trainer: "Entrenador", member: "Socio" } as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, tenant } = await requireStaffPage();
  const admin = isAdmin(user.role);
  const f = tenant.features;
  const enabled: AdminNavKey[] = ["dash", "members"];
  if (f.checkIn) enabled.push("checkin");
  if (admin) enabled.push("plans", "payments");
  if (f.classes) enabled.push("classes");
  if (f.trainerBookings) enabled.push("appointments");
  if (admin) enabled.push("trainers");
  if (f.routines) enabled.push("routines", "exercises");
  if (admin) enabled.push("content", "brand", "audit");
  if (user.role === "owner") enabled.push("features");
  return (
    <div className="min-h-dvh">
      {demoEnabled(tenant) && <DemoBanner compact />}
      <div className="mx-auto flex max-w-[1500px]">
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line px-4 py-6 lg:flex">
          <div className="flex items-center justify-between px-3">
            <Logo brand={tenant.settings.brand} href="/admin" size="sm" />
          </div>
          <p className="mt-2 px-3 text-[11px] text-muted">Panel de gestión</p>
          <div className="no-scrollbar mt-6 flex-1 overflow-y-auto">
            <AdminSidebar enabled={enabled} />
          </div>
          <div className="space-y-1 border-t border-line pt-4">
            <Link href="/" target="_blank" className="flex items-center gap-3 rounded-btn px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-fg">
              <ExternalLink className="size-4.5" /> Ver sitio
            </Link>
            <form action={logoutAction}>
              <button className="flex w-full items-center gap-3 rounded-btn px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-fg">
                <LogOut className="size-4.5" /> Cerrar sesión
              </button>
            </form>
          </div>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-bg/85 px-4 backdrop-blur-xl md:px-8">
            <div className="flex items-center gap-3">
              <AdminMobileNav enabled={enabled} />
              <span className="lg:hidden">
                <Logo brand={tenant.settings.brand} href="/admin" size="sm" />
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Badge tone="accent" className="hidden sm:inline-flex">
                {ROLE[user.role]}
              </Badge>
              <span className="hidden text-sm sm:block">{user.name}</span>
              <Avatar name={user.name} size={36} />
            </div>
          </header>
          <main id="contenido" className="px-4 pb-16 pt-6 md:px-8 md:pt-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
