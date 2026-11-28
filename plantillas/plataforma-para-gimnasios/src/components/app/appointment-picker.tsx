"use client";

import { useActionState, useState } from "react";
import { CalendarCheck } from "lucide-react";
import { cancelAppointmentAction, requestAppointmentAction } from "@/server/actions/appointments";
import { FormMessage, SubmitButton, type ActionState } from "@/components/ui/form";
import { cn } from "@/lib/cn";

export function AppointmentPicker({ trainerId, trainerName, days, slots, timezone }: { trainerId: string; trainerName: string; days: string[]; slots: { date: string; start: string; time: string }[]; timezone: string }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [state, action] = useActionState<ActionState, FormData>(requestAppointmentAction, null);
  const fmtDay = (d: string) => new Intl.DateTimeFormat("es-AR", { weekday: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));
  const sel = slots.find((s) => s.start === selected);
  const long = (iso: string) => new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: timezone }).format(new Date(iso));
  return (
    <div>
      <div className="no-scrollbar -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
        <div className="grid min-w-[640px] grid-cols-7 gap-2">
          {days.map((d) => {
            const daySlots = slots.filter((s) => s.date === d);
            return (
              <div key={d} className="min-w-0">
                <p className="mb-2 text-center text-xs capitalize text-muted">{fmtDay(d)}</p>
                <ul className="space-y-1.5">
                  {daySlots.map((s) => (
                    <li key={s.start}>
                      <button
                        type="button"
                        onClick={() => setSelected(s.start)}
                        aria-pressed={selected === s.start}
                        className={cn("num w-full rounded-btn border py-2 text-sm transition-colors", selected === s.start ? "border-accent bg-accent font-semibold text-accent-fg" : "border-line hover:border-accent/60")}
                      >
                        {s.time}
                      </button>
                    </li>
                  ))}
                  {daySlots.length === 0 && <li className="rounded-btn border border-dashed border-line py-2 text-center text-xs text-muted">—</li>}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
      {sel && (
        <form action={action} className="mt-5 animate-rise rounded-card border border-accent/40 bg-accent/5 p-4">
          <input type="hidden" name="trainerId" value={trainerId} />
          <input type="hidden" name="start" value={sel.start} />
          <p className="flex items-center gap-2 font-semibold">
            <CalendarCheck className="size-4 text-accent" /> {trainerName} · <span className="capitalize">{long(sel.start)}</span>
          </p>
          <label className="mt-3 block">
            <span className="mb-1.5 block text-[13px]">¿Qué querés trabajar? (opcional)</span>
            <input name="notes" maxLength={300} className="field" placeholder="Ej. revisar técnica de sentadilla" />
          </label>
          <FormMessage state={state} className="mt-3" />
          <SubmitButton className="mt-3" pendingText="Enviando…">
            Pedir turno
          </SubmitButton>
        </form>
      )}
      {!sel && state && <FormMessage state={state} className="mt-4" />}
    </div>
  );
}

export function CancelAppointment({ id }: { id: string }) {
  const [state, action] = useActionState<ActionState, FormData>(cancelAppointmentAction, null);
  return (
    <form action={action} className="text-right">
      <input type="hidden" name="id" value={id} />
      <SubmitButton size="sm" variant="ghost">
        Cancelar
      </SubmitButton>
      {state && <p className={`text-[11px] ${state.ok ? "text-ok" : "text-danger"}`}>{state.ok ? state.message : state.error}</p>}
    </form>
  );
}
