"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ImageUp, Plus, X } from "lucide-react";
import { cn } from "@/lib/cn";

export type FieldDef = { key: string; label: string; type?: "text" | "textarea" | "select" | "image"; options?: { value: string; label: string }[]; wide?: boolean };

/** Campo de imagen: muestra la actual y permite subir otra (se procesa en el servidor). */
export function ImageField({ name, value, label }: { name: string; value: string; label: string }) {
  const [preview, setPreview] = useState(value);
  return (
    <div>
      <span className="mb-1.5 block text-[13px] font-medium text-fg/85">{label}</span>
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={preview} alt="" className="h-16 w-24 shrink-0 rounded-btn border border-line object-cover" />
        <label className="flex cursor-pointer items-center gap-2 rounded-btn border border-dashed border-line px-3 py-2 text-xs text-muted hover:border-accent/60 hover:text-fg">
          <ImageUp className="size-4" /> Cambiar imagen
          <input
            type="file"
            name={`${name}.file`}
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setPreview(URL.createObjectURL(f));
            }}
          />
        </label>
        <input type="hidden" name={name} value={value} />
      </div>
    </div>
  );
}

export function ListEditor({ name, fields, initial, max = 20, addLabel = "Agregar" }: { name: string; fields: FieldDef[]; initial: Record<string, string>[]; max?: number; addLabel?: string }) {
  const [rows, setRows] = useState(() => initial.map((r, i) => ({ id: i, ...r })));
  const [seq, setSeq] = useState(initial.length);
  const move = (i: number, d: number) =>
    setRows((rs) => {
      const j = i + d;
      if (j < 0 || j >= rs.length) return rs;
      const c = [...rs];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });
  return (
    <div className="space-y-2">
      {rows.map((row, i) => (
        <div key={row.id} className="rounded-btn border border-line bg-bg/40 p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="num text-xs text-muted">#{i + 1}</span>
            <span className="flex gap-0.5">
              <button type="button" onClick={() => move(i, -1)} className="grid size-7 place-items-center rounded-full text-muted hover:bg-surface-2" aria-label="Subir">
                <ArrowUp className="size-3.5" />
              </button>
              <button type="button" onClick={() => move(i, 1)} className="grid size-7 place-items-center rounded-full text-muted hover:bg-surface-2" aria-label="Bajar">
                <ArrowDown className="size-3.5" />
              </button>
              <button type="button" onClick={() => setRows((rs) => rs.filter((r) => r.id !== row.id))} className="grid size-7 place-items-center rounded-full text-muted hover:bg-danger/10 hover:text-danger" aria-label="Quitar">
                <X className="size-3.5" />
              </button>
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {fields.map((f) => {
              const n = `${name}.${i}.${f.key}`;
              const v = (row as Record<string, string | number>)[f.key]?.toString() ?? "";
              if (f.type === "image") return <div key={f.key} className="sm:col-span-2"><ImageField name={n} value={v || "/images/hero.webp"} label={f.label} /></div>;
              return (
                <label key={f.key} className={cn("text-[12.5px] text-fg/80", (f.wide || f.type === "textarea") && "sm:col-span-2")}>
                  {f.label}
                  {f.type === "textarea" ? (
                    <textarea name={n} defaultValue={v} rows={2} className="field mt-1" />
                  ) : f.type === "select" ? (
                    <select name={n} defaultValue={v} className="field mt-1">
                      {f.options?.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input name={n} defaultValue={v} className="field mt-1" />
                  )}
                </label>
              );
            })}
          </div>
        </div>
      ))}
      {rows.length < max && (
        <button
          type="button"
          onClick={() => {
            setRows((rs) => [...rs, { id: seq } as { id: number }]);
            setSeq((x) => x + 1);
          }}
          className="flex items-center gap-1.5 rounded-btn border border-dashed border-line px-3 py-2 text-sm text-muted hover:border-accent/60 hover:text-fg"
        >
          <Plus className="size-4" /> {addLabel}
        </button>
      )}
    </div>
  );
}
