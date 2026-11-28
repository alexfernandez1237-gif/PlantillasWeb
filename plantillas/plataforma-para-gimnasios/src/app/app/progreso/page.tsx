import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Flame, Trophy } from "lucide-react";
import { requireFeature } from "@/server/access";
import { getExerciseProgress, getMuscleLoad, getPersonalRecords, getSessionsList, getTrainingDays, getWeeklyVolume } from "@/server/queries/member";
import { addDays, startOfWeek } from "@/lib/dates";
import { weekStreak } from "@/lib/analytics";
import { MUSCLES, type MuscleId } from "@/data/muscles";
import { Card, EmptyState, PageHeader, SectionTitle, Stat } from "@/components/ui/primitives";
import { BarChart, CalendarHeatmap, LineChart } from "@/components/viz/charts";
import { MuscleMap } from "@/components/viz/muscle-map";
import { compact, dateLabel, duration, kg } from "@/components/app/format";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Progreso" };
const PAGE = 15;

export default async function ProgressPage({ searchParams }: { searchParams: Promise<{ ejercicio?: string; pagina?: string }> }) {
  const sp = await searchParams;
  const { user, tenant, membership } = await requireFeature("routines");
  const today = membership.today;
  const page = Math.max(1, Number(sp.pagina) || 1);
  const [all, days, weekly, prs, muscle, list] = await Promise.all([
    getSessionsList(tenant, user.id, 1000),
    getTrainingDays(tenant, user.id, 18 * 7 + 7),
    getWeeklyVolume(tenant, user.id, 12),
    getPersonalRecords(tenant, user.id),
    getMuscleLoad(tenant, user.id, 30),
    getSessionsList(tenant, user.id, PAGE + 1, (page - 1) * PAGE),
  ]);
  if (!all.length)
    return (
      <div>
        <PageHeader eyebrow="Entrenamiento" title="Progreso" />
        <EmptyState title="Todavía no hay entrenamientos" text="Cuando termines tu primer entrenamiento vas a ver acá tus récords, el volumen y la evolución de tus cargas." />
      </div>
    );
  const selected = prs.find((p) => p.exerciseId === sp.ejercicio) ?? prs[0];
  const history = selected ? await getExerciseProgress(tenant, user.id, selected.exerciseId) : [];
  const monthStart = `${today.slice(0, 7)}-01`;
  const thisMonth = all.filter((s) => s.date >= monthStart).length;
  const vol30 = all.filter((s) => s.date > addDays(today, -30)).reduce((a, s) => a + (s.volume ?? 0), 0);
  const avgDur = Math.round(all.slice(0, 20).reduce((a, s) => a + (s.durationSec ?? 0), 0) / Math.min(20, all.length));
  const streak = weekStreak(all.map((s) => s.date), today);
  // 12 semanas completas, incluyendo las que no tuvieron entrenamientos.
  const weeks = Array.from({ length: 12 }, (_, i) => addDays(startOfWeek(today), -7 * (11 - i)));
  const wMap = new Map(weekly.map((w) => [w.week, w]));
  const muscleRank = (Object.entries(muscle.load) as [MuscleId, number][]).sort((a, b) => b[1] - a[1]);
  const maxSets = muscleRank[0]?.[1] ?? 1;

  return (
    <div className="space-y-4">
      <PageHeader eyebrow="Entrenamiento" title="Progreso" description="Tus récords, la evolución de tus cargas y qué tan constante venís." />
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <Stat label="Entrenamientos" value={all.length} sub={`${thisMonth} este mes`} />
        <Stat label="Racha" value={`${streak} ${streak === 1 ? "semana" : "semanas"}`} icon={<Flame className="size-4" />} sub="Con al menos un entrenamiento" accent={streak >= 4} />
        <Stat label="Volumen 30 días" value={`${compact(vol30)} kg`} sub="Peso × repeticiones" />
        <Stat label="Duración promedio" value={duration(avgDur)} sub="Últimos 20 entrenamientos" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-5 md:p-6">
          <SectionTitle title="Constancia · últimas 18 semanas" />
          <CalendarHeatmap days={days.map((d) => ({ date: d.date, value: d.sessions, detail: `${d.sessions} ${d.sessions === 1 ? "entrenamiento" : "entrenamientos"} · ${compact(d.volume)} kg` }))} end={today} weeks={18} ariaLabel="Días entrenados" />
        </Card>
        <Card className="p-5 md:p-6">
          <SectionTitle title="Volumen semanal" />
          <BarChart
            data={weeks.map((w) => ({ label: dateLabel(w, { day: "numeric", month: "numeric" }), longLabel: `Semana del ${dateLabel(w, { day: "numeric", month: "long" })}`, value: Math.round(wMap.get(w)?.volume ?? 0), detail: `${wMap.get(w)?.sessions ?? 0} entrenamientos` }))}
            unit="kg"
            height={210}
            ariaLabel="Volumen de entrenamiento por semana"
          />
        </Card>
      </div>

      {selected && (
        <Card className="p-5 md:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold">Evolución de cargas</h2>
            <form method="get" className="flex items-center gap-2">
              <label htmlFor="ej" className="sr-only">
                Ejercicio
              </label>
              <select id="ej" name="ejercicio" defaultValue={selected.exerciseId} className="field w-auto max-w-72 py-2 text-sm">
                {prs.map((p) => (
                  <option key={p.exerciseId} value={p.exerciseId}>
                    {p.name}
                  </option>
                ))}
              </select>
              <button className="rounded-btn border border-line px-3 py-2 text-sm hover:border-fg/40">Ver</button>
            </form>
          </div>
          <div className="grid gap-5 lg:grid-cols-[1fr_220px]">
            <LineChart
              series={[
                { id: "top", label: "Serie más pesada", points: history.map((h) => ({ x: h.date, y: h.top })), tone: "muted" },
                { id: "e1rm", label: "1RM estimado", points: history.map((h) => ({ x: h.date, y: h.e1rm })) },
              ]}
              unit="kg"
              height={260}
              ariaLabel={`Evolución de cargas en ${selected.name}`}
            />
            <div className="grid grid-cols-2 gap-3 self-start lg:grid-cols-1">
              <Stat label="1RM estimado" value={kg(selected.bestE1rm)} />
              <Stat label="Mayor peso" value={kg(selected.bestWeight)} />
              <Stat label="Progreso" value={history.length > 1 ? `${history.at(-1)!.e1rm - history[0].e1rm >= 0 ? "+" : ""}${(history.at(-1)!.e1rm - history[0].e1rm).toLocaleString("es-AR", { maximumFractionDigits: 1 })} kg` : "—"} sub={history.length > 1 ? `desde el ${dateLabel(history[0].date)}` : undefined} />
            </div>
          </div>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5 md:p-6">
          <SectionTitle title="Músculos trabajados · 30 días" />
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr]">
            <MuscleMap values={muscle.normalized} mode="heat" className="h-72" details={Object.fromEntries(muscleRank.map(([k, v]) => [k, `${Math.round(v * 10) / 10} series`]))} label="Series por músculo en 30 días" />
            <ul className="space-y-2 text-sm">
              {muscleRank.slice(0, 10).map(([m, v]) => (
                <li key={m}>
                  <div className="flex justify-between text-xs">
                    <span>{MUSCLES[m].label}</span>
                    <span className="num text-muted">{Math.round(v * 10) / 10}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-surface-2">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${(v / maxSets) * 100}%` }} />
                  </div>
                </li>
              ))}
              <li className="pt-1 text-[11px] text-muted">Series efectivas: principal = 1, secundario = 0,5.</li>
            </ul>
          </div>
        </Card>
        <Card className="p-5 md:p-6">
          <SectionTitle title={<span className="flex items-center gap-2"><Trophy className="size-4 text-accent" /> Récords personales</span>} />
          <div className="max-h-[380px] overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-surface text-left text-xs text-muted">
                <tr>
                  <th className="py-2 font-normal">Ejercicio</th>
                  <th className="py-2 text-right font-normal">1RM est.</th>
                  <th className="py-2 text-right font-normal">Máx.</th>
                </tr>
              </thead>
              <tbody>
                {prs.map((p) => (
                  <tr key={p.exerciseId} className={cn("border-t border-line", p.exerciseId === selected?.exerciseId && "bg-accent/5")}>
                    <td className="py-2">
                      <Link href={`/app/progreso?ejercicio=${p.exerciseId}`} scroll={false} className="hover:text-accent">
                        {p.name}
                      </Link>
                      <span className="block text-[11px] text-muted">{dateLabel(p.lastDate)}</span>
                    </td>
                    <td className="num py-2 text-right font-semibold">{kg(p.bestE1rm)}</td>
                    <td className="num py-2 text-right text-muted">{kg(p.bestWeight)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[11px] text-muted">1RM estimado con la fórmula de Epley: orientativo, no lo intentes sin supervisión.</p>
        </Card>
      </div>

      <Card className="p-5 md:p-6">
        <SectionTitle title="Historial de entrenamientos" />
        <ul className="divide-y divide-line">
          {list.slice(0, PAGE).map((s) => (
            <li key={s.id}>
              <Link href={`/app/progreso/${s.id}`} className="flex items-center justify-between gap-3 py-3 text-sm hover:text-accent">
                <span>
                  <span className="font-medium">{s.title}</span>
                  <span className="block text-xs text-muted">{dateLabel(s.date, { weekday: "long", day: "numeric", month: "long" })}</span>
                </span>
                <span className="num flex items-center gap-4 text-xs text-muted">
                  <span className="hidden sm:inline">{s.sets} series</span>
                  <span>{duration(s.durationSec)}</span>
                  <span className="w-16 text-right">{compact(s.volume ?? 0)} kg</span>
                  <ChevronRight className="size-4" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between text-sm">
          {page > 1 ? (
            <Link href={`/app/progreso?pagina=${page - 1}`} className="flex items-center gap-1 text-muted hover:text-fg">
              <ChevronLeft className="size-4" /> Más recientes
            </Link>
          ) : (
            <span />
          )}
          {list.length > PAGE && (
            <Link href={`/app/progreso?pagina=${page + 1}`} className="flex items-center gap-1 text-muted hover:text-fg">
              Anteriores <ChevronRight className="size-4" />
            </Link>
          )}
        </div>
      </Card>
    </div>
  );
}
