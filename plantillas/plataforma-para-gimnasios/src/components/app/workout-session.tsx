"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Check, ChevronRight, Disc3, Loader2, Minus, Pause, Play, Plus, SkipForward, Timer, Trash2, X } from "lucide-react";
import { addExerciseToSessionAction, addSetAction, discardWorkoutAction, finishWorkoutAction, logSetAction, removeSetAction } from "@/server/actions/workout";
import { MUSCLES, type MuscleId } from "@/data/muscles";
import { oneRepMax, platesPerSide } from "@/lib/calc";
import { buttonClass } from "@/components/ui/button";
import { ExercisePictogram } from "@/components/viz/exercise-pictogram";
import { ExercisePicker, type BuilderExercise } from "./routine-builder";
import { cn } from "@/lib/cn";

export type WSet = { id: string; exerciseId: string; exerciseOrder: number; setNumber: number; targetReps: number | null; reps: number | null; weightKg: number | null; restSeconds: number | null; completed: boolean };
type ExInfo = BuilderExercise & { previous: { weightKg: number | null; reps: number | null }[] };

const fmt = (n: number | null | undefined) => (n == null ? "" : String(n).replace(".", ","));
const parse = (v: string) => {
  if (v.trim() === "") return null;
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) ? n : null;
};
const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.max(0, sec % 60)).padStart(2, "0")}`;

function beep() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.55);
  } catch {
    /* sin audio */
  }
}

export function WorkoutSession({ session, initialSets, exercises, library }: { session: { id: string; title: string; startedAt: string }; initialSets: WSet[]; exercises: Record<string, ExInfo>; library: BuilderExercise[] }) {
  const [sets, setSets] = useState(initialSets);
  const [exMap, setExMap] = useState(exercises);
  const [elapsed, setElapsed] = useState(0);
  const [rest, setRest] = useState<{ total: number; left: number; paused: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [picker, setPicker] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [plates, setPlates] = useState<number | null>(null);
  const [finishing, startFinish] = useTransition();
  const wakeLock = useRef<{ release: () => Promise<void> } | null>(null);

  // Cronómetro total
  useEffect(() => {
    const start = Date.parse(session.startedAt);
    const tick = () => setElapsed(Math.floor((Date.now() - start) / 1000));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [session.startedAt]);

  // Pantalla siempre encendida mientras entrenás (si el navegador lo permite)
  useEffect(() => {
    const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request("screen").then((l) => (wakeLock.current = l)).catch(() => undefined);
    return () => {
      wakeLock.current?.release().catch(() => undefined);
    };
  }, []);

  // Temporizador de descanso
  useEffect(() => {
    if (!rest || rest.paused) return;
    if (rest.left <= 0) {
      navigator.vibrate?.([200, 100, 200]);
      beep();
      const t = setTimeout(() => setRest(null), 1200);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setRest((r) => (r ? { ...r, left: r.left - 1 } : r)), 1000);
    return () => clearTimeout(t);
  }, [rest]);

  const groups = useMemo(() => {
    const order = [...new Set([...sets].sort((a, b) => a.exerciseOrder - b.exerciseOrder || a.setNumber - b.setNumber).map((s) => s.exerciseOrder))];
    return order.map((o) => {
      const list = sets.filter((s) => s.exerciseOrder === o).sort((a, b) => a.setNumber - b.setNumber);
      return { order: o, exerciseId: list[0].exerciseId, sets: list };
    });
  }, [sets]);
  const done = sets.filter((s) => s.completed).length;
  const volume = sets.filter((s) => s.completed).reduce((a, s) => a + (s.weightKg ?? 0) * (s.reps ?? 0), 0);

  const persist = useCallback(async (s: WSet) => {
    try {
      setError(null);
      const r = await logSetAction({ setId: s.id, reps: s.reps, weightKg: s.weightKg, completed: s.completed });
      if (!r.ok) setError(r.error);
    } catch {
      setError("No se pudo guardar la serie. Revisá tu conexión.");
    }
  }, []);

  const patch = (id: string, p: Partial<WSet>) => setSets((all) => all.map((s) => (s.id === id ? { ...s, ...p } : s)));

  const toggle = (s: WSet) => {
    const completed = !s.completed;
    const reps = s.reps ?? s.targetReps ?? null;
    if (completed && (reps == null || reps <= 0)) {
      setError("Cargá las repeticiones antes de completar la serie.");
      return;
    }
    const next = { ...s, completed, reps };
    patch(s.id, { completed, reps });
    persist(next);
    if (completed && s.restSeconds) setRest({ total: s.restSeconds, left: s.restSeconds, paused: false });
    if (!completed) setRest(null);
  };

  const addSet = async (exerciseId: string) => {
    try {
      const r = await addSetAction({ sessionId: session.id, exerciseId });
      if (r.ok) setSets((all) => [...all, { ...r.data, completed: false }]);
      else setError(r.error);
    } catch {
      setError("No se pudo agregar la serie. Revisá tu conexión.");
    }
  };
  const removeSet = async (s: WSet) => {
    setSets((all) => all.filter((x) => x.id !== s.id));
    try {
      const r = await removeSetAction({ setId: s.id });
      if (!r.ok) setError(r.error);
    } catch {
      setError("No se pudo borrar la serie. Revisá tu conexión.");
    }
  };
  const addExercise = async (exerciseId: string) => {
    try {
      const r = await addExerciseToSessionAction({ sessionId: session.id, exerciseId });
      if (!r.ok) return setError(r.error);
      const res = r.data;
      setExMap((m) => ({ ...m, [res.exercise.id]: { id: res.exercise.id, name: res.exercise.name, primaryMuscle: res.exercise.primaryMuscle, pattern: res.exercise.pattern, equipment: res.exercise.equipment, previous: [] } }));
      setSets((all) => [...all, ...res.sets.map((x) => ({ ...x, completed: false }))]);
    } catch {
      setError("No se pudo agregar el ejercicio. Revisá tu conexión.");
    }
  };

  return (
    <div className="mx-auto max-w-3xl pb-40">
      <div className="sticky top-16 z-20 -mx-4 mb-5 border-b border-line bg-bg/92 px-4 py-3 backdrop-blur-xl md:-mx-8 md:px-8">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-semibold">{session.title}</p>
            <p className="num text-xs text-muted">
              {clock(elapsed)} · {done}/{sets.length} series · {Math.round(volume).toLocaleString("es-AR")} kg
            </p>
          </div>
          <button type="button" onClick={() => setConfirmFinish(true)} className={buttonClass("primary", "sm")}>
            Terminar
          </button>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-label="Series completadas" aria-valuenow={done} aria-valuemin={0} aria-valuemax={sets.length}>
          <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${sets.length ? (done / sets.length) * 100 : 0}%` }} />
        </div>
      </div>

      {error && (
        <p role="alert" className="mb-4 flex items-start justify-between gap-3 rounded-card bg-danger/10 p-3 text-sm text-danger">
          {error}
          <button type="button" onClick={() => setError(null)} aria-label="Cerrar">
            <X className="size-4" />
          </button>
        </p>
      )}

      <div className="space-y-4">
        {groups.map((g) => {
          const ex = exMap[g.exerciseId];
          const best = Math.max(0, ...g.sets.filter((s) => s.completed && s.weightKg && s.reps).map((s) => oneRepMax(s.weightKg!, s.reps!)));
          const allDone = g.sets.every((s) => s.completed);
          return (
            <section key={g.order} className={cn("card overflow-hidden", allDone && "border-ok/40")} aria-label={ex?.name}>
              <div className="flex items-center gap-3 p-4">
                <span className="w-14 shrink-0 rounded-btn bg-bg/50">{ex && <ExercisePictogram pattern={ex.pattern} primary={ex.primaryMuscle} className="w-full" />}</span>
                <div className="min-w-0 flex-1">
                  <Link href={`/app/ejercicios/${g.exerciseId}`} target="_blank" className="flex items-center gap-1 font-semibold hover:text-accent">
                    <span className="truncate">{ex?.name ?? "Ejercicio"}</span>
                    <ChevronRight className="size-4 shrink-0 text-muted" />
                  </Link>
                  <p className="text-xs text-muted">
                    {MUSCLES[ex?.primaryMuscle as MuscleId]?.label}
                    {best > 0 && ` · 1RM est. ${best.toLocaleString("es-AR", { maximumFractionDigits: 1 })} kg`}
                  </p>
                </div>
                {ex?.equipment === "barra" && (
                  <button type="button" onClick={() => setPlates(g.sets.find((s) => !s.completed)?.weightKg ?? g.sets.at(-1)?.weightKg ?? 20)} className="grid size-9 place-items-center rounded-full border border-line text-muted hover:text-fg" aria-label="Calculadora de discos">
                    <Disc3 className="size-4" />
                  </button>
                )}
              </div>
              <table className="w-full text-sm">
                <thead className="text-[11px] text-muted">
                  <tr>
                    <th className="w-14 pb-1 pl-4 pr-2 text-left font-normal">Serie</th>
                    <th className="pb-1 text-left font-normal">Anterior</th>
                    <th className="w-20 pb-1 font-normal">Kg</th>
                    <th className="w-20 pb-1 font-normal">Reps</th>
                    <th className="w-14 pb-1 pr-4 font-normal">
                      <span className="sr-only">Hecha</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {g.sets.map((s, i) => {
                    const prev = ex?.previous[i];
                    return (
                      <tr key={s.id} className={cn("transition-colors", s.completed && "bg-ok/8")}>
                        <td className="num py-1.5 pl-4 text-muted">{i + 1}</td>
                        <td className="num py-1.5 text-xs text-muted">{prev && prev.weightKg != null ? `${fmt(prev.weightKg)} × ${prev.reps}` : "—"}</td>
                        <td className="px-1 py-1.5">
                          <input
                            inputMode="decimal"
                            aria-label={`Kilos serie ${i + 1}`}
                            defaultValue={fmt(s.weightKg)}
                            onBlur={(e) => {
                              const v = parse(e.target.value);
                              if (v !== s.weightKg) {
                                patch(s.id, { weightKg: v });
                                if (s.completed) persist({ ...s, weightKg: v });
                              }
                            }}
                            placeholder={prev?.weightKg != null ? fmt(prev.weightKg) : "kg"}
                            className="field num h-10 min-h-10 px-2 py-1 text-center"
                          />
                        </td>
                        <td className="px-1 py-1.5">
                          <input
                            inputMode="numeric"
                            aria-label={`Repeticiones serie ${i + 1}`}
                            defaultValue={fmt(s.reps)}
                            onBlur={(e) => {
                              const v = parse(e.target.value);
                              const reps = v == null ? null : Math.round(v);
                              if (reps !== s.reps) {
                                patch(s.id, { reps });
                                if (s.completed) persist({ ...s, reps });
                              }
                            }}
                            placeholder={s.targetReps ? String(s.targetReps) : "reps"}
                            className="field num h-10 min-h-10 px-2 py-1 text-center"
                          />
                        </td>
                        <td className="py-1.5 pr-4 text-right">
                          <span className="inline-flex items-center gap-1">
                            {!s.completed && g.sets.length > 1 && (
                              <button type="button" onClick={() => removeSet(s)} className="hidden size-8 place-items-center rounded-full text-muted hover:text-danger sm:grid" aria-label={`Quitar serie ${i + 1}`}>
                                <Trash2 className="size-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => toggle(s)}
                              aria-pressed={s.completed}
                              aria-label={s.completed ? `Desmarcar serie ${i + 1}` : `Completar serie ${i + 1}`}
                              className={cn("grid size-10 place-items-center rounded-btn border transition-colors", s.completed ? "border-ok bg-ok text-bg" : "border-line hover:border-accent hover:text-accent")}
                            >
                              <Check className="size-5" />
                            </button>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="flex items-center justify-between px-4 py-3">
                <button type="button" onClick={() => addSet(g.exerciseId)} className="flex items-center gap-1.5 text-sm text-muted hover:text-fg">
                  <Plus className="size-4" /> Serie
                </button>
                {g.sets[0]?.restSeconds ? (
                  <span className="flex items-center gap-1.5 text-xs text-muted">
                    <Timer className="size-3.5" /> Descanso {clock(g.sets[0].restSeconds)}
                  </span>
                ) : null}
              </div>
            </section>
          );
        })}
      </div>

      {groups.length === 0 && <p className="rounded-card border border-dashed border-line py-12 text-center text-sm text-muted">Entrenamiento libre: agregá los ejercicios que vayas haciendo.</p>}

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <button type="button" onClick={() => setPicker(true)} className={buttonClass("secondary", "lg")}>
          <Plus className="size-4" /> Agregar ejercicio
        </button>
        <button type="button" onClick={() => setConfirmFinish(true)} className={buttonClass("primary", "lg")}>
          <Check className="size-4" /> Terminar entrenamiento
        </button>
      </div>

      {/* Descanso */}
      {rest && (
        <div className="fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-40 px-4 lg:bottom-6 lg:left-64">
          <div className="mx-auto flex max-w-3xl animate-rise items-center gap-3 rounded-card border border-accent/50 bg-surface p-3 shadow-2xl" role="timer" aria-live="polite">
            <div className="relative grid size-14 shrink-0 place-items-center">
              <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden>
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--c-surface-2)" strokeWidth="3" />
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--c-accent)" strokeWidth="3" strokeLinecap="round" strokeDasharray={97.4} strokeDashoffset={97.4 * (1 - rest.left / rest.total)} className="transition-[stroke-dashoffset] duration-1000 ease-linear" />
              </svg>
              <Timer className="size-4 text-accent" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-muted">{rest.left <= 0 ? "¡A la siguiente serie!" : "Descanso"}</p>
              <p className="num text-2xl font-semibold">{clock(rest.left)}</p>
            </div>
            <button type="button" onClick={() => setRest((r) => (r ? { ...r, left: Math.max(0, r.left - 15) } : r))} className="grid size-10 place-items-center rounded-full bg-surface-2" aria-label="Restar 15 segundos">
              <Minus className="size-4" />
            </button>
            <button type="button" onClick={() => setRest((r) => (r ? { ...r, left: r.left + 15, total: r.total + 15 } : r))} className="grid size-10 place-items-center rounded-full bg-surface-2" aria-label="Sumar 15 segundos">
              <Plus className="size-4" />
            </button>
            <button type="button" onClick={() => setRest((r) => (r ? { ...r, paused: !r.paused } : r))} className="grid size-10 place-items-center rounded-full bg-surface-2" aria-label={rest.paused ? "Reanudar" : "Pausar"}>
              {rest.paused ? <Play className="size-4" /> : <Pause className="size-4" />}
            </button>
            <button type="button" onClick={() => setRest(null)} className="grid size-10 place-items-center rounded-full bg-accent text-accent-fg" aria-label="Saltar descanso">
              <SkipForward className="size-4" />
            </button>
          </div>
        </div>
      )}

      {plates != null && <PlatesDialog initial={plates} onClose={() => setPlates(null)} />}

      {picker && <ExercisePicker exercises={library} onClose={() => setPicker(false)} onPick={(id) => addExercise(id)} already={groups.map((g) => g.exerciseId)} />}

      {confirmFinish && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="fin-title">
          <button type="button" className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setConfirmFinish(false)} aria-label="Cerrar" />
          <form
            className="relative w-full max-w-md animate-rise rounded-[24px] border border-line bg-surface p-6"
            action={(fd) =>
              startFinish(async () => {
                const r = await finishWorkoutAction({ sessionId: session.id, notes: String(fd.get("notes") ?? "") });
                if (r && !r.ok) {
                  setError(r.error);
                  setConfirmFinish(false);
                }
              })
            }
          >
            <h2 id="fin-title" className="display text-2xl">
              ¿Terminaste?
            </h2>
            <p className="mt-2 text-sm text-muted">
              Completaste {done} de {sets.length} series. Las series sin marcar no se guardan.
            </p>
            <label className="mt-4 block">
              <span className="mb-1.5 block text-[13px] font-medium">Notas (opcional)</span>
              <textarea name="notes" rows={2} maxLength={500} className="field" placeholder="¿Cómo te sentiste?" />
            </label>
            <div className="mt-5 flex flex-col gap-2">
              <button type="submit" disabled={finishing || done === 0} className={buttonClass("primary", "lg")}>
                {finishing && <Loader2 className="size-4 animate-spin" />} Guardar y ver resumen
              </button>
              <button type="button" onClick={() => setConfirmFinish(false)} className={buttonClass("ghost", "md")}>
                Seguir entrenando
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirm("¿Descartar este entrenamiento? Se borran todas las series.")) startFinish(() => discardWorkoutAction({ sessionId: session.id }));
                }}
                className="mt-2 text-xs text-muted hover:text-danger"
              >
                Descartar entrenamiento
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function PlatesDialog({ initial, onClose }: { initial: number; onClose: () => void }) {
  const [kg, setKg] = useState(initial);
  const [bar, setBar] = useState(20);
  const res = platesPerSide(kg, bar);
  const colors: Record<number, string> = { 25: "#ff5d5d", 20: "#5ce1e6", 15: "#ffc94a", 10: "#4ade80", 5: "#f5f5f5", 2.5: "#999", 1.25: "#777" };
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center" role="dialog" aria-modal="true" aria-label="Calculadora de discos">
      <button type="button" className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-label="Cerrar" />
      <div className="relative w-full max-w-md animate-rise rounded-[24px] border border-line bg-surface p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Discos por lado</h2>
          <button type="button" onClick={onClose} className="grid size-8 place-items-center rounded-full bg-surface-2" aria-label="Cerrar">
            <X className="size-4" />
          </button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <label>
            <span className="mb-1 block text-xs text-muted">Peso total (kg)</span>
            <input inputMode="decimal" defaultValue={fmt(initial)} onChange={(e) => setKg(parse(e.target.value) ?? 0)} className="field num" />
          </label>
          <label>
            <span className="mb-1 block text-xs text-muted">Barra</span>
            <select value={bar} onChange={(e) => setBar(Number(e.target.value))} className="field">
              <option value={20}>Olímpica 20 kg</option>
              <option value={15}>Femenina 15 kg</option>
              <option value={10}>Corta 10 kg</option>
            </select>
          </label>
        </div>
        <div className="mt-6 flex h-28 items-center justify-center gap-1 rounded-card bg-bg/60 px-4" aria-hidden>
          <span className="h-3 w-16 rounded-l bg-fg/40" />
          {res.plates.map((p, i) => (
            <span key={i} className="rounded-sm" style={{ background: colors[p] ?? "#888", width: p >= 10 ? 14 : 10, height: 30 + Math.min(p, 25) * 2.6 }} />
          ))}
          <span className="h-3 w-6 rounded-r bg-fg/40" />
        </div>
        <p className="mt-4 text-center text-sm">{res.plates.length ? res.plates.map((p) => `${String(p).replace(".", ",")} kg`).join(" + ") : kg <= bar ? "Solo la barra" : "—"}</p>
        {res.remainder > 0 && <p className="mt-1 text-center text-xs text-warn">No se puede armar exacto: faltan {String(res.remainder * 2).replace(".", ",")} kg.</p>}
      </div>
    </div>
  );
}
