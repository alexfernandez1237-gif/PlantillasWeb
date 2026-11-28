"use client";

import { useId, useState } from "react";
import { MUSCLES, type MuscleId } from "@/data/muscles";
import { cn } from "@/lib/cn";
import { BACK, FRONT, SILHOUETTE, type BodyShape } from "./body-paths";

const MIRROR = "matrix(-1 0 0 1 200 0)";
/** Pasos de la escala secuencial (un solo tono: el acento del gimnasio). */
const HEAT_STEPS = [0.22, 0.4, 0.58, 0.78, 1];

export type MuscleMapProps = {
  /** Intensidad por músculo, 0–1. */
  values: Partial<Record<MuscleId, number>>;
  /** "exercise": principal (1) y secundarios (0,5). "heat": escala de 5 pasos. */
  mode?: "exercise" | "heat";
  view?: "both" | "front" | "back";
  className?: string;
  /** Texto de la leyenda de la escala (modo heat). */
  heatLabel?: string;
  /** Detalle por músculo para el tooltip (ej. "12 series"). */
  details?: Partial<Record<MuscleId, string>>;
  /** Músculo seleccionado (resaltado con contorno). */
  selected?: MuscleId | null;
  onSelect?: (id: MuscleId) => void;
  showLegend?: boolean;
  label?: string;
};

function fillFor(v: number | undefined, mode: "exercise" | "heat") {
  if (!v || v <= 0) return "var(--mm-idle)";
  if (mode === "exercise") return v >= 0.75 ? "var(--c-accent)" : "color-mix(in oklab, var(--c-accent) 48%, var(--c-surface))";
  const step = HEAT_STEPS.findIndex((s) => v <= s + 1e-9);
  const pct = [26, 42, 58, 78, 100][step === -1 ? 4 : step];
  return `color-mix(in oklab, var(--c-accent) ${pct}%, var(--c-surface))`;
}

function Figure({ shapes, side, props, hover, setHover }: { shapes: BodyShape[]; side: "front" | "back"; props: MuscleMapProps; hover: MuscleId | null; setHover: (m: MuscleId | null) => void }) {
  const mode = props.mode ?? "exercise";
  const interactive = !!props.onSelect || !!props.details || mode === "heat";
  return (
    <svg viewBox="0 0 200 460" className="h-full w-auto overflow-visible" role="img" aria-label={`${props.label ?? "Mapa muscular"} — ${side === "front" ? "vista de frente" : "vista de espalda"}`}>
      <g fill="var(--mm-body)" stroke="var(--mm-body)" strokeWidth={1.2} strokeLinejoin="round">
        {SILHOUETTE.map((d, i) => (
          <g key={i}>
            <path d={d} />
            <path d={d} transform={MIRROR} />
          </g>
        ))}
      </g>
      {shapes.map((shape, i) => {
        const v = props.values[shape.id];
        const fill = fillFor(v, mode);
        const active = hover === shape.id || props.selected === shape.id;
        const common = {
          fill,
          stroke: active ? "var(--c-text)" : "transparent",
          strokeWidth: active ? 1.4 : 0,
          className: cn("transition-[fill] duration-300", interactive && "cursor-pointer"),
          onPointerEnter: interactive ? () => setHover(shape.id) : undefined,
          onPointerLeave: interactive ? () => setHover(null) : undefined,
          onClick: props.onSelect ? () => props.onSelect!(shape.id) : undefined,
        } as const;
        return (
          <g key={`${shape.id}-${i}`}>
            <path d={shape.d} {...common} />
            {!shape.center && <path d={shape.d} transform={MIRROR} {...common} />}
          </g>
        );
      })}
    </svg>
  );
}

export function MuscleMap(props: MuscleMapProps) {
  const [hover, setHover] = useState<MuscleId | null>(null);
  const mode = props.mode ?? "exercise";
  const view = props.view ?? "both";
  const titleId = useId();
  const listed = (Object.keys(props.values) as MuscleId[]).filter((k) => (props.values[k] ?? 0) > 0).sort((a, b) => (props.values[b] ?? 0) - (props.values[a] ?? 0));
  const shown = hover ?? props.selected ?? null;

  return (
    <figure className={cn("relative flex flex-col items-center", props.className)} aria-labelledby={titleId}>
      <div className="relative flex h-full min-h-0 w-full flex-1 items-stretch justify-center gap-[6%] [--mm-body:color-mix(in_oklab,var(--c-text)_6%,var(--c-surface))] [--mm-idle:color-mix(in_oklab,var(--c-text)_14%,var(--c-surface))]">
        {(view === "both" || view === "front") && (
          <div className="flex h-full min-h-0 flex-col items-center">
            <div className="min-h-0 flex-1">
              <Figure shapes={FRONT} side="front" props={props} hover={hover} setHover={setHover} />
            </div>
            {view === "both" && <span className="eyebrow mt-1 text-[10px] text-muted">Frente</span>}
          </div>
        )}
        {(view === "both" || view === "back") && (
          <div className="flex h-full min-h-0 flex-col items-center">
            <div className="min-h-0 flex-1">
              <Figure shapes={BACK} side="back" props={props} hover={hover} setHover={setHover} />
            </div>
            {view === "both" && <span className="eyebrow mt-1 text-[10px] text-muted">Espalda</span>}
          </div>
        )}
        {shown && (
          <div className="pointer-events-none absolute left-1/2 top-1 -translate-x-1/2 rounded-btn border border-line bg-bg/95 px-3 py-1.5 text-center shadow-lg backdrop-blur" role="status">
            {props.details?.[shown] && <p className="num text-sm font-semibold">{props.details[shown]}</p>}
            <p className="text-xs text-muted">{MUSCLES[shown].label}</p>
          </div>
        )}
      </div>
      <figcaption id={titleId} className="sr-only">
        {props.label ?? "Mapa muscular"}: {listed.length ? listed.map((m) => `${MUSCLES[m].label}${props.details?.[m] ? ` (${props.details[m]})` : ""}`).join(", ") : "sin datos"}.
      </figcaption>
      {props.showLegend !== false && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-muted" aria-hidden>
          {mode === "exercise" ? (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-accent" /> Principal
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-[color-mix(in_oklab,var(--c-accent)_48%,var(--c-surface))]" /> Secundario
              </span>
            </>
          ) : (
            <span className="inline-flex items-center gap-2">
              <span>{props.heatLabel ?? "Menos"}</span>
              <span className="flex gap-0.5">
                {[26, 42, 58, 78, 100].map((p) => (
                  <span key={p} className="h-2.5 w-4 first:rounded-l-sm last:rounded-r-sm" style={{ background: `color-mix(in oklab, var(--c-accent) ${p}%, var(--c-surface))` }} />
                ))}
              </span>
              <span>Más</span>
            </span>
          )}
        </div>
      )}
    </figure>
  );
}
