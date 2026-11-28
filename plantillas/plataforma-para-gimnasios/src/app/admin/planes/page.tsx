import type { Metadata } from "next";
import { and, eq } from "drizzle-orm";
import { getDb, schema as s } from "@/db";
import { requireAdminPage } from "@/server/staff";
import { getPlans } from "@/server/queries/site";
import { savePlanAction, savePromotionAction } from "@/server/actions/admin/commerce";
import { formatMoney, planPrice } from "@/lib/pricing";
import { zonedParts } from "@/lib/dates";
import { ActionForm } from "@/components/ui/action-form";
import { SubmitButton } from "@/components/ui/form";
import { Badge, Card, Label, PageHeader, SectionTitle } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Planes y promociones" };
type Plan = Awaited<ReturnType<typeof getPlans>>[number];
type Promo = typeof s.promotions.$inferSelect;
const chk = "flex items-center gap-2 text-sm";

function PlanForm({ p }: { p?: Plan }) {
  const e = p?.entitlements;
  return (
    <ActionForm action={savePlanAction} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={p?.id ?? ""} />
      <div>
        <Label htmlFor={`n-${p?.id}`}>Nombre</Label>
        <input id={`n-${p?.id}`} name="name" defaultValue={p?.name} required className="field" />
      </div>
      <div>
        <Label htmlFor={`pr-${p?.id}`}>Precio mensual ($)</Label>
        <input id={`pr-${p?.id}`} name="price" inputMode="numeric" defaultValue={p ? p.monthlyPriceCents / 100 : ""} required className="field num" />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor={`t-${p?.id}`}>Bajada</Label>
        <input id={`t-${p?.id}`} name="tagline" defaultValue={p?.tagline} className="field" />
      </div>
      <fieldset className="grid grid-cols-3 gap-2 sm:col-span-2">
        <legend className="mb-1.5 text-[13px] font-medium">Duraciones y descuentos</legend>
        <label className={chk}>
          <input type="checkbox" name="mEnabled" defaultChecked={p ? p.durations.monthly.enabled : true} className="size-4 accent-[var(--c-accent)]" /> Mensual
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="qEnabled" defaultChecked={p ? p.durations.quarterly.enabled : true} className="size-4 accent-[var(--c-accent)]" /> Trimestral
          <input name="qDisc" defaultValue={p?.durations.quarterly.discountPct ?? 10} className="field num w-14 px-2 py-1" aria-label="Descuento trimestral %" />%
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="aEnabled" defaultChecked={p ? p.durations.annual.enabled : true} className="size-4 accent-[var(--c-accent)]" /> Anual
          <input name="aDisc" defaultValue={p?.durations.annual.discountPct ?? 20} className="field num w-14 px-2 py-1" aria-label="Descuento anual %" />%
        </label>
      </fieldset>
      <div className="sm:col-span-2">
        <Label htmlFor={`b-${p?.id}`} hint="Uno por línea">
          Beneficios (se muestran en el sitio)
        </Label>
        <textarea id={`b-${p?.id}`} name="benefits" rows={4} defaultValue={p?.benefits.join("\n")} className="field" />
      </div>
      <fieldset className="grid gap-2 sm:col-span-2 sm:grid-cols-3">
        <legend className="mb-1.5 text-[13px] font-medium">Qué habilita en la app</legend>
        <label className={chk}>
          <input type="checkbox" name="routines" defaultChecked={e?.routines ?? true} className="size-4 accent-[var(--c-accent)]" /> Rutinas y entrenamiento
        </label>
        <label className={chk}>
          <input type="checkbox" name="progress" defaultChecked={e?.progress ?? true} className="size-4 accent-[var(--c-accent)]" /> Seguimiento de progreso
        </label>
        <label className={chk}>
          <input type="checkbox" name="assessments" defaultChecked={e?.assessments ?? false} className="size-4 accent-[var(--c-accent)]" /> Evaluaciones físicas
        </label>
        <label className="text-sm">
          Clases
          <select name="classes" defaultValue={e?.classes ?? "selected"} className="field mt-1">
            <option value="none">Ninguna</option>
            <option value="selected">Seleccionadas</option>
            <option value="all">Todas</option>
          </select>
        </label>
        <label className="text-sm">
          Turnos con entrenador / mes
          <input name="trainer" defaultValue={e?.trainerSessionsPerMonth ?? 0} className="field num mt-1" />
        </label>
        <label className="text-sm">
          Invitados / mes
          <input name="guests" defaultValue={e?.guestPasses ?? 0} className="field num mt-1" />
        </label>
      </fieldset>
      <div className="sm:col-span-2">
        <Label htmlFor={`r-${p?.id}`}>Nota de renovación</Label>
        <input id={`r-${p?.id}`} name="renewalNote" defaultValue={p?.renewalNote} className="field" />
      </div>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <label className={chk}>
          <input type="checkbox" name="featured" defaultChecked={p?.featured} className="size-4 accent-[var(--c-accent)]" /> Destacado
        </label>
        <label className={chk}>
          <input type="checkbox" name="active" defaultChecked={p?.active ?? true} className="size-4 accent-[var(--c-accent)]" /> Visible en el sitio
        </label>
        <label className="flex items-center gap-2 text-sm">
          Orden <input name="sort" defaultValue={p?.sort ?? 0} className="field num w-16 px-2 py-1" />
        </label>
        <SubmitButton size="sm" className="ml-auto">
          {p ? "Guardar plan" : "Crear plan"}
        </SubmitButton>
      </div>
    </ActionForm>
  );
}

function PromoForm({ p, tz }: { p?: Promo; tz: string }) {
  const d = (x: Date | null | undefined) => (x ? zonedParts(x, tz).date : "");
  return (
    <ActionForm action={savePromotionAction} className="grid gap-3 sm:grid-cols-4">
      <input type="hidden" name="id" value={p?.id ?? ""} />
      <div>
        <Label htmlFor={`c-${p?.id}`}>Código</Label>
        <input id={`c-${p?.id}`} name="code" defaultValue={p?.code} required className="field uppercase" />
      </div>
      <div className="sm:col-span-3">
        <Label htmlFor={`pt-${p?.id}`}>Título</Label>
        <input id={`pt-${p?.id}`} name="title" defaultValue={p?.title} required className="field" />
      </div>
      <div className="sm:col-span-4">
        <Label htmlFor={`pd-${p?.id}`}>Descripción</Label>
        <input id={`pd-${p?.id}`} name="description" defaultValue={p?.description} className="field" />
      </div>
      <div>
        <Label htmlFor={`k-${p?.id}`}>Tipo</Label>
        <select id={`k-${p?.id}`} name="kind" defaultValue={p?.kind ?? "percent"} className="field">
          <option value="percent">Porcentaje</option>
          <option value="fixed">Monto fijo ($)</option>
        </select>
      </div>
      <div>
        <Label htmlFor={`v-${p?.id}`}>Valor</Label>
        <input id={`v-${p?.id}`} name="value" defaultValue={p ? (p.kind === "fixed" ? p.value / 100 : p.value) : ""} required className="field num" />
      </div>
      <div>
        <Label htmlFor={`s-${p?.id}`}>Desde</Label>
        <input id={`s-${p?.id}`} name="startsAt" type="date" defaultValue={d(p?.startsAt)} className="field" />
      </div>
      <div>
        <Label htmlFor={`e-${p?.id}`}>Hasta</Label>
        <input id={`e-${p?.id}`} name="endsAt" type="date" defaultValue={d(p?.endsAt)} className="field" />
      </div>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-4">
        <label className="flex items-center gap-2 text-sm">
          Usos máximos <input name="maxRedemptions" defaultValue={p?.maxRedemptions ?? ""} placeholder="∞" className="field num w-20 px-2 py-1" />
        </label>
        <label className={chk}>
          <input type="checkbox" name="showOnSite" defaultChecked={p?.showOnSite} className="size-4 accent-[var(--c-accent)]" /> Mostrar en el sitio
        </label>
        <label className={chk}>
          <input type="checkbox" name="active" defaultChecked={p?.active ?? true} className="size-4 accent-[var(--c-accent)]" /> Activa
        </label>
        {p && <span className="text-xs text-muted">Usada {p.redemptions} veces</span>}
        <SubmitButton size="sm" className="ml-auto">
          {p ? "Guardar" : "Crear promoción"}
        </SubmitButton>
      </div>
    </ActionForm>
  );
}

export default async function PlansAdminPage() {
  const { tenant } = await requireAdminPage();
  const st = tenant.settings;
  const db = await getDb();
  const [plans, promos] = await Promise.all([getPlans(tenant, { includeInactive: true }), db.select().from(s.promotions).where(and(eq(s.promotions.tenantId, tenant.id)))]);
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Comercial" title="Planes y promociones" description="Los cambios se ven al instante en el sitio y en la contratación. Los precios son finales, en pesos." />
      {tenant.isDemo && <p className="rounded-card border border-dashed border-accent/40 p-4 text-sm text-muted">Demo pública: podés editar los formularios, pero no se guardan (los ven todos los visitantes).</p>}
      <section className="space-y-4">
        {plans.map((p) => {
          const q = planPrice(p.monthlyPriceCents, p.durations, "quarterly");
          const a = planPrice(p.monthlyPriceCents, p.durations, "annual");
          return (
            <Card key={p.id} className="p-5 md:p-6">
              <details>
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-3">
                    <span className="display text-2xl">{p.name}</span>
                    {p.featured && <Badge tone="accent">Destacado</Badge>}
                    {!p.active && <Badge>Oculto</Badge>}
                  </span>
                  <span className="num text-sm text-muted">
                    {formatMoney(p.monthlyPriceCents, st.currency, st.locale)}/mes · trimestral {formatMoney(q.total, st.currency, st.locale)} · anual {formatMoney(a.total, st.currency, st.locale)} <span className="ml-2 text-fg">Editar ›</span>
                  </span>
                </summary>
                <div className="mt-5 border-t border-line pt-5">
                  <PlanForm p={p} />
                </div>
              </details>
            </Card>
          );
        })}
        <Card className="p-5 md:p-6">
          <details>
            <summary className="cursor-pointer font-semibold">+ Nuevo plan</summary>
            <div className="mt-5">
              <PlanForm />
            </div>
          </details>
        </Card>
      </section>
      <section>
        <SectionTitle title="Promociones" />
        <div className="space-y-4">
          {promos.map((p) => (
            <Card key={p.id} className="p-5">
              <details>
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-3">
                    <code className="num rounded bg-bg px-2 py-0.5 font-semibold text-accent">{p.code}</code>
                    <span className="text-sm">{p.title}</span>
                  </span>
                  <span className="flex gap-1.5">
                    {p.active ? <Badge tone="ok">Activa</Badge> : <Badge>Inactiva</Badge>}
                    {p.showOnSite && <Badge tone="accent">En el sitio</Badge>}
                  </span>
                </summary>
                <div className="mt-5 border-t border-line pt-5">
                  <PromoForm p={p} tz={st.timezone} />
                </div>
              </details>
            </Card>
          ))}
          <Card className="p-5">
            <details>
              <summary className="cursor-pointer font-semibold">+ Nueva promoción</summary>
              <div className="mt-5">
                <PromoForm tz={st.timezone} />
              </div>
            </details>
          </Card>
        </div>
      </section>
    </div>
  );
}
