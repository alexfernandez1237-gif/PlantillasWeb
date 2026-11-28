/** Formatos de la app (es-AR por defecto). */
export const kg = (n: number | null | undefined, d = 1) => (n == null ? "—" : `${n.toLocaleString("es-AR", { maximumFractionDigits: d })} kg`);
export const num = (n: number, d = 0) => n.toLocaleString("es-AR", { maximumFractionDigits: d });
export const compact = (n: number) => (n >= 100_000 ? n.toLocaleString("es-AR", { notation: "compact", maximumFractionDigits: 1 }) : n.toLocaleString("es-AR", { maximumFractionDigits: 0 }));
export function duration(sec: number | null | undefined) {
  if (!sec) return "—";
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  return h ? `${h} h ${m} min` : `${m} min`;
}
export const dateLabel = (d: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) => new Intl.DateTimeFormat("es-AR", { ...opts, timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));
export const timeLabel = (d: Date, tz: string) => new Intl.DateTimeFormat("es-AR", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tz }).format(d);
export const dayTimeLabel = (d: Date, tz: string) => new Intl.DateTimeFormat("es-AR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tz }).format(d);
