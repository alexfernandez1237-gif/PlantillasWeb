import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq } from "drizzle-orm";
import { Check, Clock, Minus, Receipt } from "lucide-react";
import { getDb, schema as s } from "@/db";
import { requireMember } from "@/server/access";
import { cancelPendingMembershipAction } from "@/server/actions/membership";
import { diffDays } from "@/lib/dates";
import { DURATION_LABEL, formatMoney } from "@/lib/pricing";
import { Badge, Card, PageHeader, Progress, SectionTitle } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import { ConfirmSubmit } from "@/components/ui/form";
import { dateLabel } from "@/components/app/format";

export const metadata: Metadata = { title: "Membresía" };
const PAY_STATUS = { approved: { t: "Acreditado", tone: "ok" }, pending: { t: "Pendiente", tone: "warn" }, rejected: { t: "Rechazado", tone: "danger" }, refunded: { t: "Devuelto", tone: "neutral" } } as const;
const METHOD = { mercadopago: "Mercado Pago", cash: "Efectivo", transfer: "Transferencia", card: "Tarjeta", other: "Otro" } as const;

export default async function MembershipPage({ searchParams }: { searchParams: Promise<{ pedido?: string }> }) {
  const sp = await searchParams;
  const { user, tenant, membership, entitlements } = await requireMember();
  const st = tenant.settings;
  const money = (c: number) => formatMoney(c, st.currency, st.locale);
  const db = await getDb();
  const payments = await db
    .select({ p: s.payments, plan: s.plans.name })
    .from(s.payments)
    .leftJoin(s.plans, eq(s.plans.id, s.payments.planId))
    .where(and(eq(s.payments.tenantId, tenant.id), eq(s.payments.userId, user.id)))
    .orderBy(desc(s.payments.createdAt));
  const { active, upcoming, pending, today } = membership;
  const daysLeft = active ? diffDays(active.m.endsAt, today) + 1 : 0;
  const total = active ? diffDays(active.m.endsAt, active.m.startsAt) + 1 : 1;
  const pendingPay = pending ? payments.find((x) => x.p.membershipId === pending.m.id && x.p.status === "pending") : null;
  const ent = [
    { l: "Rutinas y modo entrenamiento", v: entitlements.routines },
    { l: "Seguimiento de progreso", v: entitlements.progress },
    { l: "Clases grupales", v: entitlements.classes === "all" ? "Todas" : entitlements.classes === "selected" ? "Seleccionadas" : false },
    { l: "Turnos con entrenador por mes", v: entitlements.trainerSessionsPerMonth || false },
    { l: "Evaluaciones físicas", v: entitlements.assessments },
    { l: "Invitados por mes", v: entitlements.guestPasses || false },
  ];

  return (
    <div className="space-y-4">
      <PageHeader eyebrow="Cuenta" title="Membresía" />
      {pending && (
        <Card className="border-warn/40 p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <Badge tone="warn">
                <Clock className="size-3" /> Pendiente de pago
              </Badge>
              <p className="display mt-3 text-2xl">
                Plan {pending.plan.name} · {DURATION_LABEL[pending.m.duration]}
              </p>
              <p className="mt-1 text-sm text-muted">
                {pendingPay?.p.method === "mercadopago" ? "Esperando la confirmación de Mercado Pago." : "Acercate a recepción para abonarlo. Se activa en cuanto se registre el pago."}
              </p>
              {pendingPay && (
                <p className="mt-3 text-sm">
                  Total: <strong className="num">{money(pendingPay.p.amountCents)}</strong> · Código de pedido: <code className="num rounded bg-bg px-1.5 py-0.5 text-accent">{pendingPay.p.id.slice(0, 8).toUpperCase()}</code>
                </p>
              )}
              {sp.pedido && <p className="mt-2 text-xs text-ok">Pedido registrado. No se realizó ningún cobro.</p>}
            </div>
            <form action={cancelPendingMembershipAction}>
              <input type="hidden" name="id" value={pending.m.id} />
              <ConfirmSubmit confirm="¿Cancelar este pedido de membresía?" variant="ghost">
                Cancelar pedido
              </ConfirmSubmit>
            </form>
          </div>
        </Card>
      )}
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Card className="p-5 md:p-7">
          {active ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted">Plan actual</p>
                  <p className="display mt-1 text-4xl">{active.plan.name}</p>
                  <p className="mt-1 text-sm text-muted">
                    {DURATION_LABEL[active.m.duration]} · del {dateLabel(active.m.startsAt)} al {dateLabel(active.m.endsAt, { day: "numeric", month: "long", year: "numeric" })}
                  </p>
                </div>
                <Badge tone={daysLeft <= 7 ? "warn" : "ok"}>{daysLeft <= 7 ? "Vence pronto" : "Activa"}</Badge>
              </div>
              <div className="mt-6">
                <div className="mb-2 flex justify-between text-sm">
                  <span>{daysLeft} días restantes</span>
                  <span className="text-muted">{Math.round(((total - daysLeft) / total) * 100)}% usado</span>
                </div>
                <Progress value={(daysLeft / total) * 100} tone={daysLeft <= 7 ? "warn" : "accent"} />
              </div>
              {upcoming && <p className="mt-4 text-sm text-ok">Ya renovaste: el plan {upcoming.plan.name} empieza el {dateLabel(upcoming.m.startsAt)}.</p>}
              <p className="mt-4 text-xs text-muted">{active.plan.renewalNote}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link href={`/sumate?plan=${active.plan.id}&duracion=${active.m.duration}`} className={buttonClass("primary", "md")}>
                  Renovar
                </Link>
                <Link href="/membresias" className={buttonClass("outline", "md")}>
                  Cambiar de plan
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="display text-3xl">Sin membresía activa</p>
              <p className="mt-2 text-muted">Elegí un plan para reservar clases, usar tu rutina y entrenar con la app.</p>
              <Link href="/membresias" className={buttonClass("primary", "md", "mt-6")}>
                Ver planes
              </Link>
            </>
          )}
        </Card>
        <Card className="p-5 md:p-6">
          <SectionTitle title="Tu plan incluye" />
          <ul className="space-y-2.5 text-sm">
            {ent.map((e) => (
              <li key={e.l} className="flex items-center justify-between gap-3">
                <span className={e.v ? "" : "text-muted"}>{e.l}</span>
                {e.v === true ? <Check className="size-4 text-accent" aria-label="Incluido" /> : e.v === false ? <Minus className="size-4 text-fg/30" aria-label="No incluido" /> : <span className="num font-semibold">{e.v}</span>}
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Card className="p-5 md:p-6">
        <SectionTitle title={<span className="flex items-center gap-2"><Receipt className="size-4 text-accent" /> Pagos</span>} />
        {payments.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-left text-xs text-muted">
                <tr>
                  <th className="py-2 font-normal">Fecha</th>
                  <th className="py-2 font-normal">Concepto</th>
                  <th className="py-2 font-normal">Medio</th>
                  <th className="py-2 font-normal">Estado</th>
                  <th className="py-2 text-right font-normal">Monto</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(({ p, plan }) => (
                  <tr key={p.id} className="border-t border-line">
                    <td className="py-2.5">{new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", year: "numeric", timeZone: st.timezone }).format(p.createdAt)}</td>
                    <td>
                      {plan ? `Plan ${plan}` : "Pago"}
                      {p.duration ? ` · ${DURATION_LABEL[p.duration]}` : ""}
                      {p.promotionCode && <span className="ml-1 text-xs text-muted">({p.promotionCode})</span>}
                    </td>
                    <td className="text-muted">{METHOD[p.method]}</td>
                    <td>
                      <Badge tone={PAY_STATUS[p.status].tone}>{PAY_STATUS[p.status].t}</Badge>
                    </td>
                    <td className="num text-right">{money(p.amountCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted">Todavía no hay pagos.</p>
        )}
      </Card>
    </div>
  );
}
