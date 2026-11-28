import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, gte, lt, sql, type SQL } from "drizzle-orm";
import { Check, X } from "lucide-react";
import { getDb, schema as s } from "@/db";
import { requireAdminPage } from "@/server/staff";
import { approvePendingPaymentAction, rejectPendingPaymentAction } from "@/server/actions/admin/members";
import { markWithdrawalProcessedAction } from "@/server/actions/admin/commerce";
import { addMonths, todayIn, zonedToUtc } from "@/lib/dates";
import { DURATION_LABEL, formatMoney } from "@/lib/pricing";
import { Badge, Card, PageHeader, SectionTitle, Stat } from "@/components/ui/primitives";
import { ConfirmSubmit, SubmitButton } from "@/components/ui/form";
import { mpAccessToken } from "@/server/payments/mercadopago";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Pagos" };
const STATUS = { approved: ["Acreditado", "ok"], pending: ["Pendiente", "warn"], rejected: ["Rechazado", "danger"], refunded: ["Devuelto", "neutral"] } as const;
const METHOD = { mercadopago: "Mercado Pago", cash: "Efectivo", transfer: "Transferencia", card: "Tarjeta", other: "Otro" } as const;

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ estado?: string; medio?: string; mes?: string }> }) {
  const sp = await searchParams;
  const { tenant } = await requireAdminPage();
  const st = tenant.settings;
  const tz = st.timezone;
  const money = (c: number) => formatMoney(c, st.currency, st.locale);
  const month = /^\d{4}-\d{2}$/.test(sp.mes ?? "") ? sp.mes! : todayIn(tz).slice(0, 7);
  const from = zonedToUtc(`${month}-01`, "00:00", tz);
  const to = zonedToUtc(addMonths(`${month}-01`, 1), "00:00", tz);
  const conds: SQL[] = [eq(s.payments.tenantId, tenant.id), gte(s.payments.createdAt, from), lt(s.payments.createdAt, to)];
  if (sp.estado && sp.estado in STATUS) conds.push(eq(s.payments.status, sp.estado as keyof typeof STATUS));
  if (sp.medio && sp.medio in METHOD) conds.push(eq(s.payments.method, sp.medio as keyof typeof METHOD));
  const db = await getDb();
  const [rows, totals, pendingAll, withdrawals] = await Promise.all([
    db
      .select({ p: s.payments, user: s.users, plan: s.plans.name })
      .from(s.payments)
      .innerJoin(s.users, eq(s.users.id, s.payments.userId))
      .leftJoin(s.plans, eq(s.plans.id, s.payments.planId))
      .where(and(...conds))
      .orderBy(desc(s.payments.createdAt))
      .limit(200),
    db
      .select({ method: s.payments.method, total: sql<number>`sum(${s.payments.amountCents})::bigint`, n: sql<number>`count(*)::int` })
      .from(s.payments)
      .where(and(eq(s.payments.tenantId, tenant.id), eq(s.payments.status, "approved"), gte(s.payments.approvedAt, from), lt(s.payments.approvedAt, to)))
      .groupBy(s.payments.method),
    db
      .select({ p: s.payments, user: s.users.name, plan: s.plans.name })
      .from(s.payments)
      .innerJoin(s.users, eq(s.users.id, s.payments.userId))
      .leftJoin(s.plans, eq(s.plans.id, s.payments.planId))
      .where(and(eq(s.payments.tenantId, tenant.id), eq(s.payments.status, "pending")))
      .orderBy(desc(s.payments.createdAt)),
    db.select().from(s.withdrawalRequests).where(eq(s.withdrawalRequests.tenantId, tenant.id)).orderBy(desc(s.withdrawalRequests.createdAt)).limit(20),
  ]);
  const total = totals.reduce((a, t) => a + Number(t.total), 0);
  const months = Array.from({ length: 12 }, (_, i) => addMonths(`${todayIn(tz).slice(0, 7)}-01`, -i).slice(0, 7));
  const qs = (patch: Record<string, string | undefined>) => `/admin/pagos?${new URLSearchParams(Object.entries({ mes: month, estado: sp.estado, medio: sp.medio, ...patch }).filter(([, v]) => v) as [string, string][])}`;
  const fmt = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tz });

  return (
    <div className="space-y-4">
      <PageHeader eyebrow="Comercial" title="Pagos" description={mpAccessToken(tenant) && !tenant.isDemo ? "Mercado Pago está conectado: los pagos online se acreditan solos." : "Mercado Pago no está configurado: la contratación online está deshabilitada y se cobra en recepción."} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Facturado en el mes" value={money(total)} sub="Pagos acreditados" accent />
        {(["mercadopago", "cash", "transfer"] as const).map((m) => {
          const t = totals.find((x) => x.method === m);
          return <Stat key={m} label={METHOD[m]} value={money(Number(t?.total ?? 0))} sub={`${t?.n ?? 0} pagos`} />;
        })}
      </div>

      {pendingAll.length > 0 && (
        <Card className="border-warn/40 p-5 md:p-6">
          <SectionTitle title={`Pendientes de cobro · ${pendingAll.length}`} />
          <ul className="divide-y divide-line">
            {pendingAll.map(({ p, user, plan }) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <Link href={`/admin/socios/${p.userId}`} className="font-medium hover:text-accent">
                    {user}
                  </Link>
                  <span className="block text-xs text-muted">
                    {plan} {p.duration && `· ${DURATION_LABEL[p.duration]}`} · pedido {p.id.slice(0, 8).toUpperCase()} · {fmt.format(p.createdAt)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="num font-semibold">{money(p.amountCents)}</span>
                  {p.method === "mercadopago" ? (
                    <Badge tone="info">Esperando a Mercado Pago</Badge>
                  ) : (
                    <>
                      <form action={approvePendingPaymentAction} className="flex items-center gap-1.5">
                        <input type="hidden" name="id" value={p.id} />
                        <select name="method" className="field w-auto py-1.5 text-xs" aria-label="Medio de pago">
                          <option value="cash">Efectivo</option>
                          <option value="transfer">Transferencia</option>
                          <option value="card">Tarjeta</option>
                        </select>
                        <SubmitButton size="sm">
                          <Check className="size-3.5" /> Cobrado
                        </SubmitButton>
                      </form>
                      <form action={rejectPendingPaymentAction}>
                        <input type="hidden" name="id" value={p.id} />
                        <ConfirmSubmit confirm="¿Anular este pedido?" variant="ghost">
                          <X className="size-3.5" />
                          <span className="sr-only">Anular</span>
                        </ConfirmSubmit>
                      </form>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card className="p-5 md:p-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <form className="flex flex-wrap gap-2">
            <select name="mes" defaultValue={month} className="field w-auto py-2 text-sm" aria-label="Mes">
              {months.map((m) => (
                <option key={m} value={m}>
                  {new Intl.DateTimeFormat("es-AR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${m}-01T00:00:00Z`))}
                </option>
              ))}
            </select>
            <select name="estado" defaultValue={sp.estado ?? ""} className="field w-auto py-2 text-sm" aria-label="Estado">
              <option value="">Todos los estados</option>
              {Object.entries(STATUS).map(([k, [l]]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
            <select name="medio" defaultValue={sp.medio ?? ""} className="field w-auto py-2 text-sm" aria-label="Medio">
              <option value="">Todos los medios</option>
              {Object.entries(METHOD).map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
            <button className="rounded-btn border border-line px-4 text-sm hover:border-fg/40">Filtrar</button>
          </form>
          {(sp.estado || sp.medio) && (
            <Link href={qs({ estado: undefined, medio: undefined })} className="text-xs text-muted underline">
              Limpiar
            </Link>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="text-left text-xs text-muted">
              <tr>
                <th className="py-2 font-normal">Fecha</th>
                <th className="py-2 font-normal">Socio</th>
                <th className="py-2 font-normal">Concepto</th>
                <th className="py-2 font-normal">Medio</th>
                <th className="py-2 font-normal">Estado</th>
                <th className="py-2 text-right font-normal">Monto</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ p, user, plan }) => (
                <tr key={p.id} className="border-t border-line">
                  <td className="py-2.5 text-xs text-muted">{fmt.format(p.createdAt)}</td>
                  <td>
                    <Link href={`/admin/socios/${user.id}`} className="hover:text-accent">
                      {user.name}
                    </Link>
                  </td>
                  <td>
                    {plan ?? "—"} {p.duration && <span className="text-xs text-muted">· {DURATION_LABEL[p.duration]}</span>} {p.promotionCode && <Badge className="ml-1">{p.promotionCode}</Badge>}
                  </td>
                  <td className="text-muted">{METHOD[p.method]}</td>
                  <td>
                    <Badge tone={STATUS[p.status][1]}>{STATUS[p.status][0]}</Badge>
                  </td>
                  <td className={cn("num text-right", p.status !== "approved" && "text-muted")}>{money(p.amountCents)}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-muted">
                    Sin pagos con esos filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">Facturación = suma de pagos acreditados. No descuenta comisiones, impuestos ni gastos.</p>
      </Card>

      <Card className="p-5 md:p-6">
        <SectionTitle title="Solicitudes de arrepentimiento" />
        {withdrawals.length ? (
          <ul className="divide-y divide-line">
            {withdrawals.map((w) => (
              <li key={w.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p>
                    <code className="num text-accent">{w.code}</code> · {w.name} · {w.email}
                    {w.documentId && ` · DNI ${w.documentId}`}
                  </p>
                  {w.details && <p className="text-xs text-muted">{w.details}</p>}
                  <p className="text-xs text-muted">{fmt.format(w.createdAt)}</p>
                </div>
                {w.status === "received" ? (
                  <form action={markWithdrawalProcessedAction}>
                    <input type="hidden" name="id" value={w.id} />
                    <SubmitButton size="sm" variant="secondary">
                      Marcar resuelta
                    </SubmitButton>
                  </form>
                ) : (
                  <Badge tone="ok">Resuelta</Badge>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">No hay solicitudes.</p>
        )}
        <p className="mt-3 text-xs text-muted">Recordá: la revocación se puede pedir dentro de los 10 días de la contratación online y la devolución no puede tener costo para el socio.</p>
      </Card>
    </div>
  );
}
