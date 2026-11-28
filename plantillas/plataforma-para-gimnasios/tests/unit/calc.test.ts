import { test } from "node:test";
import assert from "node:assert/strict";
import { bmi, bmiClass, bmrMifflin, bodyFatClass, navyBodyFat, oneRepMax, platesPerSide } from "../../src/lib/calc";

test("IMC y clasificación OMS", () => {
  assert.equal(Math.round(bmi(70, 175) * 10) / 10, 22.9);
  assert.equal(bmiClass(17).key, "bajo");
  assert.equal(bmiClass(22.9).key, "normal");
  assert.equal(bmiClass(27).key, "sobrepeso");
  assert.equal(bmiClass(31).key, "obesidad");
});

test("% de grasa US Navy (valores de referencia)", () => {
  // Hombre 178 cm, cintura 86, cuello 38 → ~17 %
  const m = navyBodyFat({ sex: "male", heightCm: 178, waistCm: 86, neckCm: 38 })!;
  assert.ok(m > 15 && m < 19, `hombre: ${m}`);
  // Mujer 165 cm, cintura 72, cuello 33, cadera 98 → ~27 %
  const f = navyBodyFat({ sex: "female", heightCm: 165, waistCm: 72, neckCm: 33, hipCm: 98 })!;
  assert.ok(f > 24 && f < 30, `mujer: ${f}`);
});

test("% de grasa: sin las medidas necesarias no se estima (no alcanza con altura y peso)", () => {
  assert.equal(navyBodyFat({ sex: "male", heightCm: 178 }), null);
  assert.equal(navyBodyFat({ sex: "female", heightCm: 165, waistCm: 72, neckCm: 33 }), null);
  assert.equal(navyBodyFat({ sex: "male", heightCm: 178, waistCm: 30, neckCm: 40 }), null);
});

test("clasificación de % de grasa por sexo", () => {
  assert.equal(bodyFatClass(12, "male").key, "atleta");
  assert.equal(bodyFatClass(12, "female").key, "esencial");
  assert.equal(bodyFatClass(35, "female").key, "alto");
});

test("metabolismo basal (Mifflin-St Jeor)", () => {
  assert.equal(bmrMifflin({ sex: "male", weightKg: 80, heightCm: 180, age: 30 }), 1780);
  assert.equal(bmrMifflin({ sex: "female", weightKg: 60, heightCm: 165, age: 30 }), 1320.25);
});

test("1RM (Epley) y discos por lado", () => {
  assert.equal(oneRepMax(100, 1), 100);
  assert.equal(Math.round(oneRepMax(100, 10) * 10) / 10, 133.3);
  assert.equal(oneRepMax(0, 5), 0);
  assert.deepEqual(platesPerSide(100).plates, [25, 15]);
  assert.deepEqual(platesPerSide(62.5), { plates: [20, 1.25], remainder: 0 });
  assert.ok(platesPerSide(61.25).remainder > 0, "avisa cuando no se puede armar exacto");
  assert.deepEqual(platesPerSide(20).plates, []);
});
