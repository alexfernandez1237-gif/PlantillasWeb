/** Turnos disponibles de un entrenador (función pura, se prueba con tests unitarios). */
import { addDays, weekdayOf, zonedToUtc } from "./dates";

export type Availability = { weekday: number; startTime: string; endTime: string };
export type Busy = { startsAt: Date; endsAt: Date };

export function buildSlots(opts: { availability: Availability[]; busy: Busy[]; from: string; days: number; minutes: number; timezone: string; now?: Date; minLeadMinutes?: number }) {
  const now = opts.now ?? new Date();
  const lead = (opts.minLeadMinutes ?? 120) * 60_000;
  const out: { date: string; start: Date; end: Date; time: string }[] = [];
  for (let i = 0; i < opts.days; i++) {
    const date = addDays(opts.from, i);
    const wd = weekdayOf(date);
    for (const a of opts.availability.filter((x) => x.weekday === wd)) {
      const [sh, sm] = a.startTime.split(":").map(Number);
      const [eh, em] = a.endTime.split(":").map(Number);
      for (let m = sh * 60 + sm; m + opts.minutes <= eh * 60 + em; m += opts.minutes) {
        const time = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
        const start = zonedToUtc(date, time, opts.timezone);
        const end = new Date(start.getTime() + opts.minutes * 60_000);
        if (start.getTime() < now.getTime() + lead) continue;
        if (opts.busy.some((b) => b.startsAt < end && b.endsAt > start)) continue;
        out.push({ date, start, end, time });
      }
    }
  }
  return out.sort((a, b) => a.start.getTime() - b.start.getTime());
}
