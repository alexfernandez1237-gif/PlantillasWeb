import type { Metadata } from "next";
import { and, desc, eq, like, type SQL } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import { requireAdminPage } from "@/server/staff";
import { Card, PageHeader } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Auditoría" };
const GROUPS = { "": "Todo", auth: "Accesos", payment: "Pagos", member: "Socios", photo: "Fotos", site: "Sitio", class: "Clases", routine: "Rutinas" } as const;

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ tipo?: string }> }) {
  const sp = await searchParams;
  const { tenant } = await requireAdminPage();
  const db = await getDb();
  const conds: SQL[] = [eq(s.auditLog.tenantId, tenant.id)];
  if (sp.tipo && sp.tipo in GROUPS && sp.tipo) conds.push(like(s.auditLog.action, `${sp.tipo}%`));
  const rows = await db.select({ a: s.auditLog, actor: s.users.name }).from(s.auditLog).leftJoin(s.users, eq(s.users.id, s.auditLog.actorId)).where(and(...conds)).orderBy(desc(s.auditLog.createdAt)).limit(200);
  const fmt = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tenant.settings.timezone });
  return (
    <div className="max-w-5xl">
      <PageHeader eyebrow="Sistema" title="Auditoría" description="Registro de acciones sensibles: accesos, pagos, cambios de staff, accesos a fotos y cambios del sitio." />
      <div className="mb-4 flex flex-wrap gap-1.5">
        {Object.entries(GROUPS).map(([k, l]) => (
          <a key={k} href={`/admin/auditoria${k ? `?tipo=${k}` : ""}`} className={`rounded-full border px-3 py-1.5 text-xs ${(sp.tipo ?? "") === k ? "border-accent bg-accent text-accent-fg" : "border-line"}`}>
            {l}
          </a>
        ))}
      </div>
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="text-left text-xs text-muted">
            <tr>
              <th className="px-4 py-3 font-normal">Fecha</th>
              <th className="py-3 font-normal">Quién</th>
              <th className="py-3 font-normal">Acción</th>
              <th className="py-3 font-normal">Detalle</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ a, actor }) => (
              <tr key={a.id} className="border-t border-line">
                <td className="num px-4 py-2 text-xs text-muted">{fmt.format(a.createdAt)}</td>
                <td>{actor ?? <span className="text-muted">Sistema</span>}</td>
                <td>
                  <code className="text-xs text-accent">{a.action}</code>
                </td>
                <td className="max-w-80 truncate text-xs text-muted">{Object.keys(a.meta).length ? JSON.stringify(a.meta) : a.entityId ? `${a.entity} ${a.entityId.slice(0, 8)}` : a.entity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
