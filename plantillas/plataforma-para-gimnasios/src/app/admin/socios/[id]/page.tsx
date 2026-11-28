import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq, gte, isNull } from "drizzle-orm";
import { ArrowLeft, Lock, ScanLine } from "lucide-react";
import { getDb, schema as s } from "@/db";
import { requireStaffPage } from "@/server/staff";
import { isAdmin } from "@/server/auth";
import { currentMembership } from "@/server/memberships";
import { getPlans } from "@/server/queries/site";
import { getSessionsList, getWeights } from "@/server/queries/member";
import { assignRoutineAction, checkInAction, registerPaymentAction, resetMemberPasswordAction, setMemberStatusAction } from "@/server/actions/admin/members";
import { DURATION_LABEL, formatMoney } from "@/lib/pricing";
import { ageFrom, diffDays } from "@/lib/dates";
import { GOALS } from "@/data/muscles";
import { ActionForm } from "@/components/ui/action-form";
import { ConfirmSubmit, SubmitButton } from "@/components/ui/form";
import { Avatar, Badge, Card, Label, SectionTitle, Stat } from "@/components/ui/primitives";
import { LineChart } from "@/components/viz/charts";
import { compact, dateLabel, kg } from "@/components/app/format";

export const metadata: Metadata = { title: "Socio" };
const PAY = { approved: ["Acreditado", "ok"], pending: ["Pendiente", "warn"], rejected: ["Rechazado", "danger"], refunded: ["Devuelto", "neutral"] } as const;
const METHOD = { mercadopago: "Mercado Pago", cash: "Efectivo", transfer: "Transferencia", card: "Tarjeta", other: "Otro" } as const;

export default async function MemberDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user: staff, tenant } = await requireStaffPage();
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = await getDb();
  const [m] = await db.select().from(s.users).where(and(eq(s.users.id, id), eq(s.users.tenantId, tenant.id), eq(s.users.role, "member")));
  if (!m) notFound();
  const admin = isAdmin(staff.role);
  const st = tenant.settings;
  const money = (c: number) => formatMoney(c, st.currency, st.locale);
  const [ms, plans, payments, routines, library, weights, sessions, checkins, photos] = await Promise.all([
    currentMembership(tenant, m.id),
    getPlans(tenant),
    admin ? db.select({ p: s.payments, plan: s.plans.name }).from(s.payments).leftJoin(s.plans, eq(s.plans.id, s.payments.planId)).where(and(eq(s.payments.tenantId, tenant.id), eq(s.payments.userId, m.id))).orderBy(desc(s.payments.createdAt)).limit(20) : Promise.resolve([]),
    db.select().from(s.routines).where(and(eq(s.routines.tenantId, tenant.id), eq(s.routines.ownerUserId, m.id))).orderBy(desc(s.routines.isActive)),
    db.select({ id: s.routines.id, name: s.routines.name }).from(s.routines).where(and(eq(s.routines.tenantId, tenant.id), isNull(s.routines.ownerUserId))),
    getWeights(tenant, m.id),
    getSessionsList(tenant, m.id, 5),
    db.select({ at: s.checkIns.at }).from(s.checkIns).where(and(eq(s.checkIns.tenantId, tenant.id), eq(s.checkIns.userId, m.id), gte(s.checkIns.at, new Date(Date.now() - 30 * 86_400_000)))),
    admin && m.sharePhotosWithStaff ? db.select().from(s.progressPhotos).where(and(eq(s.progressPhotos.tenantId, tenant.id), eq(s.progressPhotos.userId, m.id))).orderBy(desc(s.progressPhotos.date)).limit(6) : Promise.resolve([]),
  ]);
  const active = ms.active;
  const daysLeft = active ? diffDays(active.m.endsAt, ms.today) + 1 : 0;

  return (
    <div className="space-y-4">
      <Link href="/admin/socios" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Socios
      </Link>
      <Card className="flex flex-wrap items-center justify-between gap-4 p-5 md:p-6">
        <div className="flex items-center gap-4">
          <Avatar name={m.name} size={60} />
          <div>
            <h1 className="display text-2xl md:text-3xl">{m.name}</h1>
            <p className="text-sm text-muted">
              {m.email}
              {m.phone && ` · ${m.phone}`}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {m.status === "suspended" ? <Badge tone="danger">Suspendido</Badge> : active ? <Badge tone="ok">Activo · {active.plan.name}</Badge> : ms.pending ? <Badge tone="warn">Pago pendiente</Badge> : <Badge>Sin membresía vigente</Badge>}
              {m.goal && <Badge>{GOALS[m.goal]}</Badge>}
              {m.birthDate && <Badge>{ageFrom(m.birthDate, ms.today)} años</Badge>}
              {m.isDemo && <Badge tone="info">Demo</Badge>}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <ActionForm action={checkInAction} messageClassName="mt-2 max-w-64 text-xs">
            <input type="hidden" name="userId" value={m.id} />
            <SubmitButton variant="secondary" size="sm">
              <ScanLine className="size-4" /> Registrar ingreso
            </SubmitButton>
          </ActionForm>
          {admin && (
            <form action={setMemberStatusAction}>
              <input type="hidden" name="id" value={m.id} />
              <input type="hidden" name="status" value={m.status === "active" ? "suspended" : "active"} />
              <ConfirmSubmit confirm={m.status === "active" ? `¿Suspender a ${m.name}? No va a poder ingresar a la app.` : `¿Reactivar a ${m.name}?`} variant={m.status === "active" ? "danger" : "secondary"}>
                {m.status === "active" ? "Suspender" : "Reactivar"}
              </ConfirmSubmit>
            </form>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Membresía" value={active ? `${daysLeft} días` : "—"} sub={active ? `Vence ${dateLabel(active.m.endsAt)}` : "Sin plan vigente"} accent={!!active} />
        <Stat label="Ingresos (30 días)" value={checkins.length} />
        <Stat label="Entrenamientos" value={sessions.length ? `${sessions.length}+` : 0} sub={sessions[0] ? `Último: ${dateLabel(sessions[0].date)}` : undefined} />
        <Stat label="Peso" value={weights.length ? kg(weights.at(-1)!.weightKg) : "—"} sub={m.goalWeightKg ? `Meta ${kg(m.goalWeightKg)}` : undefined} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {admin && (
          <Card className="p-5 md:p-6">
            <SectionTitle title="Registrar pago y activar membresía" />
            <ActionForm action={registerPaymentAction} className="grid gap-3 sm:grid-cols-2" persist>
              <input type="hidden" name="userId" value={m.id} />
              <div>
                <Label htmlFor="plan">Plan</Label>
                <select id="plan" name="planId" className="field" defaultValue={active?.plan.id ?? plans[0]?.id}>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} · {money(p.monthlyPriceCents)}/mes
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="dur">Duración</Label>
                <select id="dur" name="duration" className="field" defaultValue={active?.m.duration ?? "monthly"}>
                  {(["monthly", "quarterly", "annual"] as const).map((d) => (
                    <option key={d} value={d}>
                      {DURATION_LABEL[d]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="method">Medio de pago</Label>
                <select id="method" name="method" className="field">
                  <option value="cash">Efectivo</option>
                  <option value="transfer">Transferencia</option>
                  <option value="card">Tarjeta (posnet)</option>
                  <option value="other">Otro</option>
                </select>
              </div>
              <div>
                <Label htmlFor="promo" hint="Opcional">
                  Código promocional
                </Label>
                <input id="promo" name="promo" className="field uppercase" />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="notes" hint="Opcional">
                  Nota interna
                </Label>
                <input id="notes" name="notes" maxLength={200} className="field" placeholder="Ej. N.º de comprobante" />
              </div>
              <div className="sm:col-span-2">
                <SubmitButton>Registrar pago</SubmitButton>
                <p className="mt-2 text-xs text-muted">Registrá solo cobros que ya recibiste. El precio se calcula con el plan, la duración y el código. Si tiene un plan vigente, el nuevo período arranca al terminar el actual.</p>
              </div>
            </ActionForm>
          </Card>
        )}
        <Card className="p-5 md:p-6">
          <SectionTitle title="Rutinas" />
          <ul className="mb-4 divide-y divide-line">
            {routines.map((r) => (
              <li key={r.id} className="flex items-center justify-between py-2 text-sm">
                <span>{r.name}</span>
                <span className="flex gap-1.5">
                  {r.isActive && <Badge tone="accent">Activa</Badge>}
                  {r.assignedById && <Badge tone="info">Asignada</Badge>}
                </span>
              </li>
            ))}
            {routines.length === 0 && <li className="py-2 text-sm text-muted">Sin rutinas.</li>}
          </ul>
          <ActionForm action={assignRoutineAction} className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <input type="hidden" name="userId" value={m.id} />
            <label className="flex-1">
              <span className="mb-1.5 block text-[13px] font-medium">Asignar de la biblioteca</span>
              <select name="routineId" className="field">
                {library.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>
            <SubmitButton variant="secondary">Asignar y activar</SubmitButton>
          </ActionForm>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="p-5 md:p-6">
          <SectionTitle title="Peso" />
          {weights.length > 1 ? (
            <LineChart series={[{ id: "w", label: "Peso", points: weights.slice(-90).map((w) => ({ x: w.date, y: w.weightKg })), area: true }]} goal={m.goalWeightKg ? { y: m.goalWeightKg, label: `Meta ${m.goalWeightKg} kg` } : null} unit="kg" height={200} ariaLabel={`Evolución del peso de ${m.name}`} showTable={false} />
          ) : (
            <p className="text-sm text-muted">Sin registros de peso.</p>
          )}
          <SectionTitle title="Últimos entrenamientos" className="mt-5" />
          <ul className="divide-y divide-line text-sm">
            {sessions.map((x) => (
              <li key={x.id} className="flex justify-between py-2">
                <span>
                  {x.title} <span className="text-xs text-muted">· {dateLabel(x.date)}</span>
                </span>
                <span className="num text-xs text-muted">
                  {x.sets} series · {compact(x.volume ?? 0)} kg
                </span>
              </li>
            ))}
            {sessions.length === 0 && <li className="py-2 text-muted">Sin entrenamientos registrados.</li>}
          </ul>
        </Card>
        {admin && (
          <Card className="p-5 md:p-6">
            <SectionTitle title="Membresías y pagos" />
            <div className="max-h-80 overflow-auto">
              <table className="w-full text-sm">
                <tbody>
                  {payments.map(({ p, plan }) => (
                    <tr key={p.id} className="border-t border-line first:border-0">
                      <td className="py-2">
                        {plan ?? "Pago"} {p.duration && <span className="text-xs text-muted">· {DURATION_LABEL[p.duration]}</span>}
                        <span className="block text-xs text-muted">
                          {new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", year: "numeric", timeZone: st.timezone }).format(p.createdAt)} · {METHOD[p.method]}
                        </span>
                      </td>
                      <td>
                        <Badge tone={PAY[p.status][1]}>{PAY[p.status][0]}</Badge>
                      </td>
                      <td className="num text-right">{money(p.amountCents)}</td>
                    </tr>
                  ))}
                  {payments.length === 0 && (
                    <tr>
                      <td className="py-2 text-muted">Sin pagos.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="mt-5 border-t border-line pt-4">
              <SectionTitle title="Acceso" />
              <ActionForm action={resetMemberPasswordAction} persist>
                <input type="hidden" name="id" value={m.id} />
                <SubmitButton variant="outline" size="sm">
                  Generar contraseña temporal
                </SubmitButton>
              </ActionForm>
            </div>
          </Card>
        )}
      </div>

      {admin && (
        <Card className="p-5 md:p-6">
          <SectionTitle title={<span className="flex items-center gap-2"><Lock className="size-4 text-accent" /> Fotos de progreso</span>} />
          {!m.sharePhotosWithStaff ? (
            <p className="text-sm text-muted">El socio no autorizó al staff a ver sus fotos. Son privadas.</p>
          ) : photos.length ? (
            <>
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {photos.map((p) => (
                  <li key={p.id} className="overflow-hidden rounded-btn border border-line">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/api/fotos/${p.id}`} alt={`Foto de progreso del ${p.date}`} loading="lazy" className="aspect-[3/4] w-full object-cover" />
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted">El socio autorizó el acceso. Cada visualización queda registrada en la auditoría.</p>
            </>
          ) : (
            <p className="text-sm text-muted">Sin fotos.</p>
          )}
        </Card>
      )}
    </div>
  );
}
