import { test } from "node:test";
import assert from "node:assert/strict";
import { comparePeriods, goalProgress, linearTrend, monthlyAverages, movingAverage, weekStreak, weeklyAverages } from "../../src/lib/analytics";

const series = Array.from({ length: 28 }, (_, i) => ({ date: `2026-11-${String(i + 1).padStart(2, "0")}`, value: 80 - i * 0.1 }));

test("tendencia lineal: -0,1 kg por día = -0,7 kg por semana", () => {
  const t = linearTrend(series)!;
  assert.equal(t.perWeek, -0.7);
  assert.equal(linearTrend(series.slice(0, 2)), null);
});

test("promedio móvil de 7 días", () => {
  const ma = movingAverage(series, 7);
  assert.equal(ma[0].value, 80);
  assert.equal(ma[6].value, 79.7);
});

test("promedios semanales y mensuales", () => {
  const w = weeklyAverages([{ date: "2026-11-23", value: 70 }, { date: "2026-11-25", value: 72 }, { date: "2026-11-30", value: 69 }]);
  assert.deepEqual(w.map((x) => [x.week, x.value]), [["2026-11-23", 71], ["2026-11-30", 69]]);
  const m = monthlyAverages([{ date: "2026-10-31", value: 70 }, { date: "2026-11-01", value: 72 }, { date: "2026-11-02", value: 74 }]);
  assert.deepEqual(m.map((x) => [x.month, x.value]), [["2026-10", 70], ["2026-11", 73]]);
});

test("comparación de períodos de igual largo", () => {
  const c = comparePeriods(series, "2026-11-28", 14);
  assert.equal(c.current.from, "2026-11-15");
  assert.equal(c.previous.to, "2026-11-14");
  assert.equal(c.current.points.length, 14);
  assert.equal(c.previous.points.length, 14);
  assert.ok(c.current.stats!.avg < c.previous.stats!.avg);
});

test("racha de semanas y progreso de metas", () => {
  assert.equal(weekStreak(["2026-11-24", "2026-11-17", "2026-11-10", "2026-10-27"], "2026-11-28"), 3);
  // La semana actual sin entrenamientos no corta la racha anterior.
  assert.equal(weekStreak(["2026-11-17", "2026-11-10"], "2026-11-28"), 2);
  assert.equal(goalProgress(72, 66, 69), 0.5);
  assert.equal(goalProgress(30, 32, 33), 1);
  assert.equal(goalProgress(72, 66, 74), 0);
});
