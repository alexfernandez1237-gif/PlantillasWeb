import type { Metadata } from "next";
import Link from "next/link";
import { getTenant } from "@/server/tenant";
import { getClassCatalog } from "@/server/queries/site";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Clases y horarios", description: "Grilla semanal de clases grupales: spinning, funcional, cross training, yoga, pilates, boxeo y HIIT." };

const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

export default async function ClassesPage() {
  const tenant = await getTenant();
  const { types, schedules } = await getClassCatalog(tenant);
  const typeById = new Map(types.map((t) => [t.id, t]));
  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-5 pb-14 pt-20 md:px-8 md:pt-28">
          <p className="eyebrow text-accent">Clases grupales</p>
          <h1 className="display mt-5 text-5xl md:text-8xl">Grilla semanal</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">Reservá tu lugar desde la app del socio: ves los cupos disponibles en tiempo real y podés cancelar hasta una hora antes.</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {types.map((t) => (
              <span key={t.id} className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm">
                <span className="size-2 rounded-full" style={{ background: t.color }} aria-hidden />
                {t.name}
              </span>
            ))}
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-5 py-14 md:px-8">
        <div className="grid gap-4 md:grid-cols-4 lg:grid-cols-7">
          {DAYS.map((d, i) => {
            const day = schedules.filter((x) => x.schedule.weekday === i + 1);
            return (
              <section key={d} aria-labelledby={`dia-${i}`} className="min-w-0">
                <h2 id={`dia-${i}`} className="eyebrow mb-3 border-b border-line pb-2 text-muted">
                  {d}
                </h2>
                {day.length === 0 ? (
                  <p className="text-sm text-muted">Sin clases</p>
                ) : (
                  <ul className="space-y-2">
                    {day.map(({ schedule, trainerName }) => {
                      const t = typeById.get(schedule.classTypeId);
                      if (!t) return null;
                      return (
                        <li key={schedule.id} className="card relative overflow-hidden p-3.5 pl-4">
                          <span className="absolute inset-y-0 left-0 w-1" style={{ background: t.color }} aria-hidden />
                          <p className="num text-xs text-muted">
                            {schedule.startTime} · {t.durationMin} min
                          </p>
                          <p className="mt-1 font-semibold">{t.name}</p>
                          <p className="mt-0.5 truncate text-xs text-muted">
                            {trainerName ?? "A confirmar"} · {schedule.room}
                          </p>
                          <p className="mt-1 text-[11px] text-muted">Cupo {schedule.capacity}</p>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {types.map((t) => (
            <article key={t.id} className="card p-5">
              <div className="flex items-center justify-between">
                <h3 className="display text-xl">{t.name}</h3>
                <span className="flex gap-1" aria-label={`Intensidad ${t.intensity} de 3`}>
                  {[1, 2, 3].map((n) => (
                    <span key={n} className={cn("h-1.5 w-4 rounded-full", n <= t.intensity ? "bg-accent" : "bg-fg/15")} />
                  ))}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted">{t.description}</p>
              <p className="mt-3 text-xs text-muted">{t.durationMin} minutos · {t.includedInSelected ? "Incluida en Pro y Elite" : "Incluida en Elite"}</p>
            </article>
          ))}
        </div>
        <div className="mt-14 flex flex-wrap gap-3">
          <Link href="/app/clases" className={buttonClass("primary", "lg")}>
            Reservar desde la app
          </Link>
          <Link href="/membresias" className={buttonClass("outline", "lg")}>
            Ver membresías
          </Link>
        </div>
      </div>
    </>
  );
}
