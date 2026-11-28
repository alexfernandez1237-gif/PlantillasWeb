"use client";

/**
 * Gráficos propios en SVG (sin librerías externas).
 * Criterios: una sola escala por gráfico, trazos finos (2 px), grilla tenue, etiquetas selectivas,
 * tooltip con mira al pasar el mouse o con las flechas del teclado y tabla de datos accesible.
 * Serie principal = color de acento del gimnasio; comparación = gris.
 */
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

// ── utilidades ──────────────────────────────────────────────────────────────
function useWidth<T extends HTMLElement>(fallback = 640) {
  const ref = useRef<T>(null);
  const [w, setW] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(200, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

const nf = (decimals: number) => new Intl.NumberFormat("es-AR", { maximumFractionDigits: decimals, minimumFractionDigits: 0 });
function formatValue(v: number, decimals = 1, unit?: string) {
  const s = Math.abs(v) >= 10_000 ? new Intl.NumberFormat("es-AR", { notation: "compact", maximumFractionDigits: 1 }).format(v) : nf(decimals).format(v);
  return unit ? `${s} ${unit}` : s;
}
const dayFmt = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", timeZone: "UTC" });
const longDayFmt = new Intl.DateTimeFormat("es-AR", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const monthFmt = new Intl.DateTimeFormat("es-AR", { month: "short", timeZone: "UTC" });
const toMs = (d: string) => Date.parse(`${d}T00:00:00Z`);

function niceTicks(min: number, max: number, count = 4) {
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const raw = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v * 1e6) / 1e6);
  return { ticks, lo, hi, step };
}

function decimalsFor(step: number) {
  if (Number.isInteger(step)) return 0;
  return Number.isInteger(step * 10) ? 1 : 2;
}

/** Contenedor con tooltip posicionado sobre el gráfico. */
function Tooltip({ x, y, width, children }: { x: number; y: number; width: number; children: ReactNode }) {
  const left = Math.min(Math.max(x, 70), width - 70);
  return (
    <div className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-btn border border-line bg-bg/95 px-3 py-2 text-xs shadow-xl backdrop-blur" style={{ left, top: y - 10 }} role="status">
      {children}
    </div>
  );
}

function DataTable({ caption, head, rows }: { caption: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <details className="group mt-2 text-xs text-muted">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded px-1 py-0.5 hover:text-fg [&::-webkit-details-marker]:hidden">
        <span className="transition-transform group-open:rotate-90">›</span> Ver datos
      </summary>
      <div className="mt-2 max-h-64 overflow-auto rounded-btn border border-line">
        <table className="w-full text-left">
          <caption className="sr-only">{caption}</caption>
          <thead className="sticky top-0 bg-surface">
            <tr>
              {head.map((h) => (
                <th key={h} scope="col" className="px-3 py-2 font-medium text-fg/80">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="num">
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-line">
                {r.map((c, j) => (
                  <td key={j} className="px-3 py-1.5">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

// ── Línea / área ────────────────────────────────────────────────────────────
export type LineSeries = {
  id: string;
  label: string;
  points: { x: string | number; y: number }[];
  /** accent = serie principal; muted = comparación o contexto. */
  tone?: "accent" | "muted";
  style?: "line" | "dots";
  area?: boolean;
};

export function LineChart({
  series,
  height = 240,
  unit,
  decimals = 1,
  xType = "date",
  xPrefix = "Día ",
  goal,
  ariaLabel,
  showTable = true,
  yPad = 0.1,
}: {
  series: LineSeries[];
  height?: number;
  unit?: string;
  decimals?: number;
  xType?: "date" | "index";
  xPrefix?: string;
  goal?: { y: number; label: string } | null;
  ariaLabel: string;
  showTable?: boolean;
  yPad?: number;
}) {
  const [wrapRef, width] = useWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const id = useId();
  const xv = (x: string | number) => (xType === "date" ? toMs(String(x)) : Number(x));
  const fmtX = (x: string | number, long = false) => (xType === "date" ? (long ? longDayFmt : dayFmt).format(new Date(toMs(String(x)))) : `${xPrefix}${x}`);

  const all = series.flatMap((s) => s.points);
  const main = series.find((s) => s.tone !== "muted" && s.style !== "dots") ?? series[0];
  const m = { l: 44, r: 58, t: 14, b: 26 };
  const iw = Math.max(10, width - m.l - m.r);
  const ih = height - m.t - m.b;

  const geo = useMemo(() => {
    if (!all.length) return null;
    const ys = all.map((p) => p.y).concat(goal ? [goal.y] : []);
    let ymin = Math.min(...ys);
    let ymax = Math.max(...ys);
    const pad = (ymax - ymin || Math.abs(ymax) * 0.05 || 1) * yPad;
    ymin -= pad;
    ymax += pad;
    const t = niceTicks(ymin, ymax, 4);
    const xs = all.map((p) => xv(p.x));
    const xmin = Math.min(...xs);
    const xmax = Math.max(...xs);
    const sx = (x: number) => m.l + (xmax === xmin ? iw / 2 : ((x - xmin) / (xmax - xmin)) * iw);
    const sy = (y: number) => m.t + ih - ((y - t.lo) / (t.hi - t.lo)) * ih;
    // Ticks del eje X
    const n = Math.max(2, Math.min(6, Math.floor(iw / 90)));
    const xticks = Array.from({ length: n }, (_, i) => xmin + ((xmax - xmin) * i) / (n - 1));
    return { t, sx, sy, xmin, xmax, xticks };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(series), goal?.y, width, height]);

  if (!geo || !main) return <div className="grid h-40 place-items-center text-sm text-muted">Todavía no hay datos.</div>;
  const { t, sx, sy, xticks } = geo;
  const mainPts = main.points;
  const pathOf = (pts: LineSeries["points"]) => pts.map((p, i) => `${i ? "L" : "M"}${sx(xv(p.x)).toFixed(1)},${sy(p.y).toFixed(1)}`).join("");
  const last = mainPts[mainPts.length - 1];
  const yDec = Math.max(decimalsFor(t.step), 0);

  const nearest = (px: number) => {
    let best = 0;
    let bd = Infinity;
    mainPts.forEach((p, i) => {
      const d = Math.abs(sx(xv(p.x)) - px);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    return best;
  };
  const activePt = active != null ? mainPts[active] : null;
  const valueAt = (s: LineSeries, x: string | number) => {
    const target = xv(x);
    let best: LineSeries["points"][number] | null = null;
    let bd = Infinity;
    for (const p of s.points) {
      const d = Math.abs(xv(p.x) - target);
      if (d < bd) {
        bd = d;
        best = p;
      }
    }
    const tol = xType === "date" ? 3.5 * 86_400_000 : 0.5;
    return best && bd <= tol ? best : null;
  };

  return (
    <div>
      <div
        ref={wrapRef}
        className="relative outline-none focus-visible:ring-2 focus-visible:ring-accent/60 rounded-btn"
        tabIndex={0}
        role="group"
        aria-label={`${ariaLabel}. Usá las flechas para recorrer los valores.`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") setActive((a) => Math.min(mainPts.length - 1, (a ?? mainPts.length - 2) + 1));
          else if (e.key === "ArrowLeft") setActive((a) => Math.max(0, (a ?? mainPts.length) - 1));
          else if (e.key === "Escape") setActive(null);
          else return;
          e.preventDefault();
        }}
        onBlur={() => setActive(null)}
      >
        <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="block touch-pan-y" aria-hidden>
          {/* grilla */}
          {t.ticks.map((v) => (
            <g key={v}>
              <line x1={m.l} x2={m.l + iw} y1={sy(v)} y2={sy(v)} stroke="var(--c-line)" strokeWidth={1} />
              <text x={m.l - 8} y={sy(v)} dy="0.32em" textAnchor="end" className="num fill-muted text-[10.5px]">
                {nf(yDec).format(v)}
              </text>
            </g>
          ))}
          {xticks.map((x, i) => (
            <text key={i} x={sx(x)} y={height - 6} textAnchor={i === 0 ? "start" : i === xticks.length - 1 ? "end" : "middle"} className="fill-muted text-[10.5px]">
              {xType === "date" ? dayFmt.format(new Date(x)) : `${xPrefix}${Math.round(x)}`}
            </text>
          ))}
          {/* objetivo */}
          {goal && (
            <g>
              <line x1={m.l} x2={m.l + iw} y1={sy(goal.y)} y2={sy(goal.y)} stroke="var(--c-text)" strokeOpacity={0.45} strokeDasharray="4 4" strokeWidth={1} />
              <text x={m.l + 6} y={sy(goal.y) - 6} className="fill-muted text-[10.5px]">
                {goal.label}
              </text>
            </g>
          )}
          {/* series */}
          {series.map((s) => {
            const color = s.tone === "muted" ? "color-mix(in oklab, var(--c-text) 38%, transparent)" : "var(--c-accent)";
            if (s.style === "dots")
              return (
                <g key={s.id} fill={color}>
                  {s.points.map((p, i) => (
                    <circle key={i} cx={sx(xv(p.x))} cy={sy(p.y)} r={2.6} />
                  ))}
                </g>
              );
            return (
              <g key={s.id}>
                {s.area && s.points.length > 1 && (
                  <path d={`${pathOf(s.points)}L${sx(xv(s.points[s.points.length - 1].x))},${m.t + ih}L${sx(xv(s.points[0].x))},${m.t + ih}Z`} fill={color} fillOpacity={0.1} />
                )}
                <path d={pathOf(s.points)} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              </g>
            );
          })}
          {/* último valor */}
          {last && (
            <g>
              <circle cx={sx(xv(last.x))} cy={sy(last.y)} r={4.5} fill="var(--c-accent)" stroke="var(--c-surface)" strokeWidth={2} />
              <text x={sx(xv(last.x)) + 9} y={sy(last.y)} dy="0.32em" className="num fill-fg text-[11.5px] font-semibold">
                {formatValue(last.y, decimals)}
              </text>
            </g>
          )}
          {/* mira */}
          {activePt && (
            <g>
              <line x1={sx(xv(activePt.x))} x2={sx(xv(activePt.x))} y1={m.t} y2={m.t + ih} stroke="var(--c-text)" strokeOpacity={0.35} strokeWidth={1} />
              {series.map((s) => {
                const p = valueAt(s, activePt.x);
                if (!p) return null;
                return <circle key={s.id} cx={sx(xv(p.x))} cy={sy(p.y)} r={4.5} fill={s.tone === "muted" ? "var(--c-muted)" : "var(--c-accent)"} stroke="var(--c-surface)" strokeWidth={2} />;
              })}
            </g>
          )}
          <rect
            x={m.l}
            y={m.t}
            width={iw}
            height={ih}
            fill="transparent"
            onPointerMove={(e) => {
              const r = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
              setActive(nearest(e.clientX - r.left));
            }}
            onPointerLeave={() => setActive(null)}
          />
        </svg>
        {activePt && (
          <Tooltip x={sx(xv(activePt.x))} y={Math.min(...series.map((s) => valueAt(s, activePt.x)).filter(Boolean).map((p) => sy(p!.y)))} width={width}>
            <p className="mb-1 text-[11px] text-muted">{fmtX(activePt.x, true)}</p>
            {series.map((s) => {
              const p = valueAt(s, activePt.x);
              if (!p) return null;
              return (
                <p key={s.id} className="flex items-center gap-2 whitespace-nowrap">
                  <span className={cn("h-0.5 w-3 rounded-full", s.tone === "muted" ? "bg-muted" : "bg-accent")} />
                  <span className="num font-semibold text-fg">{formatValue(p.y, decimals, unit)}</span>
                  <span className="text-muted">{s.label}</span>
                </p>
              );
            })}
          </Tooltip>
        )}
      </div>
      {series.length > 1 && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted" aria-hidden>
          {series.map((s) => (
            <span key={s.id} className="inline-flex items-center gap-1.5">
              {s.style === "dots" ? <span className={cn("size-1.5 rounded-full", s.tone === "muted" ? "bg-muted" : "bg-accent")} /> : <span className={cn("h-0.5 w-3.5 rounded-full", s.tone === "muted" ? "bg-muted" : "bg-accent")} />}
              {s.label}
            </span>
          ))}
          {goal && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 border-t border-dashed border-fg/50" />
              {goal.label}
            </span>
          )}
        </div>
      )}
      {showTable && (
        <DataTable
          caption={ariaLabel}
          head={[xType === "date" ? "Fecha" : "Punto", ...series.map((s) => (unit ? `${s.label} (${unit})` : s.label))]}
          rows={[...new Set(all.map((p) => String(p.x)))]
            .sort((a, b) => xv(a) - xv(b))
            .reverse()
            .map((x) => [fmtX(xType === "date" ? x : Number(x)), ...series.map((s) => s.points.find((p) => String(p.x) === x)?.y ?? "—").map((v) => (typeof v === "number" ? nf(decimals).format(v) : v))])}
        />
      )}
      <span id={id} className="sr-only" />
    </div>
  );
}

// ── Columnas ────────────────────────────────────────────────────────────────
export type BarDatum = { label: string; value: number; detail?: string; longLabel?: string };

export function BarChart({
  data,
  height = 200,
  unit,
  decimals = 0,
  emphasize = "last",
  ariaLabel,
  showTable = true,
  compare,
}: {
  data: BarDatum[];
  height?: number;
  unit?: string;
  decimals?: number;
  /** last = la última columna en acento y el resto en gris (período actual vs anteriores). */
  emphasize?: "last" | "all";
  ariaLabel: string;
  showTable?: boolean;
  /** Línea de referencia (ej. promedio). */
  compare?: { value: number; label: string } | null;
}) {
  const [wrapRef, width] = useWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const m = { l: 40, r: 12, t: 22, b: 26 };
  const iw = Math.max(10, width - m.l - m.r);
  const ih = height - m.t - m.b;
  if (!data.length) return <div className="grid h-40 place-items-center text-sm text-muted">Todavía no hay datos.</div>;
  const max = Math.max(...data.map((d) => d.value), compare?.value ?? 0, 0);
  const t = niceTicks(0, max || 1, 4);
  const band = iw / data.length;
  const bw = Math.min(24, band * 0.62);
  const sy = (v: number) => m.t + ih - (v / t.hi) * ih;
  const maxIdx = data.reduce((bi, d, i) => (d.value > data[bi].value ? i : bi), 0);
  const labelEvery = Math.ceil(data.length / Math.max(2, Math.floor(iw / 46)));
  const barPath = (x: number, y: number, w: number, h: number) => {
    const r = Math.min(4, h, w / 2);
    if (h <= 0) return "";
    return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
  };

  return (
    <div>
      <div
        ref={wrapRef}
        className="relative rounded-btn outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
        tabIndex={0}
        role="group"
        aria-label={`${ariaLabel}. Usá las flechas para recorrer los valores.`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") setActive((a) => Math.min(data.length - 1, (a ?? -1) + 1));
          else if (e.key === "ArrowLeft") setActive((a) => Math.max(0, (a ?? data.length) - 1));
          else if (e.key === "Escape") setActive(null);
          else return;
          e.preventDefault();
        }}
        onBlur={() => setActive(null)}
      >
        <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="block" aria-hidden>
          {t.ticks.map((v) => (
            <g key={v}>
              <line x1={m.l} x2={m.l + iw} y1={sy(v)} y2={sy(v)} stroke="var(--c-line)" strokeWidth={1} />
              <text x={m.l - 8} y={sy(v)} dy="0.32em" textAnchor="end" className="num fill-muted text-[10.5px]">
                {formatValue(v, decimalsFor(t.step))}
              </text>
            </g>
          ))}
          {compare && (
            <g>
              <line x1={m.l} x2={m.l + iw} y1={sy(compare.value)} y2={sy(compare.value)} stroke="var(--c-text)" strokeOpacity={0.45} strokeDasharray="4 4" />
              <text x={m.l + iw} y={sy(compare.value) - 5} textAnchor="end" className="fill-muted text-[10.5px]">
                {compare.label}
              </text>
            </g>
          )}
          {data.map((d, i) => {
            const x = m.l + band * i + (band - bw) / 2;
            const y = sy(d.value);
            const h = m.t + ih - y;
            const emph = emphasize === "all" || i === data.length - 1;
            const isActive = active === i;
            const fill = emph ? "var(--c-accent)" : "color-mix(in oklab, var(--c-text) 30%, var(--c-surface))";
            const showLabel = i === maxIdx || i === data.length - 1 || isActive;
            return (
              <g key={i} onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(null)}>
                <rect x={m.l + band * i} y={m.t} width={band} height={ih} fill="transparent" />
                <path d={barPath(x, y, bw, h)} fill={fill} opacity={active != null && !isActive ? 0.55 : 1} className="transition-opacity" />
                {showLabel && d.value > 0 && (
                  <text x={x + bw / 2} y={y - 6} textAnchor="middle" className="num fill-fg text-[10.5px] font-semibold">
                    {formatValue(d.value, decimals)}
                  </text>
                )}
                {(i % labelEvery === 0 || i === data.length - 1) && (
                  <text x={x + bw / 2} y={height - 6} textAnchor="middle" className="fill-muted text-[10.5px]">
                    {d.label}
                  </text>
                )}
              </g>
            );
          })}
          <line x1={m.l} x2={m.l + iw} y1={m.t + ih + 0.5} y2={m.t + ih + 0.5} stroke="color-mix(in oklab, var(--c-text) 22%, transparent)" />
        </svg>
        {active != null && data[active] && (
          <Tooltip x={m.l + band * active + band / 2} y={sy(data[active].value)} width={width}>
            <p className="num text-sm font-semibold text-fg">{formatValue(data[active].value, decimals, unit)}</p>
            <p className="text-muted">{data[active].longLabel ?? data[active].label}</p>
            {data[active].detail && <p className="text-muted">{data[active].detail}</p>}
          </Tooltip>
        )}
      </div>
      {showTable && <DataTable caption={ariaLabel} head={["Período", unit ? `Valor (${unit})` : "Valor"]} rows={data.map((d) => [d.longLabel ?? d.label, formatValue(d.value, decimals)])} />}
    </div>
  );
}

// ── Calendario de constancia ────────────────────────────────────────────────
export function CalendarHeatmap({ days, weeks = 18, end, unitLabel = "entrenamientos", ariaLabel }: { days: { date: string; value: number; detail?: string }[]; weeks?: number; end: string; unitLabel?: string; ariaLabel: string }) {
  const [hover, setHover] = useState<{ x: number; y: number; d: string; v: number; detail?: string } | null>(null);
  const map = new Map(days.map((d) => [d.date, d]));
  const endMs = toMs(end);
  const endDow = (new Date(endMs).getUTCDay() + 6) % 7; // 0 = lunes
  const startMs = endMs - (weeks * 7 - 1 - (6 - endDow)) * 86_400_000;
  const cell = 13;
  const gap = 3;
  const cols: { date: string; value: number; detail?: string; future: boolean }[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      const ms = startMs + (w * 7 + d) * 86_400_000;
      const date = new Date(ms).toISOString().slice(0, 10);
      const rec = map.get(date);
      col.push({ date, value: rec?.value ?? 0, detail: rec?.detail, future: ms > endMs });
    }
    cols.push(col);
  }
  const max = Math.max(1, ...days.map((d) => d.value));
  const color = (v: number) => (v <= 0 ? "color-mix(in oklab, var(--c-text) 7%, var(--c-surface))" : `color-mix(in oklab, var(--c-accent) ${[38, 58, 80, 100][Math.min(3, Math.floor((v / max) * 3.999))]}%, var(--c-surface))`);
  const W = 22 + weeks * (cell + gap);
  const H = 18 + 7 * (cell + gap);
  const active = days.filter((d) => d.value > 0).length;
  return (
    <figure className="relative">
      <div className="no-scrollbar overflow-x-auto">
        <svg width={W} height={H} role="img" aria-label={`${ariaLabel}: ${active} días con ${unitLabel} en las últimas ${weeks} semanas.`}>
          {["L", "", "M", "", "V", "", "D"].map((l, i) => (
            <text key={i} x={0} y={18 + i * (cell + gap) + cell / 2} dy="0.32em" className="fill-muted text-[9.5px]">
              {l}
            </text>
          ))}
          {cols.map((col, w) => {
            const first = col[0];
            const showMonth = w === 0 || new Date(toMs(first.date)).getUTCMonth() !== new Date(toMs(cols[w - 1][0].date)).getUTCMonth();
            return (
              <g key={w}>
                {showMonth && (
                  <text x={22 + w * (cell + gap)} y={9} className="fill-muted text-[9.5px]">
                    {monthFmt.format(new Date(toMs(first.date)))}
                  </text>
                )}
                {col.map((c, d) =>
                  c.future ? null : (
                    <rect
                      key={c.date}
                      x={22 + w * (cell + gap)}
                      y={18 + d * (cell + gap)}
                      width={cell}
                      height={cell}
                      rx={3}
                      fill={color(c.value)}
                      stroke={hover?.d === c.date ? "var(--c-text)" : "none"}
                      onPointerEnter={() => setHover({ x: 22 + w * (cell + gap) + cell / 2, y: 18 + d * (cell + gap), d: c.date, v: c.value, detail: c.detail })}
                      onPointerLeave={() => setHover(null)}
                    />
                  ),
                )}
              </g>
            );
          })}
        </svg>
      </div>
      {hover && (
        <Tooltip x={hover.x} y={hover.y} width={W}>
          <p className="font-semibold text-fg">{hover.v ? (hover.detail ?? `${hover.v} ${unitLabel}`) : "Sin actividad"}</p>
          <p className="text-muted">{longDayFmt.format(new Date(toMs(hover.d)))}</p>
        </Tooltip>
      )}
      <figcaption className="mt-2 flex items-center gap-2 text-xs text-muted" aria-hidden>
        Menos
        {[0, 1, 2, 3, 4].map((s) => (
          <span key={s} className="size-2.5 rounded-[3px]" style={{ background: s === 0 ? color(0) : `color-mix(in oklab, var(--c-accent) ${[38, 58, 80, 100][s - 1]}%, var(--c-surface))` }} />
        ))}
        Más
      </figcaption>
    </figure>
  );
}

// ── Minigráfico ─────────────────────────────────────────────────────────────
export function Sparkline({ values, width = 120, height = 36, className }: { values: number[]; width?: number; height?: number; className?: string }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const sx = (i: number) => 3 + (i / (values.length - 1)) * (width - 8);
  const sy = (v: number) => 4 + (max === min ? (height - 8) / 2 : (1 - (v - min) / (max - min)) * (height - 8));
  const d = values.map((v, i) => `${i ? "L" : "M"}${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join("");
  return (
    <svg width={width} height={height} className={className} aria-hidden>
      <path d={d} fill="none" stroke="color-mix(in oklab, var(--c-text) 40%, transparent)" strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={sx(values.length - 1)} cy={sy(values[values.length - 1])} r={3.5} fill="var(--c-accent)" stroke="var(--c-surface)" strokeWidth={1.5} />
    </svg>
  );
}

// ── Anillo de progreso (meta) ───────────────────────────────────────────────
export function ProgressRing({ value, size = 120, stroke = 10, children, label }: { value: number; size?: number; stroke?: number; children?: ReactNode; label: string }) {
  const v = Math.max(0, Math.min(1, value));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${Math.round(v * 100)} %`}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="color-mix(in oklab, var(--c-accent) 14%, var(--c-surface))" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--c-accent)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v)} className="transition-[stroke-dashoffset] duration-1000" />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}
