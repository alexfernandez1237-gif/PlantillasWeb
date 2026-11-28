import type { Metadata } from "next";
import { requireFeature } from "@/server/access";
import { getAssessments, getMeasurements, getWeights } from "@/server/queries/member";
import { ageFrom } from "@/lib/dates";
import { bmiClass, bodyFatClass } from "@/lib/calc";
import { Card, PageHeader, SectionTitle } from "@/components/ui/primitives";
import { LineChart } from "@/components/viz/charts";
import { CompositionCalculator } from "@/components/app/composition-calculator";
import { dateLabel } from "@/components/app/format";

export const metadata: Metadata = { title: "Composición corporal" };

export default async function CompositionPage() {
  const { user, tenant, membership } = await requireFeature("bodyComposition");
  const [assessments, measurements, weights] = await Promise.all([getAssessments(tenant, user.id), getMeasurements(tenant, user.id), getWeights(tenant, user.id)]);
  const lastM = measurements.at(-1);
  const age = user.birthDate ? ageFrom(user.birthDate, membership.today) : null;
  return (
    <div>
      <PageHeader eyebrow="Cuerpo" title="Composición corporal" description="IMC, porcentaje de grasa estimado y gasto energético. Guardá cada evaluación para ver tu evolución." />
      <CompositionCalculator
        age={age}
        defaults={{ sex: user.sex, birthDate: user.birthDate, heightCm: user.heightCm, weightKg: weights.at(-1)?.weightKg ?? null, waistCm: lastM?.waistCm ?? null, neckCm: lastM?.neckCm ?? null, hipCm: lastM?.hipCm ?? null }}
      />
      {assessments.length > 0 && (
        <div className="mt-8 space-y-4">
          <h2 className="display text-2xl">Tu historial</h2>
          {assessments.length > 1 && (
            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="p-5">
                <SectionTitle title="IMC" />
                <LineChart series={[{ id: "bmi", label: "IMC", points: assessments.map((a) => ({ x: a.date, y: a.bmi })) }]} height={190} ariaLabel="Evolución del IMC" showTable={false} />
              </Card>
              <Card className="p-5">
                <SectionTitle title="% de grasa estimado" />
                <LineChart series={[{ id: "fat", label: "% de grasa estimado", points: assessments.filter((a) => a.bodyFatPct != null).map((a) => ({ x: a.date, y: a.bodyFatPct! })) }]} unit="%" height={190} ariaLabel="Evolución del porcentaje de grasa estimado" showTable={false} />
              </Card>
            </div>
          )}
          <Card className="overflow-x-auto p-5">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-left text-xs text-muted">
                <tr>
                  <th className="py-2 font-normal">Fecha</th>
                  <th className="py-2 font-normal">Peso</th>
                  <th className="py-2 font-normal">IMC</th>
                  <th className="py-2 font-normal">% grasa (est.)</th>
                  <th className="py-2 font-normal">Cintura</th>
                  <th className="py-2 font-normal">Método</th>
                </tr>
              </thead>
              <tbody>
                {[...assessments].reverse().map((a) => (
                  <tr key={a.id} className="border-t border-line">
                    <td className="py-2.5">{dateLabel(a.date, { day: "numeric", month: "short", year: "numeric" })}</td>
                    <td className="num">{a.weightKg.toLocaleString("es-AR")} kg</td>
                    <td className="num">
                      {a.bmi.toLocaleString("es-AR")} <span className="font-sans text-xs text-muted">{bmiClass(a.bmi).label}</span>
                    </td>
                    <td className="num">{a.bodyFatPct != null ? <>{a.bodyFatPct.toLocaleString("es-AR")}% <span className="font-sans text-xs text-muted">{bodyFatClass(a.bodyFatPct, a.sex).label}</span></> : "—"}</td>
                    <td className="num">{a.waistCm ? `${a.waistCm.toLocaleString("es-AR")} cm` : "—"}</td>
                    <td className="text-xs text-muted">{a.method === "us_navy" ? "Fórmula US Navy" : a.method}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </div>
  );
}
