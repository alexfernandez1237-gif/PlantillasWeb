"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Minus } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { DURATION_LABEL, DURATION_MONTHS, formatMoney, planPrice, type Duration, type Durations } from "@/lib/pricing";

export type PlanView = {
  id: string;
  name: string;
  tagline: string;
  benefits: string[];
  monthlyPriceCents: number;
  durations: Durations;
  featured: boolean;
  renewalNote: string;
  entitlements: { routines: boolean; progress: boolean; classes: "none" | "selected" | "all"; assessments: boolean; trainerSessionsPerMonth: number; guestPasses: number };
};

const ORDER: Duration[] = ["monthly", "quarterly", "annual"];

export function PlansClient({ plans, currency, locale, highlight }: { plans: PlanView[]; currency: string; locale: string; highlight?: string }) {
  const available = ORDER.filter((d) => plans.some((p) => p.durations[d]?.enabled));
  const [duration, setDuration] = useState<Duration>(available.includes("quarterly") ? "quarterly" : available[0] ?? "monthly");
  const money = (c: number) => formatMoney(c, currency, locale);
  const maxDiscount = (d: Duration) => Math.max(0, ...plans.map((p) => (p.durations[d]?.enabled ? p.durations[d].discountPct : 0)));

  return (
    <div>
      <div className="mb-10 flex justify-center">
        <div role="radiogroup" aria-label="Duración de la membresía" className="inline-flex rounded-full border border-line bg-surface p-1">
          {available.map((d) => (
            <button
              key={d}
              type="button"
              role="radio"
              aria-checked={duration === d}
              onClick={() => setDuration(d)}
              className={cn("relative rounded-full px-4 py-2 text-sm font-semibold transition-colors sm:px-6", duration === d ? "bg-accent text-accent-fg" : "text-fg/70 hover:text-fg")}
            >
              {DURATION_LABEL[d]}
              {maxDiscount(d) > 0 && <span className={cn("ml-1.5 text-[11px]", duration === d ? "text-accent-fg/70" : "text-accent")}>-{maxDiscount(d)}%</span>}
            </button>
          ))}
        </div>
      </div>

      <ul className="grid gap-4 lg:grid-cols-3">
        {plans.map((p) => {
          const enabled = p.durations[duration]?.enabled;
          const price = planPrice(p.monthlyPriceCents, p.durations, duration);
          return (
            <li key={p.id} id={`plan-${p.id}`} className={cn("card relative flex flex-col p-7 md:p-8", p.featured && "glow border-accent/50", highlight === p.id && "ring-2 ring-accent")}>
              {p.featured && <span className="absolute -top-3 left-7 rounded-full bg-accent px-3 py-1 text-[11px] font-bold text-accent-fg">Más elegido</span>}
              <h2 className="display text-3xl">{p.name}</h2>
              <p className="mt-1 text-sm text-muted">{p.tagline}</p>
              {enabled ? (
                <div className="mt-7 min-h-24">
                  <p>
                    <span className="num text-[42px] font-semibold leading-none">{money(price.perMonth)}</span>
                    <span className="text-sm text-muted"> /mes</span>
                  </p>
                  {duration !== "monthly" ? (
                    <p className="mt-2 text-sm text-muted">
                      {money(price.total)} en un pago {duration === "annual" ? "anual" : "trimestral"}
                      {price.savings > 0 && <span className="ml-1.5 font-semibold text-ok">· ahorrás {money(price.savings)}</span>}
                    </p>
                  ) : (
                    <p className="mt-2 text-sm text-muted">Precio final, sin cargos extra.</p>
                  )}
                </div>
              ) : (
                <p className="mt-7 min-h-24 text-sm text-muted">No disponible en modalidad {DURATION_LABEL[duration].toLowerCase()}.</p>
              )}
              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {p.benefits.map((b) => (
                  <li key={b} className="flex gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                    <span className="text-fg/85">{b}</span>
                  </li>
                ))}
              </ul>
              {p.renewalNote && <p className="mt-6 border-t border-line pt-4 text-xs text-muted">{p.renewalNote}</p>}
              <Link
                href={`/sumate?plan=${p.id}&duracion=${duration}`}
                aria-disabled={!enabled}
                className={buttonClass(p.featured ? "primary" : "secondary", "lg", cn("mt-6 w-full", !enabled && "pointer-events-none opacity-40"))}
              >
                Elegir {p.name} · {DURATION_LABEL[duration].toLowerCase()}
              </Link>
            </li>
          );
        })}
      </ul>

      <div id="comparar" className="mt-24 scroll-mt-28">
        <h2 className="display text-3xl md:text-5xl">Compará los planes</h2>
        <p className="mt-3 text-muted">Precios {DURATION_LABEL[duration].toLowerCase()}es expresados por mes.</p>
        <div className="mt-8 overflow-x-auto rounded-card border border-line">
          <table className="w-full min-w-[620px] text-left text-sm">
            <caption className="sr-only">Comparación de planes</caption>
            <thead>
              <tr className="border-b border-line bg-surface">
                <th scope="col" className="w-[38%] px-5 py-4 font-medium text-muted">
                  Incluye
                </th>
                {plans.map((p) => (
                  <th key={p.id} scope="col" className={cn("px-5 py-4", p.featured && "bg-accent/8")}>
                    <span className="display text-xl">{p.name}</span>
                    <span className="num mt-1 block text-xs font-normal text-muted">{p.durations[duration]?.enabled ? `${money(planPrice(p.monthlyPriceCents, p.durations, duration).perMonth)}/mes` : "—"}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { label: "Acceso libre al gimnasio", get: () => true },
                { label: "App del socio y credencial QR", get: () => true },
                { label: "Seguimiento de peso y medidas", get: (p: PlanView) => p.entitlements.progress },
                { label: "Rutinas personalizadas y modo entrenamiento", get: (p: PlanView) => p.entitlements.routines },
                { label: "Clases grupales", get: (p: PlanView) => (p.entitlements.classes === "all" ? "Todas" : p.entitlements.classes === "selected" ? "Seleccionadas" : false) },
                { label: "Turnos con entrenador por mes", get: (p: PlanView) => (p.entitlements.trainerSessionsPerMonth ? String(p.entitlements.trainerSessionsPerMonth) : false) },
                { label: "Evaluaciones físicas periódicas", get: (p: PlanView) => p.entitlements.assessments },
                { label: "Invitados por mes", get: (p: PlanView) => (p.entitlements.guestPasses ? String(p.entitlements.guestPasses) : false) },
              ].map((row) => (
                <tr key={row.label} className="border-b border-line last:border-0">
                  <th scope="row" className="px-5 py-3.5 font-normal text-fg/85">
                    {row.label}
                  </th>
                  {plans.map((p) => {
                    const v = row.get(p);
                    return (
                      <td key={p.id} className={cn("px-5 py-3.5", p.featured && "bg-accent/5")}>
                        {v === true ? <Check className="size-4 text-accent" aria-label="Incluido" /> : v === false ? <Minus className="size-4 text-fg/30" aria-label="No incluido" /> : <span className="font-semibold">{v}</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-muted">
          Los planes {plans.some((p) => p.durations.quarterly?.enabled) ? `trimestrales (${DURATION_MONTHS.quarterly} meses) ` : ""}y anuales se abonan en un solo pago. Todos los precios son finales.
        </p>
      </div>
    </div>
  );
}
