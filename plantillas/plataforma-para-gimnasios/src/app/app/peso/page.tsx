import type { Metadata } from "next";
import Link from "next/link";
import { Target, Trash2, TrendingDown, TrendingUp } from "lucide-react";
import { requireFeature } from "@/server/access";
import { getGoals, getMeasurements, getWeights } from "@/server/queries/member";
import { createGoalAction, deleteMeasurementAction, deleteWeightAction, saveMeasurementAction, saveWeightAction, setGoalWeightAction, updateGoalAction } from "@/server/actions/body";
import { addDays } from "@/lib/dates";
import { comparePeriods, goalProgress, linearTrend, monthlyAverages, movingAverage, weeklyAverages } from "@/lib/analytics";
import { ActionForm } from "@/components/ui/action-form";
import { SubmitButton } from "@/components/ui/form";
import { Badge, Card, EmptyState, Label, PageHeader, Progress, SectionTitle, Stat } from "@/components/ui/primitives";
import { UrlTabs } from "@/components/ui/tabs";
import { LineChart, ProgressRing } from "@/components/viz/charts";
import { dateLabel, kg } from "@/components/app/format";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Peso y medidas" };

const RANGES = [
  { key: "30", label: "30 días", days: 30 },
  { key: "90", label: "90 días", days: 90 },
  { key: "180", label: "6 meses", days: 180 },
  { key: "todo", label: "Todo", days: 3650 },
];
const MEAS = [
  { key: "waistCm", metric: "waist", label: "Cintura" },
  { key: "abdomenCm", metric: "abdomen", label: "Abdomen" },
  { key: "hipCm", metric: "hip", label: "Cadera" },
  { key: "chestCm", metric: "chest", label: "Pecho" },
  { key: "armCm", metric: "arm", label: "Brazo" },
  { key: "thighCm", metric: "thigh", label: "Muslo" },
  { key: "neckCm", metric: "neck", label: "Cuello" },
] as const;
const METRIC_LABEL: Record<string, string> = { weight: "Peso", waist: "Cintura", chest: "Pecho", arm: "Brazo", hip: "Cadera", thigh: "Muslo", abdomen: "Abdomen" };
const MONTHS_LONG = new Intl.DateTimeFormat("es-AR", { month: "long", year: "numeric", timeZone: "UTC" });

export default async function WeightPage({ searchParams }: { searchParams: Promise<{ tab?: string; rango?: string; periodo?: string }> }) {
  const sp = await searchParams;
  const tab = ["peso", "medidas", "objetivos"].includes(sp.tab ?? "") ? sp.tab! : "peso";
  const { user, tenant, membership } = await requireFeature("bodyComposition");
  const today = membership.today;
  const [weights, measurements, goals] = await Promise.all([getWeights(tenant, user.id), getMeasurements(tenant, user.id), getGoals(tenant, user.id)]);
  const points = weights.map((w) => ({ date: w.date, value: w.weightKg }));

  return (
    <div>
      <PageHeader eyebrow="Cuerpo" title="Peso y medidas" description="Registrá tu peso y tus medidas para ver tu evolución real, no solo el número del día." />
      <UrlTabs
        base="/app/peso"
        current={tab}
        tabs={[
          { key: "peso", label: "Peso" },
          { key: "medidas", label: "Medidas" },
          { key: "objetivos", label: `Objetivos${goals.filter((g) => g.status === "active").length ? ` · ${goals.filter((g) => g.status === "active").length}` : ""}` },
        ]}
      />

      {tab === "peso" && <WeightTab sp={sp} today={today} weights={weights} points={points} goal={user.goalWeightKg} />}
      {tab === "medidas" && <MeasurementsTab today={today} measurements={measurements} />}
      {tab === "objetivos" && <GoalsTab goals={goals} weights={weights} measurements={measurements} />}
    </div>
  );
}

function WeightForm({ today }: { today: string }) {
  return (
    <ActionForm action={saveWeightAction} className="space-y-3" resetOnSuccess>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="w-date">Fecha</Label>
          <input id="w-date" name="date" type="date" defaultValue={today} max={today} required className="field" />
        </div>
        <div>
          <Label htmlFor="w-kg">Peso (kg)</Label>
          <input id="w-kg" name="weightKg" inputMode="decimal" placeholder="68,4" required className="field num" />
        </div>
      </div>
      <div>
        <Label htmlFor="w-note" hint="Opcional">
          Nota
        </Label>
        <input id="w-note" name="note" maxLength={200} placeholder="Ej. en ayunas" className="field" />
      </div>
      <SubmitButton className="w-full">Guardar peso</SubmitButton>
      <p className="text-xs text-muted">Si ya hay un registro en esa fecha, se reemplaza.</p>
    </ActionForm>
  );
}

function WeightTab({ sp, today, weights, points, goal }: { sp: { rango?: string; periodo?: string }; today: string; weights: { id: string; date: string; weightKg: number; note: string | null }[]; points: { date: string; value: number }[]; goal: number | null }) {
  const range = RANGES.find((r) => r.key === sp.rango) ?? RANGES[1];
  const period = [7, 14, 30, 90].includes(Number(sp.periodo)) ? Number(sp.periodo) : 30;
  if (!weights.length)
    return (
      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <EmptyState title="Todavía no registraste tu peso" text="Pesate siempre en las mismas condiciones (por ejemplo, a la mañana y en ayunas) para comparar mejor." />
        <Card className="p-5">
          <SectionTitle title="Nuevo registro" />
          <WeightForm today={today} />
        </Card>
      </div>
    );

  const from = addDays(today, -range.days + 1);
  const inRange = points.filter((p) => p.date >= from);
  const ma = movingAverage(points, 7).filter((p) => p.date >= from);
  const last = weights.at(-1)!;
  const first = weights[0];
  const prev30 = [...weights].reverse().find((w) => w.date <= addDays(today, -30));
  const trend = linearTrend(points.filter((p) => p.date >= addDays(today, -28)));
  const weeks = weeklyAverages(points);
  const thisWeek = weeks.at(-1);
  const lastWeek = weeks.at(-2);
  const months = monthlyAverages(points).slice(-12);
  const cmp = comparePeriods(points, today, period);
  const goalStart = first.weightKg;
  const progress = goal ? goalProgress(goalStart, goal, last.weightKg) : 0;
  const delta = (a: number, b: number) => Math.round((a - b) * 10) / 10;
  const signed = (n: number) => `${n > 0 ? "+" : ""}${n.toLocaleString("es-AR", { maximumFractionDigits: 2 })}`;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <Stat label="Peso actual" value={kg(last.weightKg)} sub={`Registrado el ${dateLabel(last.date)}`} accent />
        <Stat label="Cambio en 30 días" value={prev30 ? `${signed(delta(last.weightKg, prev30.weightKg))} kg` : "—"} sub={`Desde el inicio: ${signed(delta(last.weightKg, first.weightKg))} kg`} />
        <Stat label="Promedio semanal" value={thisWeek ? kg(thisWeek.value) : "—"} sub={thisWeek && lastWeek ? `${signed(delta(thisWeek.value, lastWeek.value))} kg vs. semana anterior` : "Semana en curso"} />
        <Stat
          label="Tendencia (4 semanas)"
          value={trend ? `${signed(trend.perWeek)} kg/sem` : "—"}
          icon={trend && trend.perWeek < 0 ? <TrendingDown className="size-4" /> : <TrendingUp className="size-4" />}
          sub={trend ? "Calculada con todos los registros, no solo el último" : "Necesitás al menos 3 registros"}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <Card className="p-5 md:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold">Evolución del peso</h2>
            <div className="flex gap-1 rounded-full border border-line p-0.5 text-xs">
              {RANGES.map((r) => (
                <Link key={r.key} href={`/app/peso?tab=peso&rango=${r.key}&periodo=${period}`} scroll={false} className={cn("rounded-full px-3 py-1.5", r.key === range.key ? "bg-surface-2 font-semibold text-fg" : "text-muted hover:text-fg")}>
                  {r.label}
                </Link>
              ))}
            </div>
          </div>
          <LineChart
            series={[
              { id: "raw", label: "Registros diarios", points: inRange.map((p) => ({ x: p.date, y: p.value })), style: "dots", tone: "muted" },
              { id: "ma", label: "Promedio móvil 7 días", points: ma.map((p) => ({ x: p.date, y: p.value })), area: true },
            ]}
            goal={goal ? { y: goal, label: `Meta ${goal.toLocaleString("es-AR")} kg` } : null}
            unit="kg"
            height={280}
            ariaLabel={`Evolución del peso, ${range.label}`}
          />
          <p className="mt-3 text-xs text-muted">El promedio móvil suaviza las variaciones diarias (agua, sal, horario) y muestra la tendencia real.</p>
        </Card>
        <div className="space-y-4">
          <Card className="p-5">
            <SectionTitle title="Nuevo registro" />
            <WeightForm today={today} />
          </Card>
          <Card className="p-5">
            <SectionTitle title="Peso objetivo" />
            {goal ? (
              <div className="mb-4 flex items-center gap-4">
                <ProgressRing value={progress} size={92} stroke={8} label="Progreso hacia el peso objetivo">
                  <span className="num text-lg font-semibold">{Math.round(progress * 100)}%</span>
                </ProgressRing>
                <div className="text-sm">
                  <p>
                    Meta: <strong className="num">{kg(goal)}</strong>
                  </p>
                  <p className="text-muted">Faltan {kg(Math.abs(delta(last.weightKg, goal)))}</p>
                  {trend && trend.perWeek !== 0 && Math.sign(goal - last.weightKg) === Math.sign(trend.perWeek) && (
                    <p className="mt-1 text-xs text-muted">A este ritmo, en ~{Math.ceil(Math.abs((goal - last.weightKg) / trend.perWeek))} semanas.</p>
                  )}
                </div>
              </div>
            ) : (
              <p className="mb-3 text-sm text-muted">Definí un peso objetivo para ver tu avance.</p>
            )}
            <ActionForm action={setGoalWeightAction} className="flex items-end gap-2">
              <div className="flex-1">
                <Label htmlFor="goal">Peso objetivo (kg)</Label>
                <input id="goal" name="goalWeightKg" inputMode="decimal" defaultValue={goal ?? ""} placeholder="Vacío = sin meta" className="field num" />
              </div>
              <SubmitButton variant="secondary">Guardar</SubmitButton>
            </ActionForm>
          </Card>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5 md:p-6">
          <SectionTitle title="Promedio mensual" />
          <LineChart
            series={[{ id: "m", label: "Promedio mensual", points: months.map((m) => ({ x: `${m.month}-15`, y: m.value })) }]}
            unit="kg"
            height={200}
            ariaLabel="Peso promedio por mes"
            showTable={false}
          />
          <ul className="mt-4 divide-y divide-line text-sm">
            {[...months].reverse().slice(0, 4).map((m, i, arr) => {
              const prev = arr[i + 1];
              const d = prev ? delta(m.value, prev.value) : null;
              return (
                <li key={m.month} className="flex items-center justify-between py-2">
                  <span className="capitalize">{MONTHS_LONG.format(new Date(`${m.month}-01T00:00:00Z`))}</span>
                  <span className="num">
                    {kg(m.value)} <span className={cn("ml-2 text-xs", d == null ? "text-muted" : d < 0 ? "text-ok" : d > 0 ? "text-warn" : "text-muted")}>{d == null ? "" : `${signed(d)} kg`}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card className="p-5 md:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold">Comparación de períodos</h2>
            <div className="flex gap-1 rounded-full border border-line p-0.5 text-xs">
              {[7, 14, 30, 90].map((d) => (
                <Link key={d} href={`/app/peso?tab=peso&rango=${range.key}&periodo=${d}`} scroll={false} className={cn("rounded-full px-2.5 py-1.5", d === period ? "bg-surface-2 font-semibold text-fg" : "text-muted hover:text-fg")}>
                  {d} d
                </Link>
              ))}
            </div>
          </div>
          {cmp.current.points.length > 1 && cmp.previous.points.length > 1 ? (
            <>
              <LineChart
                series={[
                  { id: "prev", label: `${dateLabel(cmp.previous.from)} – ${dateLabel(cmp.previous.to)}`, points: cmp.previous.points.map((p) => ({ x: p.day, y: p.value })), tone: "muted" },
                  { id: "cur", label: `${dateLabel(cmp.current.from)} – ${dateLabel(cmp.current.to)}`, points: cmp.current.points.map((p) => ({ x: p.day, y: p.value })) },
                ]}
                xType="index"
                xPrefix="Día "
                unit="kg"
                height={200}
                ariaLabel={`Comparación de los últimos ${period} días con los ${period} anteriores`}
                showTable={false}
              />
              <table className="mt-4 w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-muted">
                    <th className="pb-2 font-normal">Período</th>
                    <th className="pb-2 font-normal">Promedio</th>
                    <th className="pb-2 font-normal">Mín – máx</th>
                    <th className="pb-2 font-normal">Cambio</th>
                  </tr>
                </thead>
                <tbody className="num">
                  {[
                    { k: "Anterior", st: cmp.previous.stats },
                    { k: "Actual", st: cmp.current.stats },
                  ].map(({ k, st }) => (
                    <tr key={k} className="border-t border-line">
                      <td className="py-2 font-sans">{k}</td>
                      <td>{st ? kg(st.avg) : "—"}</td>
                      <td>{st ? `${st.min.toLocaleString("es-AR")} – ${st.max.toLocaleString("es-AR")}` : "—"}</td>
                      <td>{st ? `${signed(st.change)} kg` : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ) : (
            <p className="py-10 text-center text-sm text-muted">Necesitás registros en los dos períodos para compararlos.</p>
          )}
        </Card>
      </div>

      <Card className="p-5 md:p-6">
        <SectionTitle title="Historial" />
        <div className="max-h-[420px] overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-surface text-left text-xs text-muted">
              <tr>
                <th className="py-2 font-normal">Fecha</th>
                <th className="py-2 font-normal">Peso</th>
                <th className="py-2 font-normal">Variación</th>
                <th className="hidden py-2 font-normal sm:table-cell">Nota</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {[...weights].reverse().map((w, i, arr) => {
                const prev = arr[i + 1];
                const d = prev ? delta(w.weightKg, prev.weightKg) : null;
                return (
                  <tr key={w.id} className="border-t border-line">
                    <td className="py-2.5">{dateLabel(w.date, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</td>
                    <td className="num font-semibold">{kg(w.weightKg)}</td>
                    <td className={cn("num text-xs", d == null ? "text-muted" : d < 0 ? "text-ok" : d > 0 ? "text-warn" : "text-muted")}>{d == null ? "—" : `${signed(d)} kg`}</td>
                    <td className="hidden max-w-48 truncate text-muted sm:table-cell">{w.note}</td>
                    <td className="text-right">
                      <form action={deleteWeightAction}>
                        <input type="hidden" name="id" value={w.id} />
                        <button className="grid size-8 place-items-center rounded-full text-muted hover:bg-danger/10 hover:text-danger" aria-label={`Borrar registro del ${w.date}`}>
                          <Trash2 className="size-4" />
                        </button>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">Para corregir un registro, cargá de nuevo el peso con la misma fecha.</p>
      </Card>
    </div>
  );
}

function MeasurementsTab({ today, measurements }: { today: string; measurements: Awaited<ReturnType<typeof getMeasurements>> }) {
  const last = measurements.at(-1);
  const first = measurements[0];
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <div className="space-y-4">
        {measurements.length < 2 ? (
          <EmptyState title="Cargá tus medidas" text="Medite cada 2 semanas, en el mismo lugar del cuerpo y con la cinta sin apretar." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {MEAS.map((m) => {
              const pts = measurements.filter((x) => x[m.key] != null).map((x) => ({ x: x.date, y: x[m.key] as number }));
              if (pts.length < 2) return null;
              const change = Math.round((pts.at(-1)!.y - pts[0].y) * 10) / 10;
              return (
                <Card key={m.key} className="p-4 md:p-5">
                  <div className="mb-2 flex items-baseline justify-between">
                    <h3 className="text-sm font-semibold">{m.label}</h3>
                    <p className="num text-sm">
                      {pts.at(-1)!.y.toLocaleString("es-AR")} cm{" "}
                      <span className={cn("text-xs", change < 0 ? "text-ok" : change > 0 ? "text-warn" : "text-muted")}>
                        ({change > 0 ? "+" : ""}
                        {change.toLocaleString("es-AR")})
                      </span>
                    </p>
                  </div>
                  <LineChart series={[{ id: m.key, label: m.label, points: pts }]} unit="cm" height={150} ariaLabel={`Evolución de ${m.label.toLowerCase()}`} showTable={false} />
                </Card>
              );
            })}
          </div>
        )}
        {measurements.length > 0 && (
          <Card className="p-5">
            <SectionTitle title="Historial de medidas (cm)" />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="text-left text-xs text-muted">
                  <tr>
                    <th className="py-2 font-normal">Fecha</th>
                    {MEAS.map((m) => (
                      <th key={m.key} className="py-2 font-normal">
                        {m.label}
                      </th>
                    ))}
                    <th />
                  </tr>
                </thead>
                <tbody className="num">
                  {[...measurements].reverse().map((r) => (
                    <tr key={r.id} className="border-t border-line">
                      <td className="py-2 font-sans">{dateLabel(r.date, { day: "numeric", month: "short", year: "2-digit" })}</td>
                      {MEAS.map((m) => (
                        <td key={m.key}>{r[m.key]?.toLocaleString("es-AR") ?? "—"}</td>
                      ))}
                      <td className="text-right">
                        <form action={deleteMeasurementAction}>
                          <input type="hidden" name="id" value={r.id} />
                          <button className="grid size-8 place-items-center rounded-full text-muted hover:bg-danger/10 hover:text-danger" aria-label={`Borrar medidas del ${r.date}`}>
                            <Trash2 className="size-4" />
                          </button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {first && last && first.id !== last.id && (
              <p className="mt-3 text-xs text-muted">
                Desde el {dateLabel(first.date)}: cintura {fmtChange(first.waistCm, last.waistCm)}, cadera {fmtChange(first.hipCm, last.hipCm)}, brazo {fmtChange(first.armCm, last.armCm)}.
              </p>
            )}
          </Card>
        )}
      </div>
      <Card className="h-fit p-5">
        <SectionTitle title="Nuevas medidas" />
        <ActionForm action={saveMeasurementAction} className="space-y-3" resetOnSuccess>
          <div>
            <Label htmlFor="m-date">Fecha</Label>
            <input id="m-date" name="date" type="date" defaultValue={today} max={today} required className="field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {MEAS.map((m) => (
              <div key={m.key}>
                <Label htmlFor={`m-${m.key}`}>{m.label}</Label>
                <input id={`m-${m.key}`} name={m.key} inputMode="decimal" placeholder={last?.[m.key]?.toLocaleString("es-AR") ?? "cm"} className="field num" />
              </div>
            ))}
          </div>
          <SubmitButton className="w-full">Guardar medidas</SubmitButton>
          <p className="text-xs text-muted">Podés cargar solo algunas. Cintura, cuello y cadera se usan para estimar el % de grasa.</p>
        </ActionForm>
      </Card>
    </div>
  );
}

function fmtChange(a: number | null, b: number | null) {
  if (a == null || b == null) return "—";
  const d = Math.round((b - a) * 10) / 10;
  return `${d > 0 ? "+" : ""}${d.toLocaleString("es-AR")} cm`;
}

function GoalsTab({ goals, weights, measurements }: { goals: Awaited<ReturnType<typeof getGoals>>; weights: { date: string; weightKg: number }[]; measurements: Awaited<ReturnType<typeof getMeasurements>> }) {
  const current = (metric: string) => {
    if (metric === "weight") return weights.at(-1)?.weightKg ?? null;
    const key = `${metric}Cm` as keyof (typeof measurements)[number];
    const r = [...measurements].reverse().find((x) => x[key] != null);
    return (r?.[key] as number | undefined) ?? null;
  };
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <div className="space-y-3">
        {goals.length === 0 && <EmptyState icon={<Target className="size-5" />} title="Sin objetivos todavía" text="Creá objetivos concretos y medibles: bajar 3 kg, sumar 1 cm de brazo, bajar 5 cm de cintura." />}
        {goals.map((g) => {
          const cur = current(g.metric) ?? g.startValue;
          const p = g.status === "achieved" ? 1 : goalProgress(g.startValue, g.targetValue, cur);
          const unit = g.metric === "weight" ? "kg" : "cm";
          return (
            <Card key={g.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{g.title}</p>
                  <p className="mt-1 text-xs text-muted">
                    {METRIC_LABEL[g.metric]}: de {g.startValue.toLocaleString("es-AR")} a {g.targetValue.toLocaleString("es-AR")} {unit}
                    {g.targetDate && ` · para el ${dateLabel(g.targetDate, { day: "numeric", month: "long", year: "numeric" })}`}
                  </p>
                </div>
                <Badge tone={g.status === "achieved" ? "ok" : g.status === "abandoned" ? "neutral" : "accent"}>{g.status === "achieved" ? "Cumplido" : g.status === "abandoned" ? "Abandonado" : "En curso"}</Badge>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <Progress value={p * 100} tone={g.status === "achieved" ? "ok" : "accent"} className="flex-1" />
                <span className="num w-12 text-right text-sm">{Math.round(p * 100)}%</span>
              </div>
              <p className="mt-2 text-xs text-muted">
                Actual: {cur.toLocaleString("es-AR")} {unit}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {g.status === "active" && (
                  <>
                    <form action={updateGoalAction}>
                      <input type="hidden" name="id" value={g.id} />
                      <input type="hidden" name="status" value="achieved" />
                      <button className="rounded-full border border-line px-3 py-1.5 text-xs hover:border-ok hover:text-ok">Marcar cumplido</button>
                    </form>
                    <form action={updateGoalAction}>
                      <input type="hidden" name="id" value={g.id} />
                      <input type="hidden" name="status" value="abandoned" />
                      <button className="rounded-full border border-line px-3 py-1.5 text-xs hover:border-fg/40">Abandonar</button>
                    </form>
                  </>
                )}
                {g.status !== "active" && (
                  <form action={updateGoalAction}>
                    <input type="hidden" name="id" value={g.id} />
                    <input type="hidden" name="status" value="active" />
                    <button className="rounded-full border border-line px-3 py-1.5 text-xs hover:border-fg/40">Reactivar</button>
                  </form>
                )}
                <form action={updateGoalAction}>
                  <input type="hidden" name="id" value={g.id} />
                  <input type="hidden" name="status" value="delete" />
                  <button className="rounded-full px-3 py-1.5 text-xs text-muted hover:text-danger">Eliminar</button>
                </form>
              </div>
            </Card>
          );
        })}
      </div>
      <Card className="h-fit p-5">
        <SectionTitle title="Nuevo objetivo" />
        <ActionForm action={createGoalAction} className="space-y-3" resetOnSuccess>
          <div>
            <Label htmlFor="g-title">Nombre</Label>
            <input id="g-title" name="title" required maxLength={80} placeholder="Ej. Bajar 3 kg antes del verano" className="field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="g-metric">Medida</Label>
              <select id="g-metric" name="metric" className="field">
                {Object.entries(METRIC_LABEL).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="g-target">Valor objetivo</Label>
              <input id="g-target" name="targetValue" inputMode="decimal" required placeholder="kg o cm" className="field num" />
            </div>
          </div>
          <div>
            <Label htmlFor="g-date" hint="Opcional">
              Fecha límite
            </Label>
            <input id="g-date" name="targetDate" type="date" className="field" />
          </div>
          <SubmitButton className="w-full">Crear objetivo</SubmitButton>
          <p className="text-xs text-muted">El punto de partida es tu último registro de esa medida. Se marca como cumplido automáticamente cuando lo alcanzás.</p>
        </ActionForm>
      </Card>
    </div>
  );
}
