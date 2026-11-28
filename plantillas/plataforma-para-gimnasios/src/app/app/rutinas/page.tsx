import type { Metadata } from "next";
import Link from "next/link";
import { Copy, Plus, Sparkles, Star, Trash2, Wand2 } from "lucide-react";
import { requireFeature } from "@/server/access";
import { getLibraryRoutines, getMyRoutines } from "@/server/queries/routines";
import { activateRoutineAction, addFromLibraryAction, createBlankRoutineAction, deleteRoutineAction, duplicateRoutineAction } from "@/server/actions/routines";
import { GOALS, LEVELS, SPLITS } from "@/data/muscles";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import { ConfirmSubmit, SubmitButton } from "@/components/ui/form";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Rutinas" };

const label = (map: Record<string, string>, k: string) => map[k] ?? k;

export default async function RoutinesPage({ searchParams }: { searchParams: Promise<{ objetivo?: string; nivel?: string; dias?: string }> }) {
  const sp = await searchParams;
  const { user, tenant, entitlements } = await requireFeature("routines");
  const [mine, library] = await Promise.all([getMyRoutines(tenant, user.id), getLibraryRoutines(tenant)]);
  const filtered = library.filter((r) => (!sp.objetivo || r.goal === sp.objetivo) && (!sp.nivel || r.level === sp.nivel) && (!sp.dias || String(r.daysPerWeek) === sp.dias));
  const qs = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams(Object.entries({ ...sp, ...patch }).filter(([, v]) => v) as [string, string][]);
    return `/app/rutinas?${p.toString()}#biblioteca`;
  };

  if (!entitlements.routines)
    return (
      <div>
        <PageHeader eyebrow="Entrenamiento" title="Rutinas" />
        <EmptyState title="Las rutinas personalizadas están en los planes Pro y Elite" text="Con Pro o Elite armás tu rutina, entrenás con la app y seguís tus récords." action={<Link href="/membresias" className={buttonClass("primary", "md")}>Ver planes</Link>} />
      </div>
    );

  return (
    <div className="space-y-10">
      <div>
        <PageHeader
          eyebrow="Entrenamiento"
          title="Rutinas"
          description="Tu rutina activa es la que te propone la app cada día. Podés tener varias y cambiar cuando quieras."
          actions={
            <>
              <Link href="/app/rutinas/nueva" className={buttonClass("primary", "md")}>
                <Wand2 className="size-4" /> Asistente
              </Link>
              <form action={createBlankRoutineAction}>
                <SubmitButton variant="secondary">
                  <Plus className="size-4" /> En blanco
                </SubmitButton>
              </form>
            </>
          }
        />
        {mine.length === 0 ? (
          <EmptyState icon={<Sparkles className="size-5" />} title="Todavía no tenés rutinas" text="Usá el asistente para armar una a tu medida o sumá una de la biblioteca del gimnasio." />
        ) : (
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {mine.map((r) => (
              <li key={r.id} className={cn("card flex flex-col p-5", r.isActive && "border-accent/50 glow")}>
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/app/rutinas/${r.id}`} className="min-w-0">
                    <p className="truncate text-lg font-semibold hover:text-accent">{r.name}</p>
                    <p className="mt-1 text-xs text-muted">
                      {label(SPLITS, r.split)} · {r.daysPerWeek} {r.daysPerWeek === 1 ? "día" : "días"} · ~{r.sessionMinutes} min
                    </p>
                  </Link>
                  {r.isActive ? <Badge tone="accent">Activa</Badge> : r.assignedById ? <Badge tone="info">Asignada</Badge> : null}
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge>{label(GOALS, r.goal)}</Badge>
                  <Badge>{label(LEVELS, r.level)}</Badge>
                </div>
                <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
                  <Link href={`/app/rutinas/${r.id}`} className={buttonClass("secondary", "sm")}>
                    Abrir
                  </Link>
                  {!r.isActive && (
                    <form action={activateRoutineAction}>
                      <input type="hidden" name="id" value={r.id} />
                      <SubmitButton size="sm" variant="ghost">
                        <Star className="size-3.5" /> Activar
                      </SubmitButton>
                    </form>
                  )}
                  <form action={duplicateRoutineAction}>
                    <input type="hidden" name="id" value={r.id} />
                    <SubmitButton size="sm" variant="ghost">
                      <Copy className="size-3.5" /> Duplicar
                    </SubmitButton>
                  </form>
                  <form action={deleteRoutineAction} className="ml-auto">
                    <input type="hidden" name="id" value={r.id} />
                    <ConfirmSubmit confirm={`¿Eliminar "${r.name}"? Tu historial de entrenamientos se conserva.`} variant="ghost">
                      <Trash2 className="size-3.5" />
                      <span className="sr-only">Eliminar</span>
                    </ConfirmSubmit>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <section id="biblioteca" className="scroll-mt-24">
        <h2 className="display text-2xl md:text-3xl">Biblioteca del gimnasio</h2>
        <p className="mt-2 text-sm text-muted">Rutinas predefinidas por el equipo de entrenadores. Agregalas a tu perfil y adaptalas.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {[
            { k: "objetivo", opts: GOALS, all: "Todos los objetivos" },
            { k: "nivel", opts: LEVELS, all: "Todos los niveles" },
          ].map(({ k, opts, all }) => (
            <div key={k} className="flex flex-wrap gap-1.5">
              <Link href={qs({ [k]: undefined })} className={cn("rounded-full border px-3 py-1.5 text-xs", !sp[k as "nivel"] ? "border-accent bg-accent text-accent-fg" : "border-line")}>
                {all}
              </Link>
              {Object.entries(opts).map(([v, l]) => (
                <Link key={v} href={qs({ [k]: v })} className={cn("rounded-full border px-3 py-1.5 text-xs", sp[k as "nivel"] === v ? "border-accent bg-accent text-accent-fg" : "border-line hover:border-fg/40")}>
                  {l}
                </Link>
              ))}
            </div>
          ))}
          <div className="flex flex-wrap gap-1.5">
            {[3, 4, 5, 6].map((d) => (
              <Link key={d} href={qs({ dias: sp.dias === String(d) ? undefined : String(d) })} className={cn("rounded-full border px-3 py-1.5 text-xs", sp.dias === String(d) ? "border-accent bg-accent text-accent-fg" : "border-line hover:border-fg/40")}>
                {d} días
              </Link>
            ))}
          </div>
        </div>
        <ul className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((r) => (
            <li key={r.id}>
              <Card className="flex h-full flex-col p-5">
                <p className="eyebrow text-accent">{label(SPLITS, r.split)}</p>
                <Link href={`/app/rutinas/${r.id}`} className="mt-2 text-lg font-semibold hover:text-accent">
                  {r.name}
                </Link>
                <p className="mt-2 line-clamp-3 flex-1 text-sm text-muted">{r.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  <Badge>{label(GOALS, r.goal)}</Badge>
                  <Badge>{label(LEVELS, r.level)}</Badge>
                  <Badge>
                    {r.daysPerWeek} días · ~{r.sessionMinutes} min
                  </Badge>
                </div>
                <div className="mt-5 flex gap-2">
                  <Link href={`/app/rutinas/${r.id}`} className={buttonClass("ghost", "sm")}>
                    Ver
                  </Link>
                  <form action={addFromLibraryAction}>
                    <input type="hidden" name="routineId" value={r.id} />
                    <SubmitButton size="sm" variant="secondary">
                      <Plus className="size-3.5" /> Agregar a mi perfil
                    </SubmitButton>
                  </form>
                </div>
              </Card>
            </li>
          ))}
        </ul>
        {filtered.length === 0 && <p className="py-10 text-center text-sm text-muted">No hay rutinas con esos filtros.</p>}
      </section>
    </div>
  );
}
