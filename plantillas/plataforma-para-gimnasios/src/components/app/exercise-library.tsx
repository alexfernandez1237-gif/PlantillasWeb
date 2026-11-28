"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { DIFFICULTY, EQUIPMENT, MUSCLE_GROUPS, MUSCLES, type MuscleId } from "@/data/muscles";
import { ExercisePictogram } from "@/components/viz/exercise-pictogram";
import { MuscleMap } from "@/components/viz/muscle-map";
import { cn } from "@/lib/cn";

export type ExerciseItem = { id: string; name: string; primaryMuscle: string; secondaryMuscles: string[]; equipment: string; difficulty: number; pattern: string; mine: boolean };

const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function ExerciseLibrary({ items }: { items: ExerciseItem[] }) {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<string>("");
  const [muscle, setMuscle] = useState<MuscleId | null>(null);
  const [equipment, setEquipment] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [mine, setMine] = useState(false);

  const filtered = useMemo(
    () =>
      items.filter((e) => {
        if (q && !norm(e.name).includes(norm(q))) return false;
        if (muscle && e.primaryMuscle !== muscle && !e.secondaryMuscles.includes(muscle)) return false;
        if (group && MUSCLES[e.primaryMuscle as MuscleId]?.group !== group) return false;
        if (equipment && e.equipment !== equipment) return false;
        if (difficulty && String(e.difficulty) !== difficulty) return false;
        if (mine && !e.mine) return false;
        return true;
      }),
    [items, q, muscle, group, equipment, difficulty, mine],
  );
  const highlight = useMemo(() => {
    const v: Partial<Record<MuscleId, number>> = {};
    if (muscle) v[muscle] = 1;
    else if (group) for (const [k, m] of Object.entries(MUSCLES)) if (m.group === group) v[k as MuscleId] = 1;
    return v;
  }, [muscle, group]);
  const active = q || group || muscle || equipment || difficulty || mine;

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <aside className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
        <div className="card hidden p-4 lg:block">
          <p className="mb-2 text-xs text-muted">Tocá un músculo para filtrar</p>
          <MuscleMap values={highlight} className="h-72" selected={muscle} onSelect={(m) => { setMuscle((cur) => (cur === m ? null : m)); setGroup(""); }} showLegend={false} label="Elegí un músculo" />
          {muscle && (
            <button type="button" onClick={() => setMuscle(null)} className="mt-2 inline-flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-1 text-xs font-semibold text-accent">
              {MUSCLES[muscle].label} <X className="size-3" />
            </button>
          )}
        </div>
        <div className="card space-y-3 p-4">
          <label className="relative block">
            <span className="sr-only">Buscar ejercicio</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar ejercicio" className="field pl-9" />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <select value={equipment} onChange={(e) => setEquipment(e.target.value)} className="field text-sm" aria-label="Equipamiento">
              <option value="">Equipamiento</option>
              {Object.entries(EQUIPMENT).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="field text-sm" aria-label="Dificultad">
              <option value="">Dificultad</option>
              {Object.entries(DIFFICULTY).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} className="size-4 accent-[var(--c-accent)]" /> Solo mis ejercicios
          </label>
          {active && (
            <button type="button" onClick={() => { setQ(""); setGroup(""); setMuscle(null); setEquipment(""); setDifficulty(""); setMine(false); }} className="text-xs text-muted underline hover:text-fg">
              Limpiar filtros
            </button>
          )}
        </div>
      </aside>
      <div>
        <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
          <button type="button" onClick={() => { setGroup(""); setMuscle(null); }} className={cn("shrink-0 rounded-full border px-3.5 py-1.5 text-sm", !group && !muscle ? "border-accent bg-accent text-accent-fg" : "border-line text-fg/80")}>
            Todos
          </button>
          {Object.entries(MUSCLE_GROUPS).map(([k, v]) => (
            <button key={k} type="button" onClick={() => { setGroup(group === k ? "" : k); setMuscle(null); }} className={cn("shrink-0 rounded-full border px-3.5 py-1.5 text-sm", group === k ? "border-accent bg-accent text-accent-fg" : "border-line text-fg/80 hover:border-fg/40")}>
              {v}
            </button>
          ))}
        </div>
        <p className="mb-3 text-sm text-muted" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "ejercicio" : "ejercicios"}
        </p>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {filtered.map((e) => (
            <li key={e.id}>
              <Link href={`/app/ejercicios/${e.id}`} className="card group flex h-full flex-col p-3 transition-colors hover:border-accent/50">
                <div className="rounded-btn bg-bg/50 p-1">
                  <ExercisePictogram pattern={e.pattern} primary={e.primaryMuscle} className="w-full" title={e.name} />
                </div>
                <p className="mt-3 text-sm font-semibold leading-snug group-hover:text-accent">{e.name}</p>
                <p className="mt-1 text-xs text-muted">{MUSCLES[e.primaryMuscle as MuscleId]?.label ?? e.primaryMuscle}</p>
                <div className="mt-auto flex items-center justify-between pt-3 text-[11px] text-muted">
                  <span>{EQUIPMENT[e.equipment as keyof typeof EQUIPMENT] ?? e.equipment}</span>
                  <span className="flex gap-0.5" aria-label={`Dificultad ${e.difficulty} de 3`}>
                    {[1, 2, 3].map((n) => (
                      <span key={n} className={cn("h-1 w-2.5 rounded-full", n <= e.difficulty ? "bg-accent" : "bg-fg/15")} />
                    ))}
                  </span>
                </div>
                {e.mine && <span className="mt-2 w-fit rounded-full bg-info/15 px-2 py-0.5 text-[10px] font-semibold text-info">Propio</span>}
              </Link>
            </li>
          ))}
        </ul>
        {filtered.length === 0 && <p className="py-16 text-center text-sm text-muted">No hay ejercicios con esos filtros.</p>}
      </div>
    </div>
  );
}
