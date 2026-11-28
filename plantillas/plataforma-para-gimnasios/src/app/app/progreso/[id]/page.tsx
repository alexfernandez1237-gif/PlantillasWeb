import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { requireFeature } from "@/server/access";
import { getWorkout } from "@/server/queries/workout";
import { getMuscleLoad } from "@/server/queries/member";
import { deleteWorkoutAction } from "@/server/actions/workout";
import { oneRepMax } from "@/lib/calc";
import { Card, SectionTitle, Stat } from "@/components/ui/primitives";
import { ConfirmSubmit } from "@/components/ui/form";
import { MuscleMap } from "@/components/viz/muscle-map";
import { dayTimeLabel, duration, kg } from "@/components/app/format";

export const metadata: Metadata = { title: "Entrenamiento" };

export default async function SessionDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, tenant } = await requireFeature("routines");
  const w = await getWorkout(tenant, user.id, id);
  if (!w || w.session.status !== "completed") notFound();
  const muscle = await getMuscleLoad(tenant, user.id, 0, w.session.id);
  const groups = [...new Set(w.rows.map((r) => r.set.exerciseOrder))].map((o) => w.rows.filter((r) => r.set.exerciseOrder === o));
  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/app/progreso" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Progreso
      </Link>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">{dayTimeLabel(w.session.startedAt, tenant.settings.timezone)}</p>
          <h1 className="display mt-1 text-3xl md:text-4xl">{w.session.title}</h1>
        </div>
        <form action={deleteWorkoutAction}>
          <input type="hidden" name="id" value={w.session.id} />
          <ConfirmSubmit confirm="¿Borrar este entrenamiento del historial? No se puede deshacer.">
            <Trash2 className="size-4" /> Borrar
          </ConfirmSubmit>
        </form>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Duración" value={duration(w.session.durationSec)} />
        <Stat label="Series" value={w.rows.length} />
        <Stat label="Volumen" value={kg(w.session.totalVolumeKg, 0)} />
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_260px]">
        <div className="space-y-3">
          {groups.map((g) => (
            <Card key={g[0].set.id} className="p-4">
              <Link href={`/app/ejercicios/${g[0].exercise.id}`} className="font-semibold hover:text-accent">
                {g[0].exercise.name}
              </Link>
              <table className="mt-2 w-full text-sm">
                <tbody className="num">
                  {g.map((r, i) => (
                    <tr key={r.set.id} className="border-t border-line">
                      <td className="w-12 py-1.5 text-muted">{i + 1}</td>
                      <td className="py-1.5">{kg(r.set.weightKg)}</td>
                      <td className="py-1.5">× {r.set.reps}</td>
                      <td className="py-1.5 text-right text-xs text-muted">1RM est. {r.set.weightKg && r.set.reps ? kg(Math.round(oneRepMax(r.set.weightKg, r.set.reps) * 2) / 2) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          ))}
        </div>
        <Card className="h-fit p-5">
          <SectionTitle title="Músculos" />
          <MuscleMap values={muscle.normalized} mode="heat" className="h-64" details={Object.fromEntries(Object.entries(muscle.load).map(([k, v]) => [k, `${Math.round((v ?? 0) * 10) / 10} series`]))} label="Músculos trabajados" />
        </Card>
      </div>
      {w.session.notes && <p className="mt-4 rounded-card border border-line p-4 text-sm text-muted">“{w.session.notes}”</p>}
    </div>
  );
}
