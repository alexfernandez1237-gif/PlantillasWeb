import type { Metadata } from "next";
import Link from "next/link";
import { and, count, eq, isNull } from "drizzle-orm";
import { Bell, LogOut } from "lucide-react";
import { getDb, schema as s } from "@/db";
import { requireMember } from "@/server/access";
import { demoEnabled } from "@/server/tenant";
import { logoutAction } from "@/server/actions/auth";
import { Logo } from "@/components/brand/logo";
import { DemoBanner } from "@/components/demo-banner";
import { Avatar } from "@/components/ui/primitives";
import { AppBottomNav, AppSidebar, type NavKey } from "@/components/app/nav";

export const metadata: Metadata = { title: { default: "Mi cuenta", template: "%s · Mi cuenta" }, robots: { index: false, follow: false } };

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const { user, tenant } = await requireMember();
  const f = tenant.features;
  const enabled: NavKey[] = ["home", "membership", "profile"];
  if (f.routines) enabled.push("routines", "exercises", "progress");
  if (f.workoutMode) enabled.push("train");
  if (f.bodyComposition) enabled.push("weight", "composition");
  if (f.progressPhotos) enabled.push("photos");
  if (f.classes) enabled.push("classes");
  if (f.trainerBookings) enabled.push("trainers");
  const db = await getDb();
  const [{ unread }] = await db
    .select({ unread: count() })
    .from(s.notifications)
    .where(and(eq(s.notifications.tenantId, tenant.id), eq(s.notifications.userId, user.id), isNull(s.notifications.readAt)));

  return (
    <div className="min-h-dvh">
      {demoEnabled(tenant) && user.isDemo && <DemoBanner compact />}
      <div className="mx-auto flex max-w-[1440px]">
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line px-4 py-6 lg:flex">
          <Logo brand={tenant.settings.brand} href="/" size="sm" className="px-3" />
          <div className="no-scrollbar mt-8 flex-1 overflow-y-auto">
            <AppSidebar enabled={enabled} />
          </div>
          <form action={logoutAction} className="border-t border-line pt-4">
            <button className="flex w-full items-center gap-3 rounded-btn px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-fg">
              <LogOut className="size-4.5" /> Cerrar sesión
            </button>
          </form>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-bg/85 px-4 backdrop-blur-xl md:px-8">
            <div className="lg:hidden">
              <Logo brand={tenant.settings.brand} href="/app" size="sm" />
            </div>
            <p className="hidden text-sm text-muted lg:block">
              Hola, <span className="font-semibold text-fg">{user.name.replace(" (demo)", "").split(" ")[0]}</span>
            </p>
            <div className="flex items-center gap-2">
              <Link href="/app/notificaciones" className="relative grid size-10 place-items-center rounded-full border border-line hover:border-fg/30" aria-label={`Notificaciones${unread ? `: ${unread} sin leer` : ""}`}>
                <Bell className="size-4.5" />
                {unread > 0 && <span className="num absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-fg">{unread > 9 ? "9+" : unread}</span>}
              </Link>
              <Link href="/app/perfil" aria-label="Mi perfil">
                <Avatar name={user.name} size={40} />
              </Link>
            </div>
          </header>
          <main id="contenido" className="px-4 pb-28 pt-6 md:px-8 md:pt-8 lg:pb-12">
            {children}
          </main>
        </div>
      </div>
      <AppBottomNav enabled={enabled} />
    </div>
  );
}
