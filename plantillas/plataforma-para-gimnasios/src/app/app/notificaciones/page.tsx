import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq } from "drizzle-orm";
import { Bell, CheckCheck, Mail, Smartphone } from "lucide-react";
import { getDb, schema as s } from "@/db";
import { requireMember } from "@/server/access";
import { markNotificationsReadAction } from "@/server/actions/profile";
import { emailConfigured, pushConfigured } from "@/server/notify";
import { Card, EmptyState, PageHeader } from "@/components/ui/primitives";
import { SubmitButton } from "@/components/ui/form";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Notificaciones" };
const CH: Record<string, string> = { sent: "enviado", "skipped:no-provider": "sin proveedor configurado", "skipped:disabled": "desactivado", failed: "falló" };

export default async function NotificationsPage() {
  const { user, tenant } = await requireMember();
  const db = await getDb();
  const list = await db.select().from(s.notifications).where(and(eq(s.notifications.tenantId, tenant.id), eq(s.notifications.userId, user.id))).orderBy(desc(s.notifications.createdAt)).limit(100);
  const fmt = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tenant.settings.timezone });
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Cuenta"
        title="Notificaciones"
        actions={
          list.some((n) => !n.readAt) ? (
            <form action={markNotificationsReadAction}>
              <SubmitButton variant="secondary" size="sm">
                <CheckCheck className="size-4" /> Marcar todo como leído
              </SubmitButton>
            </form>
          ) : null
        }
      />
      <p className="mb-5 text-xs text-muted">
        Email: {emailConfigured() ? "configurado" : "sin proveedor configurado (no se envían)"} · Push: {pushConfigured() ? "configurado" : "sin claves configuradas (no se envían)"}.{" "}
        <Link href="/app/perfil#privacidad" className="underline">
          Preferencias
        </Link>
      </p>
      {list.length === 0 ? (
        <EmptyState icon={<Bell className="size-5" />} title="Sin notificaciones" />
      ) : (
        <ul className="space-y-2">
          {list.map((n) => (
            <li key={n.id}>
              <Card className={cn("p-4", !n.readAt && "border-accent/40")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-medium">
                      {!n.readAt && <span className="size-2 shrink-0 rounded-full bg-accent" aria-label="Sin leer" />}
                      {n.link ? (
                        <Link href={n.link} className="hover:text-accent">
                          {n.title}
                        </Link>
                      ) : (
                        n.title
                      )}
                    </p>
                    <p className="mt-1 text-sm text-muted">{n.body}</p>
                  </div>
                  <span className="shrink-0 text-xs text-muted">{fmt.format(n.createdAt)}</span>
                </div>
                {Object.keys(n.channels).length > 0 && (
                  <p className="mt-2 flex flex-wrap gap-3 text-[11px] text-muted">
                    {n.channels.email && (
                      <span className="flex items-center gap-1">
                        <Mail className="size-3" /> Email: {CH[n.channels.email] ?? n.channels.email}
                      </span>
                    )}
                    {n.channels.push && (
                      <span className="flex items-center gap-1">
                        <Smartphone className="size-3" /> Push: {CH[n.channels.push] ?? n.channels.push}
                      </span>
                    )}
                  </p>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
