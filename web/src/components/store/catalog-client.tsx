"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { categories, type CategoryId } from "@/data/categories";
import { platforms, type PlatformId } from "@/data/products";
import { queryCatalog, sortOptions, type SortKey } from "@/lib/catalog";
import { cn } from "@/lib/format";
import { IconClose, IconSearch } from "../ui/icons";
import { ProductCard } from "./product-card";

const isCategory = (v: string | null): v is CategoryId => !!v && categories.some((c) => c.id === v);
const isPlatform = (v: string | null): v is PlatformId => !!v && v in platforms;
const isSort = (v: string | null): v is SortKey => !!v && sortOptions.some((o) => o.value === v);

export function CatalogClient() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [, startTransition] = useTransition();

  const category = isCategory(params.get("rubro")) ? (params.get("rubro") as CategoryId) : "all";
  const platform = isPlatform(params.get("plataforma")) ? (params.get("plataforma") as PlatformId) : "all";
  const sort = isSort(params.get("orden")) ? (params.get("orden") as SortKey) : "featured";
  const urlQ = params.get("q") ?? "";
  const [q, setQ] = useState(urlQ);

  useEffect(() => setQ(urlQ), [urlQ]);

  const update = (next: Record<string, string | null>) => {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (!v || v === "all" || (k === "orden" && v === "featured")) sp.delete(k);
      else sp.set(k, v);
    }
    const qs = sp.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };

  // Debounced search → URL
  useEffect(() => {
    if (q === urlQ) return;
    const t = setTimeout(() => update({ q: q.trim() || null }), 220);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const results = useMemo(() => queryCatalog({ q: urlQ, category, platform, sort }), [urlQ, category, platform, sort]);
  const activeFilters = (category !== "all" ? 1 : 0) + (platform !== "all" ? 1 : 0) + (urlQ ? 1 : 0);

  return (
    <div>
      <div className="sticky top-16 z-30 -mx-4 border-b border-line bg-paper/90 px-4 py-4 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1" role="group" aria-label="Filtrar por rubro">
            {[{ id: "all", name: "Todas" }, ...categories].map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={category === c.id}
                onClick={() => update({ rubro: c.id })}
                className={cn(
                  "h-9 shrink-0 rounded-full px-4 text-[13.5px] transition-colors",
                  category === c.id ? "bg-ink text-paper" : "bg-ink/[0.04] text-ink hover:bg-ink/[0.08]",
                )}
              >
                {c.name}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative flex h-10 w-full items-center sm:w-64">
              <span className="sr-only">Buscar plantillas</span>
              <IconSearch size={16} className="pointer-events-none absolute left-3.5 text-muted" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar plantillas"
                className="h-full w-full rounded-full border border-line-strong bg-paper pl-10 pr-4 text-[14px] outline-none transition-colors placeholder:text-stone focus:border-ink"
              />
            </label>
            <label className="flex h-10 flex-1 items-center sm:flex-none">
              <span className="sr-only">Plataforma</span>
              <select
                value={platform}
                onChange={(e) => update({ plataforma: e.target.value })}
                className="h-full w-full rounded-full border border-line-strong bg-paper px-4 text-[14px]"
              >
                <option value="all">Plataforma: todas</option>
                {(Object.keys(platforms) as PlatformId[]).map((p) => (
                  <option key={p} value={p}>
                    {platforms[p].name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex h-10 flex-1 items-center sm:flex-none">
              <span className="sr-only">Ordenar</span>
              <select value={sort} onChange={(e) => update({ orden: e.target.value })} className="h-full w-full rounded-full border border-line-strong bg-paper px-4 text-[14px]">
                {sortOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between gap-4 text-[14px]">
        <p className="text-muted" aria-live="polite">
          <span className="font-medium text-ink">{results.length}</span> {results.length === 1 ? "plantilla" : "plantillas"}
          {urlQ && (
            <>
              {" "}para “<span className="text-ink">{urlQ}</span>”
            </>
          )}
        </p>
        {activeFilters > 0 && (
          <button type="button" onClick={() => { setQ(""); update({ q: null, rubro: null, plataforma: null }); }} className="flex items-center gap-1.5 text-muted hover:text-ink">
            <IconClose size={14} /> Limpiar filtros
          </button>
        )}
      </div>

      {results.length > 0 ? (
        <div className="mt-8 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((p, i) => (
            <ProductCard key={p.slug} product={p} priority={i < 3} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-[20px] border border-dashed border-line-strong px-6 py-20 text-center">
          <p className="text-xl font-medium">No hay plantillas con estos filtros.</p>
          <p className="mt-2 text-muted">Probá con otro rubro o buscá algo como “restaurante” o “portfolio”.</p>
          <button type="button" onClick={() => { setQ(""); update({ q: null, rubro: null, plataforma: null }); }} className="mt-6 rounded-full bg-ink px-5 py-2.5 text-[14px] text-paper">
            Ver todas
          </button>
        </div>
      )}
    </div>
  );
}
