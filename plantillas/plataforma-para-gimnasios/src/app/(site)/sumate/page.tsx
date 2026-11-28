import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { Building2, CreditCard, Info, Lock, TriangleAlert } from "lucide-react";
import { getDb, schema as s } from "@/db";
import { getSession } from "@/server/auth";
import { getTenant } from "@/server/tenant";
import { currentMembership, findPromotion, quote } from "@/server/memberships";
import { onlinePaymentsAvailable } from "@/server/payments/mercadopago";
import { checkoutAction } from "@/server/actions/checkout";
import { DURATION_LABEL, formatMoney, type Duration } from "@/lib/pricing";
import { SubmitButton } from "@/components/ui/form";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = { title: "Contratar membresía", robots: { index: false } };

export default async function JoinPage({ searchParams }: { searchParams: Promise<{ plan?: string; duracion?: string; codigo?: string; error?: string }> }) {
  const sp = await searchParams;
  const tenant = await getTenant();
  const st = tenant.settings;
  const self = `/sumate?plan=${sp.plan ?? ""}&duracion=${sp.duracion ?? ""}${sp.codigo ? `&codigo=${encodeURIComponent(sp.codigo)}` : ""}`;
  const session = await getSession();
  if (!session) redirect(`/registro?next=${encodeURIComponent(self)}`);
  if (session.user.role !== "member") redirect("/admin/membresias");

  const db = await getDb();
  const duration = (["monthly", "quarterly", "annual"].includes(sp.duracion ?? "") ? sp.duracion : "monthly") as Duration;
  const [plan] = sp.plan && /^[0-9a-f-]{36}$/.test(sp.plan) ? await db.select().from(s.plans).where(and(eq(s.plans.id, sp.plan), eq(s.plans.tenantId, tenant.id), eq(s.plans.active, true))) : [];
  if (!plan) redirect("/membresias");
  const promoResult = sp.codigo ? await findPromotion(tenant, sp.codigo, plan.id) : null;
  const q = quote(plan, duration, promoResult?.promo ?? null);
  const online = onlinePaymentsAvailable(tenant);
  const { active } = await currentMembership(tenant, session.user.id);
  const money = (c: number) => formatMoney(c, st.currency, st.locale);
  const fmtDate = (d: string) => new Intl.DateTimeFormat(st.locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:px-8 md:py-20 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <p className="eyebrow text-accent">Contratar membresía</p>
        <h1 className="display mt-4 text-4xl md:text-6xl">
          Plan {plan.name} · {DURATION_LABEL[duration].toLowerCase()}
        </h1>
        <p className="mt-3 text-muted">Hola {session.user.name.split(" ")[0]}. Revisá el resumen y elegí cómo pagar.</p>
        {active && (
          <p className="mt-6 flex gap-3 rounded-card border border-info/30 bg-info/8 p-4 text-sm">
            <Info className="mt-0.5 size-4 shrink-0 text-info" />
            <span>
              Ya tenés el plan {active.plan.name} vigente hasta el {fmtDate(active.m.endsAt)}. El nuevo período empieza al día siguiente.
            </span>
          </p>
        )}
        {sp.error && (
          <p role="alert" className="mt-6 flex gap-3 rounded-card bg-danger/10 p-4 text-sm text-danger">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            {sp.error}
          </p>
        )}

        <form method="get" action="/sumate" className="mt-8 card p-5">
          <input type="hidden" name="plan" value={plan.id} />
          <input type="hidden" name="duracion" value={duration} />
          <label htmlFor="codigo" className="text-sm font-medium">
            Código de descuento
          </label>
          <div className="mt-2 flex gap-2">
            <input id="codigo" name="codigo" defaultValue={sp.codigo ?? ""} className="field uppercase" placeholder="Ej. VERANO26" autoComplete="off" />
            <button className={buttonClass("secondary", "md")}>Aplicar</button>
          </div>
          {promoResult?.error && <p className="mt-2 text-sm text-danger">{promoResult.error}</p>}
          {promoResult?.promo && <p className="mt-2 text-sm text-ok">✓ {promoResult.promo.title} aplicado.</p>}
        </form>

        <form action={checkoutAction} className="mt-6 space-y-3">
          <input type="hidden" name="plan" value={plan.id} />
          <input type="hidden" name="duracion" value={duration} />
          {promoResult?.promo && <input type="hidden" name="codigo" value={promoResult.promo.code} />}
          <fieldset className="space-y-3">
            <legend className="mb-3 text-sm font-medium">Forma de pago</legend>
            <label className={`card flex cursor-pointer items-start gap-4 p-5 has-[:checked]:border-accent ${online ? "" : "pointer-events-none opacity-50"}`}>
              <input type="radio" name="metodo" value="mercadopago" defaultChecked={online} disabled={!online} className="mt-1 size-4 accent-[var(--c-accent)]" />
              <span className="flex-1">
                <span className="flex items-center gap-2 font-semibold">
                  <CreditCard className="size-4 text-accent" /> Pagar online con Mercado Pago
                </span>
                <span className="mt-1 block text-sm text-muted">
                  {online ? "Tarjeta, débito o dinero en cuenta. La membresía se activa cuando Mercado Pago confirma el pago." : tenant.isDemo ? "Deshabilitado en la demo: no se procesan pagos reales." : "Todavía no disponible en este gimnasio."}
                </span>
              </span>
            </label>
            <label className="card flex cursor-pointer items-start gap-4 p-5 has-[:checked]:border-accent">
              <input type="radio" name="metodo" value="recepcion" defaultChecked={!online} className="mt-1 size-4 accent-[var(--c-accent)]" />
              <span className="flex-1">
                <span className="flex items-center gap-2 font-semibold">
                  <Building2 className="size-4 text-accent" /> Reservar y pagar en recepción
                </span>
                <span className="mt-1 block text-sm text-muted">Queda pendiente hasta que abones en el gimnasio (efectivo, débito o transferencia).</span>
              </span>
            </label>
          </fieldset>
          <label className="flex items-start gap-3 pt-2 text-sm text-muted">
            <input type="checkbox" name="terminos" required className="mt-0.5 size-4 accent-[var(--c-accent)]" />
            <span>
              Acepto los{" "}
              <Link href="/terminos" target="_blank" className="text-fg underline underline-offset-2">
                términos y condiciones
              </Link>{" "}
              de la membresía. Puedo arrepentirme dentro de los 10 días desde la contratación online.
            </span>
          </label>
          <SubmitButton size="lg" className="w-full" pendingText="Procesando…">
            <Lock className="size-4" /> Confirmar · {money(q.total)}
          </SubmitButton>
        </form>
      </div>

      <aside className="lg:pt-24">
        <div className="card sticky top-28 p-6">
          <p className="eyebrow text-muted">Resumen</p>
          <p className="display mt-3 text-3xl">{plan.name}</p>
          <p className="text-sm text-muted">{plan.tagline}</p>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Precio mensual</dt>
              <dd className="num">{money(plan.monthlyPriceCents)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Duración</dt>
              <dd>{DURATION_LABEL[duration]}</dd>
            </div>
            {q.savings > 0 && (
              <div className="flex justify-between text-ok">
                <dt>Descuento {DURATION_LABEL[duration].toLowerCase()} ({q.discountPct}%)</dt>
                <dd className="num">−{money(q.savings)}</dd>
              </div>
            )}
            {q.promoDiscount > 0 && (
              <div className="flex justify-between text-ok">
                <dt>Código {promoResult?.promo?.code}</dt>
                <dd className="num">−{money(q.promoDiscount)}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between border-t border-line pt-4">
              <dt className="font-semibold">Total</dt>
              <dd className="num text-2xl font-semibold">{money(q.total)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-muted">Precio final en {st.currency}. {plan.renewalNote}</p>
          <Link href="/membresias" className="mt-6 inline-block text-sm text-muted hover:text-fg">
            ← Cambiar de plan
          </Link>
        </div>
      </aside>
    </div>
  );
}
