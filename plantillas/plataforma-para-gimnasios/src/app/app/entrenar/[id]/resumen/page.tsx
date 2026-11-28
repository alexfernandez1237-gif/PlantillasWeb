import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Clock, Dumbbell, Flame, Layers, Trophy } from "lucide-react";
import { requireFeature } from "@/server/access";
import { getWorkout, previousPerformance } from "@/server/queries/workout";
import { getMuscleLoad } from "@/server/queries/member";
import { getDb, schema as s } from "@/db";
import { and, eq, inArray, lt, sql } from "drizzle-orm";
import { oneRepMax } from "@/lib/calc";
import { Card, SectionTitle, Stat } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import { MuscleMap } from "@/components/viz/muscle-map";
import { duration, kg } from "@/components/app/format";

export const metadata: Metadata = { title: "Resumen del entrenamiento" };

export default async function SummaryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, tenant } = await requireFeature("workoutMode");
  const w = await getWorkout(tenant, user.id, id);
  if (!w) notFound();
  if (w.session.status === "in_progress") redirect(`/app/entrenar/${w.session.id}`);
  const done = w.rows.filter((r) => r.set.completed);
  const exIds = [...new Set(done.map((r) => r.exercise.id))];
  const db = await getDb();
  // Mejor 1RM previo de cada ejercicio (antes de esta sesión) para detectar récords.
  const prevBest = exIds.length
    ? await db
        .select({ exerciseId: s.workoutSets.exerciseId, best: sql<number>`max(${s.workoutSets.weightKg} * (1 + ${s.workoutSets.reps}::float / 30))::float` })
        .from(s.workoutSets)
        .innerJoin(s.workoutSessions, eq(s.workoutSessions.id, s.workoutSets.sessionId))
        .where(and(eq(s.workoutSets.tenantId, tenant.id), eq(s.workoutSessions.userId, user.id), eq(s.workoutSessions.status, "completed"), lt(s.workoutSessions.startedAt, w.session.startedAt), eq(s.workoutSets.completed, true), inArray(s.workoutSets.exerciseId, exIds)))
        .groupBy(s.workoutSets.exerciseId)
    : [];
  const prevMap = new Map(prevBest.map((p) => [p.exerciseId, p.best ?? 0]));
  const [muscle, prevPerf] = await Promise.all([getMuscleLoad(tenant, user.id, 0, w.session.id), previousPerformance(tenant, user.id, exIds, w.session.id)]);
  const reps = done.reduce((a, r) => a + (r.set.reps ?? 0), 0);
  const byEx = exIds.map((eid) => {
    const list = done.filter((r) => r.exercise.id === eid);
    const best = Math.max(0, ...list.filter((r) => r.set.weightKg && r.set.reps).map((r) => oneRepMax(r.set.weightKg!, r.set.reps!)));
    const prev = prevMap.get(eid) ?? 0;
    const prevVol = (prevPerf[eid] ?? []).reduce((a, x) => a + (x.weightKg ?? 0) * (x.reps ?? 0), 0);
    const vol = list.reduce((a, r) => a + (r.set.weightKg ?? 0) * (r.set.reps ?? 0), 0);
    return { name: list[0].exercise.name, sets: list.length, best, pr: prev > 0 && best > prev + 0.01, vol, prevVol, top: Math.max(0, ...list.map((r) => r.set.weightKg ?? 0)) };
  });
  const prs = byEx.filter((e) => e.pr);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8 text-center">
        <p className="eyebrow text-accent">Entrenamiento completado</p>
        <h1 className="display mt-3 text-4xl md:text-6xl">¡Buen trabajo!</h1>
        <p className="mt-3 text-muted">{w.session.title}</p>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Duración" value={duration(w.session.durationSec)} icon={<Clock className="size-4" />} />
        <Stat label="Series" value={done.length} icon={<Layers className="size-4" />} sub={`${reps} repeticiones`} />
        <Stat label="Volumen" value={kg(w.session.totalVolumeKg, 0)} icon={<Dumbbell className="size-4" />} sub="Peso × repeticiones" />
        <Stat label="Récords" value={prs.length} icon={<Trophy className="size-4" />} accent={prs.length > 0} sub={prs.length ? prs.map((p) => p.name).join(", ") : "Sin récords hoy"} />
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_280px]">
        <Card className="p-5">
          <SectionTitle title="Ejercicios" />
          <ul className="divide-y divide-line">
            {byEx.map((e) => {
              const diff = e.prevVol ? Math.round(((e.vol - e.prevVol) / e.prevVol) * 100) : null;
              return (
                <li key={e.name} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 font-medium">
                      <span className="truncate">{e.name}</span>
                      {e.pr && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-fg">
                          <Flame className="size-3" /> Récord
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-muted">
                      {e.sets} series · máx. {kg(e.top)} · 1RM est. {kg(e.best)}
                    </span>
                  </span>
                  <span className="num shrink-0 text-right">
                    {Math.round(e.vol).toLocaleString("es-AR")} kg
                    {diff != null && <span className={`block text-[11px] ${diff >= 0 ? "text-ok" : "text-warn"}`}>{diff >= 0 ? "+" : ""}{diff}% vs. anterior</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card className="p-5">
          <SectionTitle title="Músculos trabajados" />
          <MuscleMap values={muscle.normalized} mode="heat" className="h-64" details={Object.fromEntries(Object.entries(muscle.load).map(([k, v]) => [k, `${Math.round((v ?? 0) * 10) / 10} series`]))} label="Músculos trabajados en esta sesión" />
        </Card>
      </div>
      {w.session.notes && <p className="mt-4 rounded-card border border-line p-4 text-sm text-muted">“{w.session.notes}”</p>}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/app" className={buttonClass("primary", "lg")}>
          Volver al inicio
        </Link>
        <Link href="/app/progreso" className={buttonClass("outline", "lg")}>
          Ver mi progreso
        </Link>
      </div>
    </div>
  );
}
