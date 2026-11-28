"use client";

import { useActionState, useState } from "react";
import { saveBrandAction } from "@/server/actions/admin/site";
import { FormMessage, SubmitButton, type ActionState } from "@/components/ui/form";
import { contrastRatio } from "@/lib/contrast";
import type { TenantSettings } from "@/lib/tenant-types";
import { cn } from "@/lib/cn";

const FONTS = { deportiva: { label: "Deportiva (expandida)", css: { fontFamily: "var(--font-archivo)", fontStretch: "125%", fontWeight: 800 } }, condensada: { label: "Condensada (mayúsculas)", css: { fontFamily: "var(--font-archivo)", fontStretch: "72%", fontWeight: 800, textTransform: "uppercase" as const } }, geometrica: { label: "Geométrica", css: { fontFamily: "var(--font-geist-sans)", fontWeight: 700 } } };
const RADIUS = { sharp: { label: "Recto", card: 4, btn: 4 }, soft: { label: "Suave", card: 18, btn: 12 }, round: { label: "Redondeado", card: 26, btn: 999 } };
const PRESETS = [
  { name: "Lima", bg: "#111111", surface: "#1C1C1C", text: "#F5F5F5", accent: "#C6FF3D", accentText: "#111111" },
  { name: "Ember", bg: "#120D0B", surface: "#1E1714", text: "#F7F1EC", accent: "#FF6B2C", accentText: "#120D0B" },
  { name: "Glacier", bg: "#0B1116", surface: "#141D24", text: "#EEF5F8", accent: "#4FD1FF", accentText: "#0B1116" },
  { name: "Volt", bg: "#0E0E12", surface: "#18181F", text: "#F2F2F7", accent: "#B98CFF", accentText: "#0E0E12" },
];

function Ratio({ a, b, label, min }: { a: string; b: string; label: string; min: number }) {
  const r = contrastRatio(a, b);
  return (
    <li className="flex items-center justify-between text-xs">
      <span>{label}</span>
      <span className={cn("num font-semibold", r >= min ? "text-ok" : "text-danger")}>
        {r.toFixed(1)}:1 {r >= min ? "✓" : `(mínimo ${min}:1)`}
      </span>
    </li>
  );
}

export function BrandEditor({ settings, demo }: { settings: TenantSettings; demo: boolean }) {
  const [state, action] = useActionState<ActionState, FormData>(saveBrandAction, null);
  const [b, setB] = useState(settings.brand);
  const [t, setT] = useState(settings.theme);
  const color = (k: keyof typeof t) => (
    <label key={k} className="flex items-center gap-3 rounded-btn border border-line p-2.5 text-sm">
      <input type="color" name={k} value={t[k] as string} onChange={(e) => setT({ ...t, [k]: e.target.value.toUpperCase() })} className="size-9 cursor-pointer rounded border-0 bg-transparent p-0" />
      <span className="flex-1">{{ bg: "Fondo", surface: "Tarjetas", text: "Texto", accent: "Acento (botones y gráficos)", accentText: "Texto sobre el acento" }[k as "bg"]}</span>
      <span className="num text-xs text-muted">{t[k] as string}</span>
    </label>
  );
  const r = RADIUS[t.radius];
  return (
    <form action={action} className="grid gap-6 xl:grid-cols-[1fr_440px]">
      <div className="space-y-4">
        <div className="card space-y-3 p-5">
          <p className="font-semibold">Identidad</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-[13px]">
              Nombre del gimnasio
              <input name="name" value={b.name} onChange={(e) => setB({ ...b, name: e.target.value })} className="field mt-1.5" />
            </label>
            <label className="text-[13px]">
              Frase de marca
              <input name="tagline" value={b.tagline} onChange={(e) => setB({ ...b, tagline: e.target.value })} className="field mt-1.5" />
            </label>
            <label className="text-[13px]">
              Logo: palabra principal
              <input name="logoText" value={b.logoText} onChange={(e) => setB({ ...b, logoText: e.target.value })} maxLength={16} className="field mt-1.5" />
            </label>
            <label className="text-[13px]">
              Logo: palabra secundaria
              <input name="logoSuffix" value={b.logoSuffix} onChange={(e) => setB({ ...b, logoSuffix: e.target.value })} maxLength={16} className="field mt-1.5" />
            </label>
          </div>
          <label className="block text-[13px]">
            Logo en imagen (opcional, PNG con fondo transparente)
            <input type="file" name="logo" accept="image/png,image/webp,image/jpeg" className="field mt-1.5 py-2 text-sm" />
          </label>
          {b.logoUrl && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="removeLogo" className="size-4 accent-[var(--c-accent)]" /> Quitar el logo en imagen y usar el logotipo de texto
            </label>
          )}
        </div>
        <div className="card space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold">Colores</p>
            <div className="flex gap-1.5">
              {PRESETS.map((p) => (
                <button key={p.name} type="button" onClick={() => setT({ ...t, ...p })} className="flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-xs hover:border-fg/40">
                  <span className="size-3 rounded-full" style={{ background: p.accent }} /> {p.name}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">{(["bg", "surface", "text", "accent", "accentText"] as const).map(color)}</div>
          <ul className="space-y-1.5 rounded-btn bg-bg/50 p-3">
            <Ratio a={t.text} b={t.bg} label="Texto sobre fondo" min={4.5} />
            <Ratio a={t.text} b={t.surface} label="Texto sobre tarjetas" min={4.5} />
            <Ratio a={t.accentText} b={t.accent} label="Texto de los botones" min={4.5} />
            <Ratio a={t.accent} b={t.bg} label="Acento sobre fondo (gráficos)" min={3} />
          </ul>
        </div>
        <div className="card grid gap-3 p-5 sm:grid-cols-2">
          <label className="text-[13px]">
            Tipografía de títulos
            <select name="font" value={t.font} onChange={(e) => setT({ ...t, font: e.target.value as typeof t.font })} className="field mt-1.5">
              {Object.entries(FONTS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-[13px]">
            Bordes
            <select name="radius" value={t.radius} onChange={(e) => setT({ ...t, radius: e.target.value as typeof t.radius })} className="field mt-1.5">
              {Object.entries(RADIUS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <FormMessage state={state} persist />
        <SubmitButton size="lg">{demo ? "Guardar (deshabilitado en la demo)" : "Guardar y publicar"}</SubmitButton>
      </div>
      <div className="xl:sticky xl:top-24 xl:h-fit">
        <p className="mb-2 text-xs text-muted">Vista previa en vivo</p>
        <div className="overflow-hidden border border-line" style={{ background: t.bg, color: t.text, borderRadius: r.card }}>
          <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: `1px solid ${t.text}1f` }}>
            <span className="flex items-center gap-2">
              <span className="grid size-7 place-items-center font-black" style={{ background: t.accent, color: t.accentText, borderRadius: 7 }}>
                {b.logoText.charAt(0)}
              </span>
              <span style={{ ...FONTS[t.font].css, fontSize: 18 }}>{b.logoText}</span>
              <span className="text-[9px] tracking-[0.28em]" style={{ opacity: 0.6 }}>
                {b.logoSuffix}
              </span>
            </span>
            <span className="px-3 py-1.5 text-xs font-semibold" style={{ background: t.accent, color: t.accentText, borderRadius: r.btn }}>
              Sumate
            </span>
          </div>
          <div className="px-5 py-8">
            <p className="text-[10px] tracking-[0.14em]" style={{ color: t.accent }}>
              GIMNASIO
            </p>
            <p className="mt-2 leading-[0.95]" style={{ ...FONTS[t.font].css, fontSize: 34 }}>
              {settings.content.hero.title.split(" ").slice(0, -1).join(" ")} <span style={{ color: t.accent }}>{settings.content.hero.title.split(" ").at(-1)}</span>
            </p>
            <p className="mt-3 text-sm" style={{ opacity: 0.75 }}>
              {b.tagline}
            </p>
            <div className="mt-5 flex gap-2">
              <span className="px-4 py-2.5 text-sm font-semibold" style={{ background: t.accent, color: t.accentText, borderRadius: r.btn }}>
                {settings.content.hero.ctaPrimary}
              </span>
              <span className="px-4 py-2.5 text-sm font-semibold" style={{ border: `1px solid ${t.text}30`, borderRadius: r.btn }}>
                Ver planes
              </span>
            </div>
            <div className="mt-6 p-4" style={{ background: t.surface, borderRadius: r.card, border: `1px solid ${t.text}1c` }}>
              <p className="text-xs" style={{ opacity: 0.65 }}>
                Esta semana
              </p>
              <p className="mt-1 text-2xl font-semibold">3 entrenos</p>
              <div className="mt-3 flex h-12 items-end gap-1.5">
                {[40, 65, 50, 80, 60, 95].map((h, i) => (
                  <span key={i} className="flex-1" style={{ height: `${h}%`, background: i === 5 ? t.accent : `${t.text}40`, borderRadius: "3px 3px 0 0" }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
