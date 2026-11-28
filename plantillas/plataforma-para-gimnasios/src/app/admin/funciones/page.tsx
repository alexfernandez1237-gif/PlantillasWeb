import type { Metadata } from "next";
import { requireUser } from "@/server/auth";
import { saveFeaturesAction } from "@/server/actions/admin/site";
import { FEATURE_LABELS, TIERS, type Tier } from "@/lib/features";
import type { FeatureKey } from "@/lib/tenant-types";
import { ActionForm } from "@/components/ui/action-form";
import { SubmitButton } from "@/components/ui/form";
import { Badge, Card, PageHeader } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Funciones" };

export default async function FeaturesPage() {
  const { tenant } = await requireUser(["owner"]);
  const raw = tenant.features;
  const platform = !!process.env.PLATFORM_DOMAIN;
  const allowed = new Set<FeatureKey>(TIERS[tenant.tier].features);
  return (
    <div className="max-w-4xl">
      <PageHeader eyebrow="Sistema" title="Funciones" description="Elegí qué módulos usa el gimnasio. Lo que apagás desaparece del sitio, de la app y del panel." />
      <ActionForm action={saveFeaturesAction} className="space-y-4" persist>
        <Card className="p-5">
          <p className="font-semibold">Nivel</p>
          <p className="mt-1 text-sm text-muted">{platform ? "Lo define la plataforma según tu plan contratado." : "En una instalación propia podés elegir cualquier nivel."}</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {(Object.keys(TIERS) as Tier[]).map((k) => (
              <label key={k} className="cursor-pointer rounded-card border border-line p-4 has-[:checked]:border-accent has-[:checked]:bg-accent/8">
                <input type="radio" name="tier" value={k} defaultChecked={tenant.tier === k} disabled={platform} className="sr-only" />
                <span className="font-semibold">{TIERS[k].label}</span>
                <span className="mt-1 block text-xs text-muted">{TIERS[k].features.length} funciones</span>
              </label>
            ))}
          </div>
        </Card>
        <Card className="divide-y divide-line">
          {(Object.keys(FEATURE_LABELS) as FeatureKey[]).map((k) => (
            <label key={k} className="flex items-center justify-between gap-4 p-4">
              <span>
                <span className="flex items-center gap-2 font-medium">
                  {FEATURE_LABELS[k].label} {!allowed.has(k) && <Badge tone="warn">No incluida en el nivel {TIERS[tenant.tier].label}</Badge>}
                </span>
                <span className="mt-0.5 block text-sm text-muted">{FEATURE_LABELS[k].description}</span>
              </span>
              <input type="checkbox" name={`f.${k}`} defaultChecked={raw[k] || !allowed.has(k)} className="size-5 shrink-0 accent-[var(--c-accent)]" />
            </label>
          ))}
        </Card>
        <SubmitButton>{tenant.isDemo ? "Guardar (deshabilitado en la demo)" : "Guardar"}</SubmitButton>
      </ActionForm>
    </div>
  );
}
