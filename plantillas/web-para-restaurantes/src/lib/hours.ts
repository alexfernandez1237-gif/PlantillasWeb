/**
 * Horarios: estado "abierto ahora", turnos disponibles para reservar y resumen semanal.
 * Todo se calcula en la zona horaria del restaurante (config.hours.timezone),
 * sin importar dónde esté quien visita la web.
 */
import { config, tx } from "./site";
import { numberLocale } from "./format";
import type { Locale, ServiceWindow, Weekday } from "./types";

export const WEEKDAYS: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const JS_DAY_TO_WEEKDAY: Weekday[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
}

/** Inicio y fin de un turno en minutos. Si cierra después de medianoche, el fin supera 1440. */
export function windowRange(w: ServiceWindow): [number, number] {
  const open = toMinutes(w.open);
  let close = toMinutes(w.close);
  if (close <= open) close += 1440;
  return [open, close];
}

export interface ZonedNow {
  date: string; // AAAA-MM-DD en la zona del restaurante
  minutes: number; // minutos desde medianoche
}

export function zonedNow(now = new Date()): ZonedNow {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: config.hours.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return { date: `${get("year")}-${get("month")}-${get("day")}`, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + days));
  return t.toISOString().slice(0, 10);
}

export function weekdayOf(date: string): Weekday {
  const [y, m, d] = date.split("-").map(Number);
  return JS_DAY_TO_WEEKDAY[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

export function windowsFor(date: string): ServiceWindow[] {
  if (config.hours.closedDates.includes(date)) return [];
  return config.hours.weekly[weekdayOf(date)] ?? [];
}

export function formatTime(minutes: number, locale: Locale): string {
  const m = ((minutes % 1440) + 1440) % 1440;
  const clock = config.hours.clock?.[locale] ?? (locale === "en" ? "12h" : "24h");
  return new Intl.DateTimeFormat(numberLocale(locale), {
    hour: clock === "24h" ? "2-digit" : "numeric",
    minute: "2-digit",
    hourCycle: clock === "24h" ? "h23" : "h12",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2020, 0, 1, Math.floor(m / 60), m % 60)));
}

export function weekdayName(date: string, locale: Locale, style: "long" | "short" = "long"): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat(numberLocale(locale), { weekday: style, timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function formatDateLong(date: string, locale: Locale): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat(numberLocale(locale), {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export type OpenStatus =
  | { open: true; closesAt: number }
  | { open: false; next: { date: string; minutes: number; dayOffset: number } | null };

export function openStatus(now: ZonedNow = zonedNow()): OpenStatus {
  // Turnos de ayer que cruzan la medianoche
  for (const w of windowsFor(addDays(now.date, -1))) {
    const [, close] = windowRange(w);
    if (close > 1440 && now.minutes < close - 1440) return { open: true, closesAt: close - 1440 };
  }
  for (const w of windowsFor(now.date)) {
    const [open, close] = windowRange(w);
    if (now.minutes >= open && now.minutes < close) return { open: true, closesAt: close };
  }
  for (let offset = 0; offset < 14; offset++) {
    const date = addDays(now.date, offset);
    const starts = windowsFor(date)
      .map((w) => windowRange(w)[0])
      .sort((a, b) => a - b)
      .filter((start) => offset > 0 || start > now.minutes);
    if (starts.length) return { open: false, next: { date, minutes: starts[0], dayOffset: offset } };
  }
  return { open: false, next: null };
}

export interface Slot {
  value: string; // "HH:MM"
  label: string;
  group: string;
}

/** Horarios en los que se puede pedir reserva para una fecha. */
export function slotsFor(date: string, locale: Locale, now: ZonedNow = zonedNow()): Slot[] {
  const r = config.reservations;
  const slots: Slot[] = [];
  const isToday = date === now.date;
  for (const w of windowsFor(date)) {
    const [open, close] = windowRange(w);
    const last = close - r.lastSeatingMinutes;
    for (let t = open; t <= last; t += r.slotMinutes) {
      if (isToday && t < now.minutes + r.leadMinutes) continue;
      const m = t % 1440;
      const value = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
      slots.push({ value, label: formatTime(t, locale), group: tx(w.label, locale) });
    }
  }
  return slots;
}

/** Primera fecha (desde hoy) con horarios disponibles. */
export function firstBookableDate(locale: Locale, now: ZonedNow = zonedNow()): string | null {
  for (let i = 0; i <= config.reservations.maxDaysAhead; i++) {
    const date = addDays(now.date, i);
    if (slotsFor(date, locale, now).length) return date;
  }
  return null;
}

export interface HoursRow {
  days: Weekday[];
  label: string;
  windows: string[];
}

/** Resumen semanal que agrupa días consecutivos con el mismo horario ("mar – jue"). */
export function weeklyRows(locale: Locale): HoursRow[] {
  // Fechas de referencia: 2024-01-01 fue lunes.
  const ref = (i: number) => addDays("2024-01-01", i);
  const key = (d: Weekday) => JSON.stringify(config.hours.weekly[d].map((w) => [w.open, w.close]));
  const rows: HoursRow[] = [];
  WEEKDAYS.forEach((day, i) => {
    const last = rows[rows.length - 1];
    if (last && key(last.days[last.days.length - 1]) === key(day)) last.days.push(day);
    else rows.push({ days: [day], label: "", windows: [] });
  });
  for (const row of rows) {
    const first = WEEKDAYS.indexOf(row.days[0]);
    const lastIdx = WEEKDAYS.indexOf(row.days[row.days.length - 1]);
    const name = (i: number) => weekdayName(ref(i), locale, "short").replace(".", "");
    row.label = row.days.length === 1 ? name(first) : `${name(first)} – ${name(lastIdx)}`;
    row.windows = config.hours.weekly[row.days[0]].map((w) => {
      const [o, c] = windowRange(w);
      return `${formatTime(o, locale)} – ${formatTime(c, locale)}`;
    });
  }
  return rows;
}
