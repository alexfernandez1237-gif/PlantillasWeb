import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search, UserPlus } from "lucide-react";
import { requireStaffPage } from "@/server/staff";
import { isAdmin } from "@/server/auth";
import { listMembers } from "@/server/queries/members-admin";
import { Avatar, Badge, Card, PageHeader } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import { dateLabel } from "@/components/app/format";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Socios" };
const STATES = [
  { k: "", l: "Todos" },
  { k: "activo", l: "Activos", tone: "ok" },
  { k: "pendiente", l: "Pago pendiente", tone: "warn" },
  { k: "vencido", l: "Vencidos", tone: "danger" },
  { k: "sin_plan", l: "Sin plan", tone: "neutral" },
  { k: "suspendido", l: "Suspendidos", tone: "neutral" },
] as const;
const PAGE = 25;

export default async function MembersPage({ searchParams }: { searchParams: Promise<{ q?: string; estado?: string; pagina?: string }> }) {
  const sp = await searchParams;
  const { user, tenant } = await requireStaffPage();
  const page = Math.max(1, Number(sp.pagina) || 1);
  const { rows, counts } = await listMembers(tenant, { q: sp.q, state: sp.estado, page, pageSize: PAGE + 1 });
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const qs = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams(Object.entries({ q: sp.q, estado: sp.estado, ...patch }).filter(([, v]) => v) as [string, string][]);
    return `/admin/socios?${p}`;
  };
  return (
    <div>
      <PageHeader
        eyebrow="Gestión"
        title="Socios"
        description={`${total} socios registrados.`}
        actions={
          isAdmin(user.role) ? (
            <Link href="/admin/socios/nuevo" className={buttonClass("primary", "md")}>
              <UserPlus className="size-4" /> Nuevo socio
            </Link>
          ) : null
        }
      />
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 md:mx-0 md:px-0">
          {STATES.map((s) => (
            <Link key={s.k} href={qs({ estado: s.k || undefined, pagina: undefined })} className={cn("shrink-0 rounded-full border px-3.5 py-1.5 text-sm", (sp.estado ?? "") === s.k ? "border-accent bg-accent text-accent-fg" : "border-line hover:border-fg/40")}>
              {s.l} <span className="num opacity-70">{s.k ? (counts[s.k] ?? 0) : total}</span>
            </Link>
          ))}
        </div>
        <form className="relative w-full lg:w-80">
          {sp.estado && <input type="hidden" name="estado" value={sp.estado} />}
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={sp.q ?? ""} placeholder="Buscar por nombre, email o teléfono" className="field pl-9" aria-label="Buscar socio" />
        </form>
      </div>
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-line text-left text-xs text-muted">
            <tr>
              <th className="px-4 py-3 font-normal">Socio</th>
              <th className="py-3 font-normal">Estado</th>
              <th className="py-3 font-normal">Plan</th>
              <th className="py-3 font-normal">Vence / venció</th>
              <th className="py-3 font-normal">Último ingreso</th>
              <th className="py-3" />
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, PAGE).map((m) => {
              const st = STATES.find((x) => x.k === m.state)!;
              return (
                <tr key={m.id} className="border-t border-line hover:bg-surface-2/40">
                  <td className="px-4 py-3">
                    <Link href={`/admin/socios/${m.id}`} className="flex items-center gap-3">
                      <Avatar name={m.name} size={34} />
                      <span className="min-w-0">
                        <span className="block font-medium hover:text-accent">{m.name}</span>
                        <span className="block truncate text-xs text-muted">{m.email}</span>
                      </span>
                    </Link>
                  </td>
                  <td>
                    <Badge tone={"tone" in st ? st.tone : "neutral"}>{st.l.replace(/s$/, "").replace("Pago pendiente", "Pago pendiente")}</Badge>
                  </td>
                  <td>{m.plan ?? <span className="text-muted">—</span>}</td>
                  <td className="num text-xs">{m.ends_at ? dateLabel(m.ends_at) : m.last_end ? <span className="text-muted">{dateLabel(m.last_end)}</span> : "—"}</td>
                  <td className="text-xs text-muted">{m.last_checkin ? new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", timeZone: tenant.settings.timezone }).format(new Date(m.last_checkin)) : "—"}</td>
                  <td className="pr-4 text-right">
                    <Link href={`/admin/socios/${m.id}`} className="text-xs text-muted hover:text-fg">
                      Ver ›
                    </Link>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">
                  No hay socios con ese filtro.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
      <div className="mt-4 flex justify-between text-sm">
        {page > 1 ? (
          <Link href={qs({ pagina: String(page - 1) })} className="flex items-center gap-1 text-muted hover:text-fg">
            <ChevronLeft className="size-4" /> Anterior
          </Link>
        ) : (
          <span />
        )}
        {rows.length > PAGE && (
          <Link href={qs({ pagina: String(page + 1) })} className="flex items-center gap-1 text-muted hover:text-fg">
            Siguiente <ChevronRight className="size-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
