"use client";

import { useEffect, useMemo, useState } from "react";
import { Camera, Columns2, SplitSquareHorizontal } from "lucide-react";
import { uploadPhotoAction } from "@/server/actions/photos";
import { ActionForm } from "@/components/ui/action-form";
import { SubmitButton } from "@/components/ui/form";
import { cn } from "@/lib/cn";
import { POSES } from "@/lib/poses";

export type PhotoItem = { id: string; date: string; pose: keyof typeof POSES };
const dateFmt = (d: string) => new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));

export function PhotoUpload({ today }: { today: string }) {
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);
  return (
    <ActionForm action={uploadPhotoAction} className="space-y-3" resetOnSuccess>
      <label className="relative grid aspect-[3/4] cursor-pointer place-items-center overflow-hidden rounded-card border border-dashed border-line bg-bg/40 text-center hover:border-accent/60">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Vista previa" className="absolute inset-0 size-full object-cover" />
        ) : (
          <span className="px-6 text-sm text-muted">
            <Camera className="mx-auto mb-2 size-6 text-accent" />
            Sacá una foto o elegila de tu galería
            <span className="mt-1 block text-xs">JPG, PNG o WebP · hasta 8 MB</span>
          </span>
        )}
        <input
          type="file"
          name="photo"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          required
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            setPreview(f ? URL.createObjectURL(f) : null);
          }}
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label>
          <span className="mb-1.5 block text-[13px] font-medium">Pose</span>
          <select name="pose" className="field">
            {Object.entries(POSES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="mb-1.5 block text-[13px] font-medium">Fecha</span>
          <input type="date" name="date" defaultValue={today} max={today} className="field" />
        </label>
      </div>
      <SubmitButton className="w-full" pendingText="Subiendo…">
        Guardar foto
      </SubmitButton>
    </ActionForm>
  );
}

export function PhotoCompare({ photos }: { photos: PhotoItem[] }) {
  const [pose, setPose] = useState<keyof typeof POSES>("front");
  const list = useMemo(() => photos.filter((p) => p.pose === pose).sort((a, b) => a.date.localeCompare(b.date)), [photos, pose]);
  const [a, setA] = useState<string | null>(null);
  const [b, setB] = useState<string | null>(null);
  const [mode, setMode] = useState<"side" | "slider">("side");
  const [pos, setPos] = useState(50);
  const left = list.find((p) => p.id === a) ?? list[0];
  const right = list.find((p) => p.id === b) ?? list.at(-1);
  if (list.length < 2)
    return (
      <div>
        <PoseTabs pose={pose} setPose={setPose} />
        <p className="py-10 text-center text-sm text-muted">Necesitás al menos dos fotos de esta pose para comparar.</p>
      </div>
    );
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PoseTabs pose={pose} setPose={(p) => { setPose(p); setA(null); setB(null); }} />
        <div className="flex gap-1 rounded-full border border-line p-0.5">
          <button type="button" onClick={() => setMode("side")} className={cn("flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs", mode === "side" ? "bg-surface-2 font-semibold" : "text-muted")} aria-pressed={mode === "side"}>
            <Columns2 className="size-3.5" /> Lado a lado
          </button>
          <button type="button" onClick={() => setMode("slider")} className={cn("flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs", mode === "slider" ? "bg-surface-2 font-semibold" : "text-muted")} aria-pressed={mode === "slider"}>
            <SplitSquareHorizontal className="size-3.5" /> Deslizador
          </button>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <select value={left?.id} onChange={(e) => setA(e.target.value)} className="field text-sm" aria-label="Foto de antes">
          {list.map((p) => (
            <option key={p.id} value={p.id}>
              Antes: {dateFmt(p.date)}
            </option>
          ))}
        </select>
        <select value={right?.id} onChange={(e) => setB(e.target.value)} className="field text-sm" aria-label="Foto de después">
          {list.map((p) => (
            <option key={p.id} value={p.id}>
              Después: {dateFmt(p.date)}
            </option>
          ))}
        </select>
      </div>
      {left && right && mode === "side" && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {[left, right].map((p, i) => (
            <figure key={`${p.id}-${i}`} className="overflow-hidden rounded-card border border-line bg-bg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/fotos/${p.id}`} alt={`Foto de ${POSES[p.pose].toLowerCase()} del ${dateFmt(p.date)}`} className="aspect-[3/4] w-full object-cover" />
              <figcaption className="px-3 py-2 text-center text-xs text-muted">{dateFmt(p.date)}</figcaption>
            </figure>
          ))}
        </div>
      )}
      {left && right && mode === "slider" && (
        <div className="relative mx-auto mt-4 aspect-[3/4] max-w-md overflow-hidden rounded-card border border-line bg-bg select-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/fotos/${right.id}`} alt={`Después: ${dateFmt(right.date)}`} className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/fotos/${left.id}`} alt={`Antes: ${dateFmt(left.date)}`} className="absolute inset-0 size-full object-cover" />
          </div>
          <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-accent" style={{ left: `${pos}%` }} />
          <span className="absolute left-2 top-2 rounded-full bg-bg/80 px-2 py-0.5 text-[11px]">{dateFmt(left.date)}</span>
          <span className="absolute right-2 top-2 rounded-full bg-bg/80 px-2 py-0.5 text-[11px]">{dateFmt(right.date)}</span>
          <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} className="absolute inset-x-4 bottom-4 accent-[var(--c-accent)]" aria-label="Deslizar entre antes y después" />
        </div>
      )}
    </div>
  );
}

function PoseTabs({ pose, setPose }: { pose: keyof typeof POSES; setPose: (p: keyof typeof POSES) => void }) {
  return (
    <div className="flex gap-1 rounded-full border border-line p-0.5" role="tablist" aria-label="Pose">
      {Object.entries(POSES).map(([k, v]) => (
        <button key={k} type="button" role="tab" aria-selected={pose === k} onClick={() => setPose(k as keyof typeof POSES)} className={cn("rounded-full px-3.5 py-1.5 text-xs", pose === k ? "bg-accent font-semibold text-accent-fg" : "text-muted hover:text-fg")}>
          {v}
        </button>
      ))}
    </div>
  );
}
