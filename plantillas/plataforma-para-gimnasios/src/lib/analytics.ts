/** Cálculos de seguimiento (puros, sin base de datos: se prueban con tests unitarios). */
import { addDays, diffDays, startOfWeek } from "./dates";

export type DatedValue = { date: string; value: number };

const round = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

/** Promedio móvil de los últimos `days` días calendario para cada punto. */
export function movingAverage(points: DatedValue[], days = 7): DatedValue[] {
  const sorted = [...points].sort((a, b) => a.date.localeCompare(b.date));
  return sorted.map((p) => {
    const from = addDays(p.date, -(days - 1));
    const win = sorted.filter((q) => q.date >= from && q.date <= p.date);
    return { date: p.date, value: round(win.reduce((a, q) => a + q.value, 0) / win.length, 2) };
  });
}

/** Tendencia lineal (mínimos cuadrados). Devuelve la pendiente por día y por semana. */
export function linearTrend(points: DatedValue[]): { perDay: number; perWeek: number; intercept: number } | null {
  if (points.length < 3) return null;
  const sorted = [...points].sort((a, b) => a.date.localeCompare(b.date));
  const x0 = sorted[0].date;
  const xs = sorted.map((p) => diffDays(p.date, x0));
  const ys = sorted.map((p) => p.value);
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    den += (xs[i] - mx) ** 2;
  }
  if (den === 0) return null;
  const perDay = num / den;
  return { perDay, perWeek: round(perDay * 7, 2), intercept: my - perDay * mx };
}

/** Promedio por semana (semanas que empiezan el lunes). */
export function weeklyAverages(points: DatedValue[]): { week: string; value: number; n: number }[] {
  const map = new Map<string, number[]>();
  for (const p of points) {
    const w = startOfWeek(p.date);
    map.set(w, [...(map.get(w) ?? []), p.value]);
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([week, vs]) => ({ week, value: round(vs.reduce((a, b) => a + b, 0) / vs.length, 2), n: vs.length }));
}

/** Promedio por mes (AAAA-MM). */
export function monthlyAverages(points: DatedValue[]): { month: string; value: number; n: number }[] {
  const map = new Map<string, number[]>();
  for (const p of points) {
    const m = p.date.slice(0, 7);
    map.set(m, [...(map.get(m) ?? []), p.value]);
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, vs]) => ({ month, value: round(vs.reduce((a, b) => a + b, 0) / vs.length, 2), n: vs.length }));
}

/** Compara dos períodos de igual largo que terminan en `end` (actual) y justo antes (anterior). */
export function comparePeriods(points: DatedValue[], end: string, days: number) {
  const curFrom = addDays(end, -(days - 1));
  const prevTo = addDays(curFrom, -1);
  const prevFrom = addDays(prevTo, -(days - 1));
  const cur = points.filter((p) => p.date >= curFrom && p.date <= end).sort((a, b) => a.date.localeCompare(b.date));
  const prev = points.filter((p) => p.date >= prevFrom && p.date <= prevTo).sort((a, b) => a.date.localeCompare(b.date));
  const stats = (arr: DatedValue[]) =>
    arr.length
      ? { avg: round(arr.reduce((a, p) => a + p.value, 0) / arr.length, 2), min: Math.min(...arr.map((p) => p.value)), max: Math.max(...arr.map((p) => p.value)), change: round(arr[arr.length - 1].value - arr[0].value, 2), n: arr.length }
      : null;
  return {
    current: { from: curFrom, to: end, points: cur.map((p) => ({ day: diffDays(p.date, curFrom) + 1, value: p.value })), stats: stats(cur) },
    previous: { from: prevFrom, to: prevTo, points: prev.map((p) => ({ day: diffDays(p.date, prevFrom) + 1, value: p.value })), stats: stats(prev) },
  };
}

/** Racha de semanas consecutivas (hasta la actual) con al menos `min` entrenamientos. */
export function weekStreak(sessionDates: string[], today: string, min = 1): number {
  const perWeek = new Map<string, number>();
  for (const d of sessionDates) perWeek.set(startOfWeek(d), (perWeek.get(startOfWeek(d)) ?? 0) + 1);
  let w = startOfWeek(today);
  // La semana actual cuenta si ya cumple; si no, se empieza a contar desde la anterior.
  if ((perWeek.get(w) ?? 0) < min) w = addDays(w, -7);
  let streak = 0;
  while ((perWeek.get(w) ?? 0) >= min) {
    streak++;
    w = addDays(w, -7);
  }
  return streak;
}

/** Progreso hacia una meta (0–1), sirve para bajar o subir. */
export function goalProgress(start: number, target: number, current: number): number {
  if (start === target) return current === target ? 1 : 0;
  return Math.max(0, Math.min(1, (current - start) / (target - start)));
}
