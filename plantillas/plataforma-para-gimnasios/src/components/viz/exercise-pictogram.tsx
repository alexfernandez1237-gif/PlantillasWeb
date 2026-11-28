"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { LIMBS, patternFor, type Load, type Pose, type Prop, type Pt } from "./pictogram-poses";

const rad = (d: number) => (d * Math.PI) / 180;
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const scale = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPt = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const dir = (deg: number): Pt => [Math.sin(rad(deg)), -Math.cos(rad(deg))];

/** Cinemática inversa de dos segmentos: ubica la articulación intermedia. */
function ik(root: Pt, target: Pt, l1: number, l2: number, side: number): { joint: Pt; end: Pt } {
  let dx = target[0] - root[0];
  let dy = target[1] - root[1];
  let d = Math.hypot(dx, dy) || 0.001;
  const max = l1 + l2 - 0.01;
  if (d > max) {
    dx = (dx / d) * max;
    dy = (dy / d) * max;
    d = max;
  }
  const v: Pt = [dx / d, dy / d];
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p: Pt = [v[1], -v[0]];
  const joint = add(add(root, scale(v, a)), scale(p, h * side));
  return { joint, end: add(root, [dx, dy]) };
}

type Skeleton = {
  head: Pt;
  neck: Pt;
  shoulder: Pt;
  hip: Pt;
  knee: Pt;
  foot: Pt;
  elbow: Pt;
  hand: Pt;
  knee2: Pt;
  foot2: Pt;
  elbow2: Pt;
  hand2: Pt;
};

function solve(p: Pose): Skeleton {
  const tdir = dir(p.torso);
  const shoulder = add(p.hip, scale(tdir, LIMBS.torso));
  const neck = add(shoulder, scale(tdir, LIMBS.neck));
  const head = add(shoulder, scale(dir(p.torso + (p.head ?? 0)), LIMBS.neck + LIMBS.headR + 1));
  const kneeSide = p.knee ?? 1;
  const elbowSide = p.elbow ?? -1;
  const leg = ik(p.hip, p.foot, LIMBS.thigh, LIMBS.shin, kneeSide);
  const leg2 = ik(p.hip, p.foot2 ?? p.foot, LIMBS.thigh, LIMBS.shin, kneeSide);
  const handTarget: Pt = p.onShoulder ? add(shoulder, scale(dir(p.torso + 90), 4)) : p.hand;
  const arm = ik(shoulder, handTarget, LIMBS.upper, LIMBS.fore, p.onShoulder ? -1 : elbowSide);
  const arm2 = ik(shoulder, p.onShoulder ? handTarget : (p.hand2 ?? p.hand), LIMBS.upper, LIMBS.fore, p.onShoulder ? -1 : elbowSide);
  const sk = { head, neck, shoulder, hip: p.hip, knee: leg.joint, foot: leg.end, elbow: arm.joint, hand: arm.end, knee2: leg2.joint, foot2: leg2.end, elbow2: arm2.joint, hand2: arm2.end };
  // Redondeo: Math.sin/cos pueden diferir en el último decimal entre el servidor y el navegador.
  for (const key of Object.keys(sk) as (keyof Skeleton)[]) sk[key] = [Math.round(sk[key][0] * 100) / 100, Math.round(sk[key][1] * 100) / 100];
  return sk;
}

function mix(a: Pose, b: Pose, t: number): Pose {
  const pick = <T,>(x: T, y: T) => (t < 0.5 ? x : y);
  return {
    hip: lerpPt(a.hip, b.hip, t),
    torso: lerp(a.torso, b.torso, t),
    foot: lerpPt(a.foot, b.foot, t),
    hand: lerpPt(a.hand, b.hand, t),
    foot2: lerpPt(a.foot2 ?? a.foot, b.foot2 ?? b.foot, t),
    hand2: lerpPt(a.hand2 ?? a.hand, b.hand2 ?? b.hand, t),
    knee: pick(a.knee, b.knee),
    elbow: pick(a.elbow, b.elbow),
    head: lerp(a.head ?? 0, b.head ?? 0, t),
    onShoulder: pick(a.onShoulder, b.onShoulder),
  };
}

/** Qué segmento del cuerpo se resalta según el músculo principal. */
const SEGMENT_FOR: Record<string, "torso" | "thigh" | "shin" | "upper" | "fore"> = {
  chest: "torso", lats: "torso", upper_back: "torso", traps: "torso", abs: "torso", obliques: "torso", lower_back: "torso",
  quads: "thigh", hamstrings: "thigh", glutes: "thigh", adductors: "thigh", calves: "shin",
  biceps: "upper", triceps: "upper", front_delts: "upper", side_delts: "upper", rear_delts: "upper", forearms: "fore",
};

function PropShape({ prop }: { prop: Prop }) {
  const c = "var(--pg-prop)";
  switch (prop) {
    case "bench":
      return <g fill={c}><rect x="18" y="84" width="74" height="6" rx="2" /><rect x="30" y="90" width="4" height="18" /><rect x="76" y="90" width="4" height="18" /></g>;
    case "incline":
      return <g fill={c}><path d="M30 86 L84 38 L89 43 L38 92 Z" /><rect x="30" y="88" width="34" height="6" rx="2" /><rect x="40" y="94" width="4" height="14" /><rect x="70" y="60" width="4" height="48" /></g>;
    case "floor-mat":
      return <rect x="12" y="105" width="96" height="3" rx="1.5" fill={c} />;
    case "pullup-bar":
      return <g fill={c}><rect x="30" y="9" width="64" height="4" rx="2" /><rect x="88" y="9" width="4" height="99" /></g>;
    case "dip-bars":
      return <g fill={c}><rect x="54" y="66" width="30" height="4" rx="2" /><rect x="78" y="66" width="4" height="42" /></g>;
    case "cable-high":
      return <g fill={c}><rect x="100" y="6" width="6" height="102" rx="1" /><circle cx="100" cy="10" r="3" /></g>;
    case "cable-low":
      return <g fill={c}><rect x="104" y="40" width="6" height="68" rx="1" /><circle cx="104" cy="80" r="3" /></g>;
    case "machine-seat":
      return <g fill={c}><rect x="40" y="76" width="30" height="5" rx="2" /><rect x="52" y="81" width="4" height="27" /><rect x="68" y="80" width="12" height="5" rx="2" /></g>;
    case "legpress":
      return <g fill={c}><path d="M12 70 L18 66 L46 94 L40 98 Z" /><rect x="36" y="95" width="26" height="5" rx="2" /><rect x="46" y="100" width="4" height="8" /><path d="M40 104 L104 40 L108 44 L46 108 Z" opacity=".55" /></g>;
    case "box":
      return <rect x="20" y="84" width="34" height="24" rx="3" fill={c} />;
    case "ext-machine":
      return <g fill={c}><rect x="36" y="84" width="30" height="5" rx="2" /><rect x="34" y="56" width="5" height="32" rx="2" /><rect x="46" y="89" width="4" height="19" /></g>;
  }
}

function LoadShape({ load, at }: { load: Load; at: Pt }) {
  const [x, y] = at;
  const ink = "var(--pg-load)";
  switch (load) {
    case "barbell":
      return <g><circle cx={x} cy={y} r={8.5} fill={ink} /><circle cx={x} cy={y} r={2.4} fill="var(--pg-bg)" /></g>;
    case "sled":
      return <rect x={x - 3} y={y - 13} width={6} height={26} rx={2} fill={ink} transform={`rotate(45 ${x} ${y})`} />;
    case "plate":
      return <g><circle cx={x} cy={y} r={7} fill={ink} /><circle cx={x} cy={y} r={2} fill="var(--pg-bg)" /></g>;
    case "dumbbell":
      return <rect x={x - 6} y={y - 3.5} width={12} height={7} rx={2.5} fill={ink} />;
    case "kettlebell":
      return <g><circle cx={x} cy={y + 3} r={6} fill={ink} /><path d={`M${x - 3.5} ${y - 1} a3.5 3.5 0 0 1 7 0`} stroke={ink} strokeWidth={2} fill="none" /></g>;
    case "band":
    case "cable":
    case "none":
      return null;
  }
}

export function ExercisePictogram({ pattern, primary, animate = false, className, title }: { pattern: string; primary?: string; animate?: boolean; className?: string; title?: string }) {
  const spec = patternFor(pattern);
  const [t, setT] = useState(1);
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!animate) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (ref.current) io.observe(ref.current);
    const start = performance.now();
    const loop = (now: number) => {
      if (visible) {
        const phase = ((now - start) / 2600) % 1;
        // Ida y vuelta con pausas suaves en los extremos.
        setT(0.5 - 0.5 * Math.cos(phase * Math.PI * 2));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [animate]);

  const sk = solve(mix(spec.a, spec.b, animate ? t : 1));
  const seg = primary ? SEGMENT_FOR[primary] : undefined;
  const hl = (s: string) => (seg === s ? "var(--c-accent)" : "var(--pg-body)");
  const loadAt = spec.loadAt === "shoulder" ? add(sk.shoulder, [-3, -3]) : spec.loadAt === "hip" ? add(sk.hip, [2, -9]) : spec.loadAt === "foot" ? add(sk.foot, [4, -2]) : sk.hand;
  const cableFrom: Pt | null = spec.load === "cable" ? (spec.props?.includes("cable-low") ? [104, 80] : spec.props?.includes("cable-high") ? [100, 10] : null) : null;

  return (
    <svg
      ref={ref}
      viewBox="0 0 120 120"
      className={cn("[--pg-bg:var(--c-surface)] [--pg-body:color-mix(in_oklab,var(--c-text)_82%,transparent)] [--pg-back:color-mix(in_oklab,var(--c-text)_34%,transparent)] [--pg-prop:color-mix(in_oklab,var(--c-text)_16%,transparent)] [--pg-load:color-mix(in_oklab,var(--c-text)_62%,transparent)]", className)}
      role="img"
      aria-label={title ?? "Ilustración del movimiento"}
    >
      <line x1="6" y1="108.5" x2="114" y2="108.5" stroke="var(--pg-prop)" strokeWidth="1" />
      {spec.props?.map((p) => <PropShape key={p} prop={p} />)}
      {cableFrom && <line x1={cableFrom[0]} y1={cableFrom[1]} x2={sk.hand[0]} y2={sk.hand[1]} stroke="var(--pg-load)" strokeWidth="1.2" />}
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* Extremidades del fondo */}
        <polyline points={`${sk.hip} ${sk.knee2} ${sk.foot2}`} stroke="var(--pg-back)" strokeWidth="6" />
        <polyline points={`${sk.shoulder} ${sk.elbow2} ${sk.hand2}`} stroke="var(--pg-back)" strokeWidth="5" />
        {/* Torso y cabeza */}
        <line x1={sk.hip[0]} y1={sk.hip[1]} x2={sk.shoulder[0]} y2={sk.shoulder[1]} stroke={hl("torso")} strokeWidth="9" />
        <line x1={sk.shoulder[0]} y1={sk.shoulder[1]} x2={sk.neck[0]} y2={sk.neck[1]} stroke="var(--pg-body)" strokeWidth="5" />
        {/* Pierna del frente */}
        <line x1={sk.hip[0]} y1={sk.hip[1]} x2={sk.knee[0]} y2={sk.knee[1]} stroke={hl("thigh")} strokeWidth="7" />
        <line x1={sk.knee[0]} y1={sk.knee[1]} x2={sk.foot[0]} y2={sk.foot[1]} stroke={hl("shin")} strokeWidth="6" />
        <line x1={sk.foot[0]} y1={sk.foot[1]} x2={sk.foot[0] + 5} y2={sk.foot[1] + 0.5} stroke="var(--pg-body)" strokeWidth="5" />
        {/* Brazo del frente */}
        <line x1={sk.shoulder[0]} y1={sk.shoulder[1]} x2={sk.elbow[0]} y2={sk.elbow[1]} stroke={hl("upper")} strokeWidth="6" />
        <line x1={sk.elbow[0]} y1={sk.elbow[1]} x2={sk.hand[0]} y2={sk.hand[1]} stroke={hl("fore")} strokeWidth="5" />
      </g>
      <circle cx={sk.head[0]} cy={sk.head[1]} r={LIMBS.headR} fill="var(--pg-body)" />
      <LoadShape load={spec.load} at={loadAt} />
    </svg>
  );
}
