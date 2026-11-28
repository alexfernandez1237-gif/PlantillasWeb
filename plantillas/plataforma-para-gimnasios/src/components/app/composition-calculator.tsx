"use client";

import { useActionState, useMemo, useState } from "react";
import { Info, Stethoscope } from "lucide-react";
import { saveAssessmentAction } from "@/server/actions/body";
import { ACTIVITY_FACTORS, bmi, bmiClass, bmrMifflin, bodyFatClass, navyBodyFat } from "@/lib/calc";
import { FormMessage, SubmitButton, type ActionState } from "@/components/ui/form";
import { Label } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";

type Defaults = { sex: "male" | "female" | null; birthDate: string | null; heightCm: number | null; weightKg: number | null; waistCm: number | null; neckCm: number | null; hipCm: number | null };
const toNum = (v: string) => {
  const n = Number(v.replace(",", "."));
  return v.trim() === "" || !Number.isFinite(n) ? null : n;
};

/** Escala horizontal con la posición del valor (IMC o % de grasa). */
function Scale({ value, min, max, bands }: { value: number | null; min: number; max: number; bands: { to: number; label: string; tone: string }[] }) {
  const pos = value == null ? null : Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  let from = min;
  return (
    <div className="mt-4">
      <div className="relative flex h-2 gap-0.5">
        {bands.map((b) => {
          const w = ((Math.min(b.to, max) - from) / (max - min)) * 100;
          from = b.to;
          return <span key={b.label} className={cn("h-full first:rounded-l-full last:rounded-r-full", b.tone)} style={{ width: `${w}%` }} />;
        })}
        {pos != null && <span className="absolute -top-1.5 size-5 -translate-x-1/2 rounded-full border-[3px] border-surface bg-fg shadow transition-[left] duration-500" style={{ left: `${pos}%` }} aria-hidden />}
      </div>
      <div className="mt-2 flex text-[10.5px] text-muted">
        {(() => {
          let f = min;
          return bands.map((b) => {
            const w = ((Math.min(b.to, max) - f) / (max - min)) * 100;
            f = b.to;
            return (
              <span key={b.label} style={{ width: `${w}%` }} className="truncate pr-1">
                {b.label}
              </span>
            );
          });
        })()}
      </div>
    </div>
  );
}

export function CompositionCalculator({ defaults, age }: { defaults: Defaults; age: number | null }) {
  const [state, action] = useActionState<ActionState, FormData>(saveAssessmentAction, null);
  const [sex, setSex] = useState<"male" | "female">(defaults.sex ?? "female");
  const [f, setF] = useState({
    birthDate: defaults.birthDate ?? "",
    heightCm: defaults.heightCm?.toString().replace(".", ",") ?? "",
    weightKg: defaults.weightKg?.toString().replace(".", ",") ?? "",
    waistCm: defaults.waistCm?.toString().replace(".", ",") ?? "",
    neckCm: defaults.neckCm?.toString().replace(".", ",") ?? "",
    hipCm: defaults.hipCm?.toString().replace(".", ",") ?? "",
  });
  const [activity, setActivity] = useState<keyof typeof ACTIVITY_FACTORS>("moderado");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((p) => ({ ...p, [k]: e.target.value }));

  const r = useMemo(() => {
    const h = toNum(f.heightCm);
    const w = toNum(f.weightKg);
    const ageNow = f.birthDate ? Math.floor((Date.now() - Date.parse(f.birthDate)) / (365.25 * 86_400_000)) : age;
    const b = h && w && h > 100 && w > 25 ? bmi(w, h) : null;
    const fat = h ? navyBodyFat({ sex, heightCm: h, waistCm: toNum(f.waistCm), neckCm: toNum(f.neckCm), hipCm: toNum(f.hipCm) }) : null;
    const bmr = h && w && ageNow ? bmrMifflin({ sex, weightKg: w, heightCm: h, age: ageNow }) : null;
    return { bmi: b, bmiClass: b ? bmiClass(b) : null, fat, fatClass: fat != null ? bodyFatClass(fat, sex) : null, bmr, tdee: bmr ? bmr * ACTIVITY_FACTORS[activity].factor : null, fatMass: fat != null && w ? (w * fat) / 100 : null, lean: fat != null && w ? w * (1 - fat / 100) : null };
  }, [f, sex, activity, age]);

  const fatBands = sex === "male" ? [6, 14, 18, 25, 40] : [14, 21, 25, 32, 45];
  const missingForFat = sex === "male" ? !f.waistCm || !f.neckCm : !f.waistCm || !f.neckCm || !f.hipCm;

  return (
    <form action={action} className="grid gap-4 lg:grid-cols-[380px_1fr]" noValidate>
      <div className="card h-fit space-y-4 p-5">
        <fieldset>
          <legend className="mb-1.5 text-[13px] font-medium text-fg/85">Sexo biológico (para la fórmula)</legend>
          <div className="grid grid-cols-2 gap-2">
            {(["female", "male"] as const).map((v) => (
              <label key={v} className={cn("cursor-pointer rounded-btn border px-3 py-2.5 text-center text-sm", sex === v ? "border-accent bg-accent/10 font-semibold text-accent" : "border-line")}>
                <input type="radio" name="sex" value={v} checked={sex === v} onChange={() => setSex(v)} className="sr-only" />
                {v === "female" ? "Femenino" : "Masculino"}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <Label htmlFor="c-birth">Fecha de nacimiento</Label>
            <input id="c-birth" name="birthDate" type="date" value={f.birthDate} onChange={set("birthDate")} required className="field" />
          </div>
          <div>
            <Label htmlFor="c-h">Altura (cm)</Label>
            <input id="c-h" name="heightCm" inputMode="decimal" value={f.heightCm} onChange={set("heightCm")} required className="field num" />
          </div>
          <div>
            <Label htmlFor="c-w">Peso (kg)</Label>
            <input id="c-w" name="weightKg" inputMode="decimal" value={f.weightKg} onChange={set("weightKg")} required className="field num" />
          </div>
          <div>
            <Label htmlFor="c-waist" hint="ombligo">
              Cintura (cm)
            </Label>
            <input id="c-waist" name="waistCm" inputMode="decimal" value={f.waistCm} onChange={set("waistCm")} className="field num" />
          </div>
          <div>
            <Label htmlFor="c-neck">Cuello (cm)</Label>
            <input id="c-neck" name="neckCm" inputMode="decimal" value={f.neckCm} onChange={set("neckCm")} className="field num" />
          </div>
          {sex === "female" && (
            <div>
              <Label htmlFor="c-hip">Cadera (cm)</Label>
              <input id="c-hip" name="hipCm" inputMode="decimal" value={f.hipCm} onChange={set("hipCm")} className="field num" />
            </div>
          )}
        </div>
        <FormMessage state={state} />
        <SubmitButton className="w-full">Guardar en mi historial</SubmitButton>
        <p className="text-xs text-muted">Los resultados se calculan mientras escribís. Guardar es opcional.</p>
      </div>

      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <section className="card p-5" aria-live="polite">
            <p className="eyebrow text-muted">Índice de masa corporal · IMC</p>
            <p className="mt-3 flex items-baseline gap-3">
              <span className="num text-4xl font-semibold">{r.bmi ? r.bmi.toLocaleString("es-AR", { maximumFractionDigits: 1 }) : "—"}</span>
              {r.bmiClass && <span className="text-sm font-semibold">{r.bmiClass.label}</span>}
            </p>
            <Scale value={r.bmi} min={15} max={40} bands={[{ to: 18.5, label: "Bajo", tone: "bg-info/60" }, { to: 25, label: "Saludable", tone: "bg-ok/70" }, { to: 30, label: "Sobrepeso", tone: "bg-warn/70" }, { to: 40, label: "Obesidad", tone: "bg-danger/70" }]} />
            <p className="mt-4 text-xs leading-relaxed text-muted">
              <strong className="text-fg/80">Qué es:</strong> la relación entre tu peso y tu altura (kg/m²). Es solo un indicador de población: <strong className="text-fg/80">no distingue músculo de grasa</strong>, así que en personas musculosas suele dar alto.
            </p>
          </section>
          <section className="card p-5" aria-live="polite">
            <p className="eyebrow text-muted">% de grasa corporal · ESTIMADO</p>
            <p className="mt-3 flex items-baseline gap-3">
              <span className="num text-4xl font-semibold">{r.fat != null ? `${r.fat.toLocaleString("es-AR", { maximumFractionDigits: 1 })}%` : "—"}</span>
              {r.fatClass && <span className="text-sm font-semibold">{r.fatClass.label}</span>}
            </p>
            <Scale
              value={r.fat}
              min={sex === "male" ? 2 : 10}
              max={fatBands[4]}
              bands={[
                { to: fatBands[0], label: "Esencial", tone: "bg-info/60" },
                { to: fatBands[1], label: "Atlético", tone: "bg-ok/70" },
                { to: fatBands[2], label: "Fitness", tone: "bg-ok/45" },
                { to: fatBands[3], label: "Promedio", tone: "bg-warn/60" },
                { to: fatBands[4], label: "Alto", tone: "bg-danger/60" },
              ]}
            />
            {missingForFat ? (
              <p className="mt-4 text-xs text-warn">Para estimarlo necesitás cargar cintura y cuello{sex === "female" ? " y cadera" : ""}. Con altura y peso solos no se puede conocer el porcentaje de grasa.</p>
            ) : (
              <p className="mt-4 text-xs leading-relaxed text-muted">
                <strong className="text-fg/80">Cómo se calcula:</strong> fórmula de la Marina de EE. UU. (US Navy), con circunferencias. Es una estimación con un margen de error de varios puntos.
                {r.fatMass != null && r.lean != null && (
                  <>
                    {" "}
                    Masa grasa ≈ {r.fatMass.toLocaleString("es-AR", { maximumFractionDigits: 1 })} kg · masa libre de grasa ≈ {r.lean.toLocaleString("es-AR", { maximumFractionDigits: 1 })} kg.
                  </>
                )}
              </p>
            )}
          </section>
        </div>
        <section className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="eyebrow text-muted">Gasto energético · ESTIMADO</p>
            <select value={activity} onChange={(e) => setActivity(e.target.value as keyof typeof ACTIVITY_FACTORS)} className="field w-auto py-1.5 text-sm" aria-label="Nivel de actividad">
              {Object.entries(ACTIVITY_FACTORS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted">Metabolismo basal</p>
              <p className="num mt-1 text-2xl font-semibold">{r.bmr ? `${Math.round(r.bmr).toLocaleString("es-AR")} kcal` : "—"}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Gasto diario aproximado</p>
              <p className="num mt-1 text-2xl font-semibold">{r.tdee ? `${Math.round(r.tdee).toLocaleString("es-AR")} kcal` : "—"}</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted">Ecuación de Mifflin-St Jeor multiplicada por un factor de actividad. Sirve como punto de partida, no como indicación nutricional.</p>
        </section>
        <section className="grid gap-3 md:grid-cols-3">
          {[
            { t: "IMC", d: "Calculado con peso y altura. Indicador general, no mide grasa." },
            { t: "% de grasa estimado", d: "Fórmula con circunferencias. Útil para ver tendencias si te medís siempre igual." },
            { t: "Medición clínica", d: "DEXA, bioimpedancia médica o pliegues con un profesional. Es la única forma de medir la composición con precisión." },
          ].map((x, i) => (
            <div key={x.t} className={cn("rounded-card border border-line p-4", i === 2 && "border-dashed")}>
              <p className="text-sm font-semibold">{x.t}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{x.d}</p>
            </div>
          ))}
        </section>
        <p className="flex gap-3 rounded-card border border-warn/30 bg-warn/8 p-4 text-sm">
          <Stethoscope className="mt-0.5 size-4 shrink-0 text-warn" />
          <span>
            <strong>Esto no es un diagnóstico médico.</strong> Los valores son estimaciones orientativas. Ante cualquier duda sobre tu salud, tu peso o tu alimentación, consultá con un médico o un nutricionista.
          </span>
        </p>
        <p className="flex gap-2 text-xs text-muted">
          <Info className="mt-0.5 size-3.5 shrink-0" /> Cómo medirte: cintura a la altura del ombligo, cuello debajo de la nuez, cadera en la parte más ancha. Cinta horizontal, sin apretar, sin contraer.
        </p>
      </div>
    </form>
  );
}
