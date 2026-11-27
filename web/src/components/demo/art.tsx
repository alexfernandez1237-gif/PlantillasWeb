/**
 * Art library — original, license-free SVG compositions used as imagery in the
 * template demos (instead of stock photography). Every piece is parameterized by
 * palette so each template gets its own art direction.
 *
 * These are placeholders by design: buyers replace them with their own photos.
 */
import type { CSSProperties } from "react";

type Common = { className?: string; style?: CSSProperties; title?: string };

/** Deterministic id from props so gradients don't collide across instances. */
function uid(prefix: string, ...parts: (string | number)[]): string {
  let h = 2166136261;
  const s = parts.join("|");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `${prefix}-${(h >>> 0).toString(36)}`;
}

/** Small seeded PRNG (mulberry32) for repeatable variation. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Svg({
  viewBox,
  className,
  style,
  title,
  children,
}: Common & { viewBox: string; children: React.ReactNode }) {
  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid slice"
      className={className}
      style={{ display: "block", width: "100%", height: "100%", ...style }}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {children}
    </svg>
  );
}

/* ───────────────────────── Orbs (abstract light) ───────────────────────── */
export function ArtOrbs({
  bg,
  colors,
  seed = 1,
  ...rest
}: Common & { bg: string; colors: [string, string, string]; seed?: number }) {
  const r = rng(seed);
  const id = uid("orbs", bg, colors.join(), seed);
  const orbs = colors.map((c, i) => ({
    c,
    cx: 150 + r() * 500,
    cy: 120 + r() * 360,
    rr: 160 + r() * 160 - i * 20,
  }));
  return (
    <Svg viewBox="0 0 800 600" {...rest}>
      <defs>
        <filter id={`${id}-b`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="55" />
        </filter>
        {orbs.map((o, i) => (
          <radialGradient key={i} id={`${id}-g${i}`}>
            <stop offset="0" stopColor={o.c} stopOpacity="1" />
            <stop offset="1" stopColor={o.c} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      <rect width="800" height="600" fill={bg} />
      <g filter={`url(#${id}-b)`}>
        {orbs.map((o, i) => (
          <circle key={i} cx={o.cx} cy={o.cy} r={o.rr} fill={`url(#${id}-g${i})`} />
        ))}
      </g>
      <circle cx={orbs[0]!.cx} cy={orbs[0]!.cy} r="70" fill="none" stroke={colors[2]} strokeOpacity="0.35" />
    </Svg>
  );
}

/* ───────────────────────── Landscape (photo stand-in) ───────────────────────── */
export function ArtLandscape({
  sky,
  sun,
  layers,
  seed = 3,
  water = false,
  ...rest
}: Common & {
  sky: [string, string];
  sun: string;
  layers: string[];
  seed?: number;
  water?: boolean;
}) {
  const r = rng(seed);
  const id = uid("land", sky.join(), sun, layers.join(), seed, String(water));
  const sunX = 200 + r() * 400;
  const sunY = 170 + r() * 120;
  const ridge = (base: number, amp: number, steps: number) => {
    let d = `M0 600 L0 ${base}`;
    for (let i = 0; i <= steps; i++) {
      const x = (800 / steps) * i;
      const y = base - r() * amp;
      d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    return d + " L800 600 Z";
  };
  return (
    <Svg viewBox="0 0 800 600" {...rest}>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor={sun} stopOpacity="0.9" />
          <stop offset="0.35" stopColor={sun} stopOpacity="0.35" />
          <stop offset="1" stopColor={sun} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="600" fill={`url(#${id}-sky)`} />
      <circle cx={sunX} cy={sunY} r="220" fill={`url(#${id}-sun)`} />
      <circle cx={sunX} cy={sunY} r="38" fill={sun} />
      {layers.map((c, i) => {
        const base = 330 + i * (water ? 45 : 70);
        return <path key={i} d={ridge(base, 120 - i * 18, 7 + i * 3)} fill={c} />;
      })}
      {water && (
        <g>
          <rect y="470" width="800" height="130" fill={layers[layers.length - 1]} />
          {Array.from({ length: 9 }).map((_, i) => (
            <rect
              key={i}
              x={sunX - 60 + r() * 120 - 60}
              y={485 + i * 12}
              width={60 + r() * 120}
              height="2"
              fill={sun}
              opacity={0.5 - i * 0.05}
            />
          ))}
        </g>
      )}
    </Svg>
  );
}

/* ───────────────────────── Plate (restaurant) ───────────────────────── */
export function ArtPlate({
  table,
  plate,
  food,
  seed = 7,
  showCutlery = true,
  ...rest
}: Common & { table: string; plate: string; food: [string, string, string]; seed?: number; showCutlery?: boolean }) {
  const r = rng(seed);
  const id = uid("plate", table, plate, food.join(), seed);
  const blob = (cx: number, cy: number, rad: number, points = 9) => {
    const pts = Array.from({ length: points }).map((_, i) => {
      const a = (Math.PI * 2 * i) / points;
      const rr = rad * (0.75 + r() * 0.45);
      return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr] as const;
    });
    let d = `M${pts[0]![0]} ${pts[0]![1]}`;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i]!;
      const n = pts[(i + 1) % pts.length]!;
      const mx = (p[0] + n[0]) / 2;
      const my = (p[1] + n[1]) / 2;
      d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
    }
    return d + " Z";
  };
  return (
    <Svg viewBox="0 0 800 600" {...rest}>
      <defs>
        <radialGradient id={`${id}-p`} cx="0.45" cy="0.4">
          <stop offset="0.7" stopColor={plate} />
          <stop offset="1" stopColor={plate} stopOpacity="0.85" />
        </radialGradient>
        <filter id={`${id}-s`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="10" dy="18" stdDeviation="16" floodColor="#000" floodOpacity="0.22" />
        </filter>
      </defs>
      <rect width="800" height="600" fill={table} />
      {Array.from({ length: 14 }).map((_, i) => (
        <line key={i} x1="0" y1={i * 46 + r() * 8} x2="800" y2={i * 46 + r() * 8} stroke="#000" strokeOpacity="0.035" strokeWidth="1.5" />
      ))}
      <g filter={`url(#${id}-s)`}>
        <circle cx="400" cy="300" r="215" fill={`url(#${id}-p)`} />
      </g>
      <circle cx="400" cy="300" r="168" fill="none" stroke="#000" strokeOpacity="0.06" strokeWidth="2" />
      <path d={blob(390, 305, 110)} fill={food[0]} />
      <path d={blob(430, 280, 62)} fill={food[1]} opacity="0.95" />
      <path d={blob(350, 330, 40)} fill={food[2]} />
      {Array.from({ length: 26 }).map((_, i) => (
        <circle key={i} cx={320 + r() * 170} cy={230 + r() * 150} r={2 + r() * 4} fill={i % 3 === 0 ? food[2] : food[1]} opacity="0.9" />
      ))}
      {showCutlery && (
        <g opacity="0.85">
          <rect x="680" y="110" width="12" height="380" rx="6" fill={plate} />
          <rect x="676" y="110" width="20" height="110" rx="10" fill={plate} />
          <rect x="110" y="120" width="10" height="370" rx="5" fill={plate} />
          {[0, 1, 2].map((k) => (
            <rect key={k} x={103 + k * 8} y="120" width="4" height="70" rx="2" fill={plate} />
          ))}
        </g>
      )}
    </Svg>
  );
}

/* ───────────────────────── Architecture (arches / columns) ───────────────────────── */
export function ArtArch({
  bg,
  wall,
  shade,
  accent,
  count = 4,
  ...rest
}: Common & { bg: string; wall: string; shade: string; accent: string; count?: number }) {
  const id = uid("arch", bg, wall, shade, accent, count);
  const w = 800 / count;
  return (
    <Svg viewBox="0 0 800 600" {...rest}>
      <defs>
        <linearGradient id={`${id}-l`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={accent} stopOpacity="0.55" />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill={wall} />
      {Array.from({ length: count }).map((_, i) => {
        const x = i * w + w * 0.18;
        const aw = w * 0.64;
        const top = 150;
        return (
          <g key={i}>
            <path
              d={`M${x} 600 L${x} ${top + aw / 2} A${aw / 2} ${aw / 2} 0 0 1 ${x + aw} ${top + aw / 2} L${x + aw} 600 Z`}
              fill={bg}
            />
            <path
              d={`M${x + aw * 0.55} 600 L${x + aw * 0.55} ${top + aw / 2 + 30} L${x + aw} ${top + aw / 2 + 80} L${x + aw} 600 Z`}
              fill={shade}
              opacity="0.35"
            />
          </g>
        );
      })}
      <polygon points="0,600 800,600 800,520 0,560" fill={shade} opacity="0.5" />
      <rect width="800" height="600" fill={`url(#${id}-l)`} />
    </Svg>
  );
}

/* ───────────────────────── House (real estate) ───────────────────────── */
export function ArtHouse({
  sky,
  wall,
  dark,
  glass,
  ground,
  variant = 0,
  ...rest
}: Common & { sky: [string, string]; wall: string; dark: string; glass: string; ground: string; variant?: number }) {
  const id = uid("house", sky.join(), wall, dark, glass, ground, variant);
  const v = variant % 4;
  return (
    <Svg viewBox="0 0 800 600" {...rest}>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
        <linearGradient id={`${id}-gl`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.45" stopColor={glass} stopOpacity="0.95" />
          <stop offset="1" stopColor={dark} stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill={`url(#${id}-sky)`} />
      {/* trees */}
      <circle cx={v % 2 ? 660 : 120} cy="360" r="90" fill={ground} opacity="0.75" />
      <circle cx={v % 2 ? 720 : 70} cy="390" r="60" fill={ground} opacity="0.9" />
      {v === 0 && (
        <g>
          <rect x="170" y="250" width="470" height="230" fill={wall} />
          <rect x="300" y="170" width="300" height="90" fill={dark} />
          <rect x="200" y="300" width="200" height="150" fill={`url(#${id}-gl)`} />
          <rect x="430" y="300" width="180" height="150" fill={`url(#${id}-gl)`} />
          <rect x="320" y="190" width="260" height="50" fill={`url(#${id}-gl)`} />
        </g>
      )}
      {v === 1 && (
        <g>
          <polygon points="180,280 400,140 620,280" fill={dark} />
          <rect x="200" y="270" width="400" height="210" fill={wall} />
          <rect x="230" y="310" width="140" height="170" fill={`url(#${id}-gl)`} />
          <rect x="400" y="310" width="170" height="100" fill={`url(#${id}-gl)`} />
          <rect x="365" y="190" width="70" height="60" fill={`url(#${id}-gl)`} />
        </g>
      )}
      {v === 2 && (
        <g>
          <rect x="150" y="300" width="300" height="180" fill={wall} />
          <rect x="380" y="200" width="290" height="280" fill={dark} />
          <rect x="410" y="230" width="230" height="100" fill={`url(#${id}-gl)`} />
          <rect x="410" y="350" width="230" height="110" fill={`url(#${id}-gl)`} />
          <rect x="180" y="340" width="170" height="110" fill={`url(#${id}-gl)`} />
        </g>
      )}
      {v === 3 && (
        <g>
          <rect x="230" y="120" width="340" height="360" fill={wall} />
          {Array.from({ length: 4 }).map((_, row) =>
            Array.from({ length: 3 }).map((__, col) => (
              <rect key={`${row}-${col}`} x={255 + col * 105} y={140 + row * 82} width="85" height="62" fill={`url(#${id}-gl)`} />
            )),
          )}
          <rect x="230" y="110" width="340" height="14" fill={dark} />
        </g>
      )}
      <rect y="478" width="800" height="122" fill={ground} />
      <rect y="478" width="800" height="6" fill={dark} opacity="0.25" />
    </Svg>
  );
}

/* ───────────────────────── Garment (streetwear) ───────────────────────── */
export function ArtGarment({
  garment: kind,
  color,
  bg,
  print,
  printColor = "#fff",
  ...rest
}: Common & { garment: "tee" | "hoodie" | "cap" | "pants"; color: string; bg: string; print?: string; printColor?: string }) {
  const id = uid("garment", kind, color, bg, print ?? "", printColor);
  const shapes: Record<"tee" | "hoodie" | "cap" | "pants", string> = {
    tee: "M270 150 L340 120 Q400 150 460 120 L530 150 L610 230 L560 285 L520 255 L520 500 L280 500 L280 255 L240 285 L190 230 Z",
    hoodie:
      "M265 165 L335 125 Q345 95 400 92 Q455 95 465 125 L535 165 L600 300 L610 470 L555 470 L545 300 L530 300 L530 505 L270 505 L270 300 L255 300 L245 470 L190 470 L200 300 Z",
    cap: "M220 360 Q230 230 400 220 Q570 230 580 360 Z M200 360 L640 360 Q660 395 600 400 L200 380 Z",
    pants: "M300 120 L500 120 L520 500 L430 500 L400 230 L370 500 L280 500 Z",
  };
  return (
    <Svg viewBox="0 0 800 600" {...rest}>
      <defs>
        <filter id={`${id}-s`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="20" stdDeviation="18" floodColor="#000" floodOpacity="0.28" />
        </filter>
        <linearGradient id={`${id}-f`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill={bg} />
      <g filter={`url(#${id}-s)`}>
        <path d={shapes[kind]} fill={color} />
        <path d={shapes[kind]} fill={`url(#${id}-f)`} />
      </g>
      {kind === "hoodie" && <path d="M355 128 Q400 190 445 128" fill="none" stroke="#000" strokeOpacity="0.25" strokeWidth="5" />}
      {kind === "tee" && <path d="M345 124 Q400 168 455 124" fill="none" stroke="#000" strokeOpacity="0.2" strokeWidth="4" />}
      {print && (kind === "tee" || kind === "hoodie") && (
        <text
          x="400"
          y="300"
          textAnchor="middle"
          fill={printColor}
          style={{ font: "700 44px var(--d-display, sans-serif)", letterSpacing: "0.04em" }}
        >
          {print}
        </text>
      )}
      {print && kind === "cap" && (
        <text x="400" y="320" textAnchor="middle" fill={printColor} style={{ font: "700 34px var(--d-display, sans-serif)" }}>
          {print}
        </text>
      )}
    </Svg>
  );
}

/* ───────────────────────── Bottle (beauty) ───────────────────────── */
export function ArtBottle({
  shape: kind,
  glass,
  label,
  cap,
  bg,
  text,
  ...rest
}: Common & {
  shape: "dropper" | "jar" | "tube" | "pump";
  glass: string;
  label: string;
  cap: string;
  bg: string;
  text?: string;
}) {
  const id = uid("bottle", kind, glass, label, cap, bg, text ?? "");
  const hl = `url(#${id}-hl)`;
  return (
    <Svg viewBox="0 0 800 600" {...rest}>
      <defs>
        <linearGradient id={`${id}-hl`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.18" />
          <stop offset="0.25" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.22" />
        </linearGradient>
        <radialGradient id={`${id}-sh`}>
          <stop offset="0" stopColor="#000" stopOpacity="0.28" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="600" fill={bg} />
      <ellipse cx="400" cy="520" rx="190" ry="26" fill={`url(#${id}-sh)`} />
      {kind === "dropper" && (
        <g>
          <rect x="330" y="230" width="140" height="290" rx="22" fill={glass} />
          <rect x="330" y="230" width="140" height="290" rx="22" fill={hl} />
          <rect x="355" y="175" width="90" height="62" rx="8" fill={cap} />
          <rect x="378" y="95" width="44" height="88" rx="22" fill={cap} />
          <rect x="345" y="320" width="110" height="120" rx="4" fill={label} />
        </g>
      )}
      {kind === "jar" && (
        <g>
          <rect x="270" y="330" width="260" height="190" rx="28" fill={glass} />
          <rect x="270" y="330" width="260" height="190" rx="28" fill={hl} />
          <rect x="260" y="280" width="280" height="64" rx="14" fill={cap} />
          <rect x="300" y="380" width="200" height="90" rx="4" fill={label} />
        </g>
      )}
      {kind === "tube" && (
        <g>
          <path d="M335 120 L465 120 L480 470 L320 470 Z" fill={glass} />
          <path d="M335 120 L465 120 L480 470 L320 470 Z" fill={hl} />
          <rect x="315" y="465" width="170" height="56" rx="10" fill={cap} />
          <rect x="345" y="220" width="110" height="160" rx="4" fill={label} />
        </g>
      )}
      {kind === "pump" && (
        <g>
          <rect x="320" y="240" width="160" height="280" rx="30" fill={glass} />
          <rect x="320" y="240" width="160" height="280" rx="30" fill={hl} />
          <rect x="370" y="190" width="60" height="56" rx="6" fill={cap} />
          <rect x="390" y="130" width="20" height="64" fill={cap} />
          <rect x="390" y="125" width="90" height="20" rx="8" fill={cap} />
          <rect x="342" y="330" width="116" height="120" rx="4" fill={label} />
        </g>
      )}
      {text && (
        <text
          x="400"
          y={kind === "jar" ? 432 : kind === "tube" ? 306 : 392}
          textAnchor="middle"
          fill={cap}
          style={{ font: "italic 500 26px var(--d-display, serif)" }}
        >
          {text}
        </text>
      )}
    </Svg>
  );
}

/* ───────────────────────── Portrait (people placeholder) ───────────────────────── */
export function ArtPortrait({
  bg,
  skin,
  hair,
  cloth,
  accent,
  seed = 1,
  ...rest
}: Common & { bg: string; skin: string; hair: string; cloth: string; accent?: string; seed?: number }) {
  const r = rng(seed);
  const style = Math.floor(r() * 4);
  const id = uid("portrait", bg, skin, hair, cloth, accent ?? "", seed);
  return (
    <Svg viewBox="0 0 600 750" {...rest}>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={bg} />
          <stop offset="1" stopColor={accent ?? bg} stopOpacity={accent ? 0.9 : 1} />
        </linearGradient>
        <radialGradient id={`${id}-l`} cx="0.35" cy="0.3">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="600" height="750" fill={`url(#${id}-bg)`} />
      <path d="M90 750 Q100 560 300 540 Q500 560 510 750 Z" fill={cloth} />
      <rect x="262" y="440" width="76" height="120" rx="30" fill={skin} />
      <ellipse cx="300" cy="350" rx="118" ry="140" fill={skin} />
      {style === 0 && <path d="M182 330 Q180 200 300 196 Q420 200 418 330 Q400 260 300 262 Q200 262 182 330 Z" fill={hair} />}
      {style === 1 && <path d="M176 380 Q160 190 300 186 Q440 190 424 380 L430 520 Q400 420 404 300 Q300 250 196 300 Q200 420 170 520 Z" fill={hair} />}
      {style === 2 && <path d="M186 300 Q200 210 300 206 Q400 210 414 300 Q380 248 300 246 Q220 248 186 300 Z" fill={hair} />}
      {style === 3 && (
        <g>
          <path d="M182 320 Q186 206 300 200 Q414 206 418 320 Q360 236 300 236 Q240 236 182 320 Z" fill={hair} />
          <path d="M210 420 Q300 520 390 420 Q380 480 300 492 Q220 480 210 420 Z" fill={hair} opacity="0.9" />
        </g>
      )}
      <rect width="600" height="750" fill={`url(#${id}-l)`} />
    </Svg>
  );
}

/* ───────────────────────── UI mock (apps, courses, case studies) ───────────────────────── */
export function ArtUI({
  bg,
  panel,
  fg,
  accent,
  variant = 0,
  ...rest
}: Common & { bg: string; panel: string; fg: string; accent: string; variant?: number }) {
  const r = rng(variant + 11);
  const id = uid("ui", bg, panel, fg, accent, variant);
  const v = variant % 3;
  return (
    <Svg viewBox="0 0 800 600" {...rest}>
      <defs>
        <filter id={`${id}-s`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="24" stdDeviation="22" floodColor="#000" floodOpacity="0.18" />
        </filter>
        <linearGradient id={`${id}-a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={accent} stopOpacity="0.5" />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill={bg} />
      <g filter={`url(#${id}-s)`}>
        <rect x="110" y="90" width="580" height="420" rx="18" fill={panel} />
      </g>
      <rect x="110" y="90" width="580" height="44" rx="18" fill={fg} opacity="0.04" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={138 + i * 18} cy="112" r="5" fill={fg} opacity="0.18" />
      ))}
      {v === 0 && (
        <g>
          <rect x="140" y="160" width="140" height="10" rx="5" fill={fg} opacity="0.7" />
          <rect x="140" y="182" width="90" height="8" rx="4" fill={fg} opacity="0.25" />
          <path
            d={`M140 420 ${Array.from({ length: 9 })
              .map((_, i) => `L${140 + i * 62} ${400 - i * 18 - r() * 60}`)
              .join(" ")} L636 470 L140 470 Z`}
            fill={`url(#${id}-a)`}
          />
          <path
            d={`M140 420 ${Array.from({ length: 9 })
              .map((_, i) => `L${140 + i * 62} ${400 - i * 18 - r() * 60}`)
              .join(" ")}`}
            fill="none"
            stroke={accent}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect x="520" y="156" width="140" height="40" rx="20" fill={accent} />
        </g>
      )}
      {v === 1 && (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={140 + i * 180} y="160" width="160" height="200" rx="12" fill={fg} opacity="0.05" />
              <rect x={156 + i * 180} y="176" width="128" height="90" rx="8" fill={i === 1 ? accent : fg} opacity={i === 1 ? 0.9 : 0.12} />
              <rect x={156 + i * 180} y="284" width="100" height="9" rx="4" fill={fg} opacity="0.6" />
              <rect x={156 + i * 180} y="304" width="70" height="7" rx="3" fill={fg} opacity="0.25" />
            </g>
          ))}
          {Array.from({ length: 3 }).map((_, i) => (
            <rect key={i} x="140" y={392 + i * 30} width={480 - i * 90} height="10" rx="5" fill={fg} opacity={0.18 - i * 0.04} />
          ))}
        </g>
      )}
      {v === 2 && (
        <g>
          <rect x="140" y="160" width="170" height="320" rx="10" fill={fg} opacity="0.05" />
          {Array.from({ length: 6 }).map((_, i) => (
            <rect key={i} x="160" y={184 + i * 44} width={i === 1 ? 130 : 100 + r() * 30} height="12" rx="6" fill={i === 1 ? accent : fg} opacity={i === 1 ? 1 : 0.22} />
          ))}
          {Array.from({ length: 4 }).map((_, i) => (
            <g key={i}>
              <rect x="336" y={160 + i * 80} width="324" height="64" rx="10" fill={fg} opacity="0.05" />
              <circle cx="368" cy={192 + i * 80} r="16" fill={i % 2 ? accent : fg} opacity={i % 2 ? 0.9 : 0.25} />
              <rect x="396" y={182 + i * 80} width={150 + r() * 80} height="10" rx="5" fill={fg} opacity="0.55" />
              <rect x="396" y={200 + i * 80} width={90 + r() * 60} height="8" rx="4" fill={fg} opacity="0.22" />
            </g>
          ))}
        </g>
      )}
    </Svg>
  );
}

/* ───────────────────────── Stripes / pattern ───────────────────────── */
export function ArtStripes({
  colors,
  angle = -30,
  width = 46,
  ...rest
}: Common & { colors: string[]; angle?: number; width?: number }) {
  const id = uid("stripes", colors.join(), angle, width);
  return (
    <Svg viewBox="0 0 800 600" {...rest}>
      <defs>
        <pattern id={id} width={width * colors.length} height="800" patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle})`}>
          {colors.map((c, i) => (
            <rect key={i} x={i * width} width={width} height="800" fill={c} />
          ))}
        </pattern>
      </defs>
      <rect width="800" height="600" fill={`url(#${id})`} />
    </Svg>
  );
}

/* ───────────────────────── Motion (sport poster) ───────────────────────── */
export function ArtMotion({ bg, fg, accent, ...rest }: Common & { bg: string; fg: string; accent: string }) {
  const id = uid("motion", bg, fg, accent);
  return (
    <Svg viewBox="0 0 800 600" {...rest}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={accent} stopOpacity="0" />
          <stop offset="1" stopColor={accent} />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill={bg} />
      {Array.from({ length: 7 }).map((_, i) => (
        <ellipse key={i} cx="560" cy="640" rx={160 + i * 70} ry={120 + i * 52} fill="none" stroke={fg} strokeOpacity={0.12 + (i === 3 ? 0.4 : 0)} strokeWidth={i === 3 ? 3 : 1.5} />
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} x={-40 + i * 30} y={130 + i * 46} width={380 - i * 30} height="16" rx="8" fill={`url(#${id})`} opacity={0.9 - i * 0.12} />
      ))}
      <circle cx="560" cy="260" r="92" fill={accent} />
      <circle cx="560" cy="260" r="92" fill="none" stroke={fg} strokeWidth="2" strokeDasharray="4 10" transform="rotate(20 560 260)" />
    </Svg>
  );
}

/* ───────────────────────── Type crop (case covers) ───────────────────────── */
export function ArtType({
  text,
  bg,
  fg,
  accent,
  ...rest
}: Common & { text: string; bg: string; fg: string; accent?: string }) {
  return (
    <Svg viewBox="0 0 800 600" {...rest}>
      <rect width="800" height="600" fill={bg} />
      {accent && <circle cx="640" cy="140" r="90" fill={accent} />}
      <text
        x="-20"
        y="560"
        fill={fg}
        style={{ font: "700 420px var(--d-display, sans-serif)", letterSpacing: "-0.06em" }}
      >
        {text}
      </text>
    </Svg>
  );
}

/* ───────────────────────── Phone (app launch) ───────────────────────── */
export function ArtPhone({
  bg,
  frame,
  screen,
  fg,
  accent,
  glow,
  ...rest
}: Common & { bg: string; frame: string; screen: string; fg: string; accent: string; glow: string }) {
  const id = uid("phone", bg, frame, screen, fg, accent, glow);
  return (
    <Svg viewBox="0 0 800 800" {...rest}>
      <defs>
        <radialGradient id={`${id}-g`}>
          <stop offset="0" stopColor={glow} stopOpacity="0.75" />
          <stop offset="1" stopColor={glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={screen} />
          <stop offset="1" stopColor={bg} />
        </linearGradient>
      </defs>
      <rect width="800" height="800" fill={bg} />
      <circle cx="400" cy="420" r="380" fill={`url(#${id}-g)`} />
      <rect x="250" y="80" width="300" height="620" rx="54" fill={frame} />
      <rect x="264" y="94" width="272" height="592" rx="42" fill={`url(#${id}-s)`} />
      <rect x="352" y="110" width="96" height="26" rx="13" fill={frame} />
      <text x="292" y="196" fill={fg} style={{ font: "600 15px var(--d-body, sans-serif)", opacity: 0.6 }}>
        Thursday
      </text>
      <text x="292" y="236" fill={fg} style={{ font: "600 34px var(--d-display, sans-serif)" }}>
        3 things
      </text>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x="290" y={272 + i * 86} width="220" height="68" rx="16" fill={fg} opacity={i === 0 ? 0.14 : 0.07} />
          <rect x="306" y={288 + i * 86} width="6" height="36" rx="3" fill={i === 0 ? accent : fg} opacity={i === 0 ? 1 : 0.3} />
          <rect x="324" y={292 + i * 86} width={110 + (i % 2) * 40} height="10" rx="5" fill={fg} opacity="0.75" />
          <rect x="324" y={310 + i * 86} width="70" height="8" rx="4" fill={fg} opacity="0.35" />
        </g>
      ))}
      <rect x="350" y="640" width="100" height="6" rx="3" fill={fg} opacity="0.5" />
    </Svg>
  );
}

/* ───────────────────────── Map (location) ───────────────────────── */
export function ArtMap({ bg, road, block, pin, ...rest }: Common & { bg: string; road: string; block: string; pin: string }) {
  return (
    <Svg viewBox="0 0 800 600" {...rest}>
      <rect width="800" height="600" fill={bg} />
      {Array.from({ length: 6 }).map((_, i) =>
        Array.from({ length: 8 }).map((__, j) => (
          <rect key={`${i}-${j}`} x={20 + j * 100} y={20 + i * 100} width="80" height="80" rx="6" fill={block} opacity={(i + j) % 5 === 0 ? 0.5 : 1} />
        )),
      )}
      <path d="M0 410 Q300 360 800 260" stroke={road} strokeWidth="22" fill="none" />
      <path d="M330 0 L380 600" stroke={road} strokeWidth="16" fill="none" />
      <circle cx="368" cy="340" r="30" fill={pin} />
      <circle cx="368" cy="340" r="11" fill={bg} />
      <circle cx="368" cy="340" r="60" fill={pin} opacity="0.18" />
    </Svg>
  );
}

/* ───────────────────────── Spec-driven renderer (usable from client components) ───────────────────────── */
type P<T extends (props: never) => unknown> = Parameters<T>[0];
export type ArtSpec =
  | ({ kind: "orbs" } & P<typeof ArtOrbs>)
  | ({ kind: "landscape" } & P<typeof ArtLandscape>)
  | ({ kind: "plate" } & P<typeof ArtPlate>)
  | ({ kind: "arch" } & P<typeof ArtArch>)
  | ({ kind: "house" } & P<typeof ArtHouse>)
  | ({ kind: "garment" } & P<typeof ArtGarment>)
  | ({ kind: "bottle" } & P<typeof ArtBottle>)
  | ({ kind: "portrait" } & P<typeof ArtPortrait>)
  | ({ kind: "ui" } & P<typeof ArtUI>)
  | ({ kind: "stripes" } & P<typeof ArtStripes>)
  | ({ kind: "motion" } & P<typeof ArtMotion>)
  | ({ kind: "type" } & P<typeof ArtType>)
  | ({ kind: "phone" } & P<typeof ArtPhone>)
  | ({ kind: "map" } & P<typeof ArtMap>)
  | ({ kind: "tools" } & P<typeof ArtTools>);

export function Art(spec: ArtSpec) {
  switch (spec.kind) {
    case "orbs": { const { kind: _k, ...p } = spec; return <ArtOrbs {...p} />; }
    case "landscape": { const { kind: _k, ...p } = spec; return <ArtLandscape {...p} />; }
    case "plate": { const { kind: _k, ...p } = spec; return <ArtPlate {...p} />; }
    case "arch": { const { kind: _k, ...p } = spec; return <ArtArch {...p} />; }
    case "house": { const { kind: _k, ...p } = spec; return <ArtHouse {...p} />; }
    case "garment": { const { kind: _k, ...p } = spec; return <ArtGarment {...p} />; }
    case "bottle": { const { kind: _k, ...p } = spec; return <ArtBottle {...p} />; }
    case "portrait": { const { kind: _k, ...p } = spec; return <ArtPortrait {...p} />; }
    case "ui": { const { kind: _k, ...p } = spec; return <ArtUI {...p} />; }
    case "stripes": { const { kind: _k, ...p } = spec; return <ArtStripes {...p} />; }
    case "motion": { const { kind: _k, ...p } = spec; return <ArtMotion {...p} />; }
    case "type": { const { kind: _k, ...p } = spec; return <ArtType {...p} />; }
    case "phone": { const { kind: _k, ...p } = spec; return <ArtPhone {...p} />; }
    case "map": { const { kind: _k, ...p } = spec; return <ArtMap {...p} />; }
    case "tools": { const { kind: _k, ...p } = spec; return <ArtTools {...p} />; }
  }
}

/* ───────────────────────── Barber tools (still life) ───────────────────────── */
export function ArtTools({ bg, metal, handle, accent, ...rest }: Common & { bg: string; metal: string; handle: string; accent: string }) {
  const id = uid("tools", bg, metal, handle, accent);
  return (
    <Svg viewBox="0 0 600 750" {...rest}>
      <defs>
        <linearGradient id={`${id}-m`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={metal} stopOpacity="0.7" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor={metal} />
        </linearGradient>
        <filter id={`${id}-s`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="14" dy="22" stdDeviation="14" floodColor="#000" floodOpacity="0.45" />
        </filter>
      </defs>
      <rect width="600" height="750" fill={bg} />
      <circle cx="300" cy="380" r="230" fill={accent} opacity="0.95" />
      <g filter={`url(#${id}-s)`}>
        {/* comb */}
        <g transform="rotate(-18 300 220)">
          <rect x="120" y="190" width="360" height="46" rx="8" fill={handle} />
          {Array.from({ length: 30 }).map((_, i) => (
            <rect key={i} x={128 + i * 11.6} y="232" width="6" height={i < 12 ? 52 : 38} rx="3" fill={handle} />
          ))}
        </g>
        {/* straight razor */}
        <g transform="rotate(24 300 420)">
          <rect x="150" y="400" width="210" height="36" rx="18" fill={handle} />
          <path d="M350 402 L500 392 Q512 418 500 440 L350 434 Z" fill={`url(#${id}-m)`} />
          <circle cx="352" cy="418" r="8" fill={accent} />
        </g>
        {/* scissors */}
        <g transform="rotate(-38 300 560)">
          <circle cx="190" cy="560" r="34" fill="none" stroke={handle} strokeWidth="16" />
          <circle cx="250" cy="610" r="34" fill="none" stroke={handle} strokeWidth="16" />
          <path d="M222 572 L470 520 L476 532 L232 590 Z" fill={`url(#${id}-m)`} />
          <path d="M240 596 L470 548 L470 536 L230 578 Z" fill={`url(#${id}-m)`} opacity="0.85" />
          <circle cx="238" cy="584" r="7" fill={metal} />
        </g>
      </g>
    </Svg>
  );
}
