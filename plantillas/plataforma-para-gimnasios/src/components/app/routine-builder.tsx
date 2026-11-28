"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Check, GripVertical, Loader2, Plus, Search, Trash2, X } from "lucide-react";
import type { RoutinePayload } from "@/server/actions/routines";
import { GOALS, LEVELS, MUSCLE_GROUPS, MUSCLES, SPLITS, type MuscleId } from "@/data/muscles";
import { buttonClass } from "@/components/ui/button";
import { ExercisePictogram } from "@/components/viz/exercise-pictogram";
import { cn } from "@/lib/cn";

export type BuilderExercise = { id: string; name: string; primaryMuscle: string; pattern: string; equipment: string };
type Item = RoutinePayload["days"][number]["items"][number] & { key: string };
type Day = { key: string; name: string; focus: string; items: Item[] };

let seq = 0;
const k = () => `k${++seq}`;

function NumberField({ label, value, onChange, min, max, step = 1, suffix, className }: { label: string; value: number | null; onChange: (v: number | null) => void; min: number; max: number; step?: number; suffix?: string; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1 block text-[10.5px] text-muted">{label}</span>
      <span className="relative block">
        <input
          inputMode="decimal"
          value={value ?? ""}
          onChange={(e) => {
            const raw = e.target.value.replace(",", ".");
            if (raw === "") return onChange(null);
            const n = Number(raw);
            if (Number.isFinite(n)) onChange(Math.max(min, Math.min(max, step === 1 ? Math.round(n) : n)));
          }}
          className="field num h-9 min-h-9 px-2 py-1 text-center text-sm"
        />
        {suffix && <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-muted">{suffix}</span>}
      </span>
    </label>
  );
}

export function RoutineBuilder({
  routine,
  initialDays,
  exercises,
  saveAction,
  basePath = "/app/rutinas",
}: {
  saveAction: (p: RoutinePayload) => Promise<{ ok: boolean; error?: string }>;
  basePath?: string;
  routine: { id: string; name: string; description: string; goal: string; level: "principiante" | "intermedio" | "avanzado"; split: string; sessionMinutes: number };
  initialDays: { name: string; focus: string; items: Omit<Item, "key">[] }[];
  exercises: BuilderExercise[];
}) {
  const router = useRouter();
  const [meta, setMeta] = useState(routine);
  const [days, setDays] = useState<Day[]>(() => initialDays.map((d) => ({ key: k(), name: d.name, focus: d.focus, items: d.items.map((i) => ({ ...i, key: k() })) })));
  const [picker, setPicker] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();
  const byId = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);
  const drag = useRef<{ day: string; index: number } | null>(null);

  const updateDay = (key: string, fn: (d: Day) => Day) => {
    setSaved(false);
    setDays((ds) => ds.map((d) => (d.key === key ? fn(d) : d)));
  };
  const updateItem = (dayKey: string, itemKey: string, patch: Partial<Item>) => updateDay(dayKey, (d) => ({ ...d, items: d.items.map((i) => (i.key === itemKey ? { ...i, ...patch } : i)) }));
  const move = (dayKey: string, from: number, to: number) =>
    updateDay(dayKey, (d) => {
      if (to < 0 || to >= d.items.length) return d;
      const items = [...d.items];
      const [x] = items.splice(from, 1);
      items.splice(to, 0, x);
      return { ...d, items };
    });

  const save = () => {
    setError(null);
    start(async () => {
      const res = await saveAction({
        id: meta.id,
        name: meta.name,
        description: meta.description,
        goal: meta.goal,
        level: meta.level,
        split: meta.split,
        sessionMinutes: meta.sessionMinutes,
        days: days.map((d) => ({ name: d.name, focus: d.focus, items: d.items.map(({ key: _k, ...rest }) => rest) })),
      }).catch((e: Error) => ({ ok: false, error: e.message }));
      if (res.ok) {
        setSaved(true);
        router.push(`${basePath}/${meta.id}?guardada=1`);
        router.refresh();
      } else setError(res.error ?? "No se pudo guardar.");
    });
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="card grid gap-4 p-5 md:grid-cols-2">
        <label className="md:col-span-2">
          <span className="mb-1.5 block text-[13px] font-medium">Nombre</span>
          <input value={meta.name} onChange={(e) => setMeta({ ...meta, name: e.target.value })} maxLength={80} className="field text-lg font-semibold" />
        </label>
        <label className="md:col-span-2">
          <span className="mb-1.5 block text-[13px] font-medium">Descripción</span>
          <textarea value={meta.description} onChange={(e) => setMeta({ ...meta, description: e.target.value })} rows={2} maxLength={600} className="field" />
        </label>
        <div className="grid grid-cols-2 gap-3 md:col-span-2 md:grid-cols-4">
          <label>
            <span className="mb-1.5 block text-[13px] font-medium">Objetivo</span>
            <select value={meta.goal} onChange={(e) => setMeta({ ...meta, goal: e.target.value })} className="field">
              {Object.entries(GOALS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1.5 block text-[13px] font-medium">Nivel</span>
            <select value={meta.level} onChange={(e) => setMeta({ ...meta, level: e.target.value as typeof meta.level })} className="field">
              {Object.entries(LEVELS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1.5 block text-[13px] font-medium">División</span>
            <select value={meta.split} onChange={(e) => setMeta({ ...meta, split: e.target.value })} className="field">
              {Object.entries(SPLITS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1.5 block text-[13px] font-medium">Duración (min)</span>
            <input inputMode="numeric" value={meta.sessionMinutes} onChange={(e) => setMeta({ ...meta, sessionMinutes: Math.max(15, Math.min(180, Number(e.target.value) || 0)) })} className="field num" />
          </label>
        </div>
      </div>

      {days.map((d, di) => (
        <section key={d.key} className="card p-4 md:p-5" aria-label={`Día ${di + 1}`}>
          <div className="mb-4 flex flex-wrap items-end gap-3">
            <span className="num grid size-9 place-items-center rounded-full bg-accent/15 text-sm font-semibold text-accent">{di + 1}</span>
            <label className="min-w-40 flex-1">
              <span className="sr-only">Nombre del día</span>
              <input value={d.name} onChange={(e) => updateDay(d.key, (x) => ({ ...x, name: e.target.value }))} maxLength={60} className="field font-semibold" placeholder="Nombre del día" />
            </label>
            <label className="min-w-40 flex-1">
              <span className="sr-only">Enfoque</span>
              <input value={d.focus} onChange={(e) => updateDay(d.key, (x) => ({ ...x, focus: e.target.value }))} maxLength={120} className="field" placeholder="Enfoque (ej. pecho y tríceps)" />
            </label>
            <button type="button" onClick={() => days.length > 1 && confirm(`¿Quitar "${d.name}"?`) && setDays((ds) => ds.filter((x) => x.key !== d.key))} disabled={days.length === 1} className="grid size-10 place-items-center rounded-full text-muted hover:bg-danger/10 hover:text-danger disabled:opacity-30" aria-label={`Quitar ${d.name}`}>
              <Trash2 className="size-4" />
            </button>
          </div>
          <ol className="space-y-2">
            {d.items.map((it, ii) => {
              const ex = byId.get(it.exerciseId);
              return (
                <li
                  key={it.key}
                  draggable
                  onDragStart={() => (drag.current = { day: d.key, index: ii })}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (drag.current && drag.current.day === d.key) move(d.key, drag.current.index, ii);
                    drag.current = null;
                  }}
                  className="rounded-btn border border-line bg-bg/40 p-3"
                >
                  <div className="flex items-center gap-3">
                    <GripVertical className="hidden size-4 shrink-0 cursor-grab text-muted md:block" aria-hidden />
                    <div className="hidden w-14 shrink-0 rounded bg-surface sm:block">{ex && <ExercisePictogram pattern={ex.pattern} primary={ex.primaryMuscle} className="w-full" />}</div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{ex?.name ?? "Ejercicio"}</p>
                      <p className="text-xs text-muted">{ex ? MUSCLES[ex.primaryMuscle as MuscleId]?.label : ""}</p>
                    </div>
                    <div className="flex shrink-0 items-center">
                      <button type="button" onClick={() => move(d.key, ii, ii - 1)} disabled={ii === 0} className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-fg disabled:opacity-25" aria-label="Subir">
                        <ArrowUp className="size-4" />
                      </button>
                      <button type="button" onClick={() => move(d.key, ii, ii + 1)} disabled={ii === d.items.length - 1} className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-fg disabled:opacity-25" aria-label="Bajar">
                        <ArrowDown className="size-4" />
                      </button>
                      <button type="button" onClick={() => updateDay(d.key, (x) => ({ ...x, items: x.items.filter((i) => i.key !== it.key) }))} className="grid size-8 place-items-center rounded-full text-muted hover:bg-danger/10 hover:text-danger" aria-label={`Quitar ${ex?.name ?? "ejercicio"}`}>
                        <X className="size-4" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-5 gap-2 sm:pl-[4.5rem] md:pl-[6.25rem]">
                    <NumberField label="Series" value={it.sets} min={1} max={12} onChange={(v) => updateItem(d.key, it.key, { sets: v ?? 1 })} />
                    <NumberField label="Reps mín" value={it.repsMin} min={1} max={100} onChange={(v) => updateItem(d.key, it.key, { repsMin: v ?? 1 })} />
                    <NumberField label="Reps máx" value={it.repsMax} min={1} max={100} onChange={(v) => updateItem(d.key, it.key, { repsMax: v ?? 1 })} />
                    <NumberField label="Descanso" value={it.restSeconds} min={0} max={600} suffix="s" onChange={(v) => updateItem(d.key, it.key, { restSeconds: v ?? 0 })} />
                    <NumberField label="Peso" value={it.targetWeightKg} min={0} max={1000} step={0.5} suffix="kg" onChange={(v) => updateItem(d.key, it.key, { targetWeightKg: v })} />
                  </div>
                </li>
              );
            })}
          </ol>
          {d.items.length === 0 && <p className="rounded-btn border border-dashed border-line py-6 text-center text-sm text-muted">Sin ejercicios todavía.</p>}
          <button type="button" onClick={() => setPicker(d.key)} className={buttonClass("outline", "sm", "mt-3")}>
            <Plus className="size-4" /> Agregar ejercicio
          </button>
        </section>
      ))}

      <button type="button" onClick={() => days.length < 7 && setDays((ds) => [...ds, { key: k(), name: `Día ${ds.length + 1}`, focus: "", items: [] }])} disabled={days.length >= 7} className={buttonClass("secondary", "md", "w-full")}>
        <Plus className="size-4" /> Agregar día {days.length >= 7 && "(máximo 7)"}
      </button>

      <div className="fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 border-t border-line bg-bg/92 px-4 py-3 backdrop-blur-xl lg:bottom-0 lg:left-64">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <p className={cn("text-sm", error ? "text-danger" : "text-muted")} role={error ? "alert" : "status"}>
            {error ?? (saved ? "Cambios guardados." : `${days.length} ${days.length === 1 ? "día" : "días"} · ${days.reduce((a, d) => a + d.items.length, 0)} ejercicios`)}
          </p>
          <div className="flex gap-2">
            <Link href={`${basePath}/${meta.id}`} className={buttonClass("ghost", "md")}>
              Cancelar
            </Link>
            <button type="button" onClick={save} disabled={pending} className={buttonClass("primary", "md")}>
              {pending ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} Guardar rutina
            </button>
          </div>
        </div>
      </div>

      {picker && (
        <ExercisePicker
          exercises={exercises}
          onClose={() => setPicker(null)}
          onPick={(id) => {
            updateDay(picker, (d) => ({ ...d, items: [...d.items, { key: k(), exerciseId: id, sets: 3, repsMin: 8, repsMax: 12, restSeconds: 90, targetWeightKg: null, notes: null }] }));
          }}
          already={days.find((d) => d.key === picker)?.items.map((i) => i.exerciseId) ?? []}
        />
      )}
    </div>
  );
}

export function ExercisePicker({ exercises, onPick, onClose, already = [] }: { exercises: BuilderExercise[]; onPick: (id: string) => void; onClose: () => void; already?: string[] }) {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("");
  const [added, setAdded] = useState<string[]>([]);
  const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const list = exercises.filter((e) => (!q || norm(e.name).includes(norm(q))) && (!group || MUSCLES[e.primaryMuscle as MuscleId]?.group === group));
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label="Elegir ejercicio">
      <button type="button" className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-label="Cerrar" />
      <div className="relative flex max-h-[88dvh] w-full max-w-2xl animate-rise flex-col rounded-t-[24px] border border-line bg-surface sm:rounded-[24px]">
        <div className="border-b border-line p-4">
          <div className="flex items-center justify-between">
            <p className="font-semibold">Agregar ejercicios</p>
            <button type="button" onClick={onClose} className={buttonClass("primary", "sm")}>
              Listo{added.length ? ` (${added.length})` : ""}
            </button>
          </div>
          <label className="relative mt-3 block">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar" className="field pl-9" aria-label="Buscar ejercicio" />
          </label>
          <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto">
            <button type="button" onClick={() => setGroup("")} className={cn("shrink-0 rounded-full border px-3 py-1 text-xs", !group ? "border-accent bg-accent text-accent-fg" : "border-line")}>
              Todos
            </button>
            {Object.entries(MUSCLE_GROUPS).map(([g, l]) => (
              <button key={g} type="button" onClick={() => setGroup(g)} className={cn("shrink-0 rounded-full border px-3 py-1 text-xs", group === g ? "border-accent bg-accent text-accent-fg" : "border-line")}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <ul className="flex-1 overflow-y-auto p-2">
          {list.map((e) => {
            const inDay = already.includes(e.id) || added.includes(e.id);
            return (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => {
                    onPick(e.id);
                    setAdded((a) => [...a, e.id]);
                  }}
                  className="flex w-full items-center gap-3 rounded-btn p-2 text-left hover:bg-surface-2"
                >
                  <span className="w-12 shrink-0 rounded bg-bg/50">
                    <ExercisePictogram pattern={e.pattern} primary={e.primaryMuscle} className="w-full" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{e.name}</span>
                    <span className="block text-xs text-muted">{MUSCLES[e.primaryMuscle as MuscleId]?.label}</span>
                  </span>
                  {inDay ? <Check className="size-4 text-accent" aria-label="Ya agregado" /> : <Plus className="size-4 text-muted" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
