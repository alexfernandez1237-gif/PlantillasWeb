import { test } from "node:test";
import assert from "node:assert/strict";
import { applyPromo, planPrice } from "../../src/lib/pricing";
import { buildSlots } from "../../src/lib/slots";
import { generateRoutine, type LibraryExercise } from "../../src/lib/routine-generator";
import { effectiveFeatures } from "../../src/lib/features";
import { EXERCISES } from "../../src/data/exercises";

const durations = { monthly: { enabled: true, discountPct: 0 }, quarterly: { enabled: true, discountPct: 10 }, annual: { enabled: true, discountPct: 20 } };

test("precios con descuento por duración y promociones", () => {
  assert.equal(planPrice(62000_00, durations, "monthly").total, 62000_00);
  const q = planPrice(62000_00, durations, "quarterly");
  assert.equal(q.total, 167400_00);
  assert.equal(q.savings, 18600_00);
  assert.equal(planPrice(62000_00, durations, "annual").total, 595200_00);
  assert.deepEqual(applyPromo(100000_00, { kind: "percent", value: 15 }), { total: 85000_00, discount: 15000_00 });
  assert.deepEqual(applyPromo(5000_00, { kind: "fixed", value: 10000_00 }), { total: 0, discount: 5000_00 });
});

test("turnos: respeta disponibilidad, ocupados y anticipación mínima", () => {
  const slots = buildSlots({
    availability: [{ weekday: 1, startTime: "09:00", endTime: "12:00" }],
    busy: [{ startsAt: new Date("2026-11-30T13:00:00Z"), endsAt: new Date("2026-11-30T14:00:00Z") }], // 10:00 en Buenos Aires
    from: "2026-11-30",
    days: 7,
    minutes: 60,
    timezone: "America/Argentina/Buenos_Aires",
    now: new Date("2026-11-28T12:00:00Z"),
  });
  assert.deepEqual(slots.map((x) => x.time), ["09:00", "11:00"]);
  const tooSoon = buildSlots({ availability: [{ weekday: 6, startTime: "09:00", endTime: "11:00" }], busy: [], from: "2026-11-28", days: 1, minutes: 60, timezone: "America/Argentina/Buenos_Aires", now: new Date("2026-11-28T12:30:00Z") });
  assert.deepEqual(tooSoon.map((x) => x.time), []);
});

const lib: LibraryExercise[] = EXERCISES.map((e, i) => ({ id: `ex-${i}`, slug: e.slug, name: e.name, primaryMuscle: e.primary, secondaryMuscles: e.secondary, equipment: e.equipment, difficulty: e.difficulty, mechanics: e.mechanics }));

test("asistente de rutinas: días, división, equipamiento y ejercicios a evitar", () => {
  const avoid = lib.find((e) => e.slug === "sentadilla")!.id;
  const r = generateRoutine(lib, { name: "x", goal: "hipertrofia", level: "intermedio", daysPerWeek: 4, sessionMinutes: 60, split: "upper_lower", focus: ["glutes"], equipment: ["barra", "mancuernas", "maquina", "polea"], prefer: [], avoid: [avoid] });
  assert.equal(r.days.length, 4);
  assert.deepEqual(r.days.map((d) => d.name), ["Upper A", "Lower A", "Upper B", "Lower B"]);
  const ids = r.days.flatMap((d) => d.items.map((i) => i.exerciseId));
  assert.ok(!ids.includes(avoid), "no incluye el ejercicio a evitar");
  for (const id of ids) assert.ok(["barra", "mancuernas", "maquina", "polea"].includes(lib.find((e) => e.id === id)!.equipment));
  for (const d of r.days) assert.equal(new Set(d.items.map((i) => i.exerciseId)).size, d.items.length, "sin repetidos en el día");
  // Prioriza glúteos en los días de tren inferior
  assert.equal(lib.find((e) => e.id === r.days[1].items.find(() => true)!.exerciseId)!.mechanics, "compound");
  assert.ok(r.days[1].items.some((i) => lib.find((e) => e.id === i.exerciseId)!.primaryMuscle === "glutes"));
  // Fuerza: menos repeticiones y más descanso que hipertrofia
  const f = generateRoutine(lib, { name: "f", goal: "fuerza", level: "avanzado", daysPerWeek: 3, sessionMinutes: 75, split: "fuerza", focus: [], equipment: ["barra"], prefer: [], avoid: [] });
  const first = f.days[0].items[0];
  assert.ok(first.repsMax <= 5 && first.restSeconds >= 180);
});

test("funciones efectivas según el nivel contratado", () => {
  const all = { memberApp: true, routines: true, workoutMode: true, bodyComposition: true, progressPhotos: true, classes: true, trainerBookings: true, onlinePayments: true, notifications: true, checkIn: true };
  assert.equal(effectiveFeatures("esencial", all).routines, false);
  assert.equal(effectiveFeatures("completo", { ...all, classes: false }).classes, false);
  assert.equal(effectiveFeatures("profesional", all).progressPhotos, true);
});
