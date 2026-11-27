"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { categoryById } from "@/data/categories";
import { getFromPrice, products } from "@/data/products";
import { matchesQuery } from "@/lib/catalog";
import { cn, formatPrice } from "@/lib/format";
import { IconArrowRight, IconSearch } from "../ui/icons";

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => products.filter((p) => matchesQuery(p, q)).slice(0, 7), [q]);

  useEffect(() => {
    if (!open) return;
    setActive(0);
    const t = setTimeout(() => inputRef.current?.focus(), 30);
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => setActive(0), [q]);

  if (!open) return null;

  const go = (href: string) => {
    onClose();
    setQ("");
    router.push(href);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Search templates">
      <div className="absolute inset-0 bg-ink/35 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl bg-paper shadow-2xl ring-1 ring-line">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            const hit = results[active];
            go(hit ? `/templates/${hit.slug}` : `/templates?q=${encodeURIComponent(q)}`);
          }}
          className="flex items-center gap-3 border-b border-line px-5"
        >
          <IconSearch className="shrink-0 text-muted" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, results.length - 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              }
            }}
            placeholder="Search templates — try “restaurant” or “portfolio”"
            aria-label="Search templates"
            aria-controls="search-results"
            aria-activedescendant={results[active] ? `sr-${results[active].slug}` : undefined}
            className="h-14 flex-1 bg-transparent text-[16px] outline-none placeholder:text-stone"
          />
          <kbd className="hidden rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-muted sm:block">ESC</kbd>
        </form>
        <ul id="search-results" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
          {results.map((p, i) => (
            <li key={p.slug} id={`sr-${p.slug}`} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(`/templates/${p.slug}`)}
                className={cn("flex w-full items-center gap-4 rounded-xl px-3 py-3 text-left", i === active && "bg-ink/[0.05]")}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-lg font-mono text-[11px]" style={{ background: p.swatch[0], color: p.swatch[1] }}>
                  {p.number}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{p.name}</span>
                  <span className="block truncate text-[13px] text-muted">
                    {p.industry} · {categoryById[p.categories[0]!].name}
                  </span>
                </span>
                <span className="text-sm tabular-nums text-muted">{p.status === "coming-soon" ? "Soon" : formatPrice(getFromPrice(p.slug))}</span>
              </button>
            </li>
          ))}
          {results.length === 0 && <li className="px-4 py-8 text-center text-sm text-muted">No templates match “{q}”.</li>}
        </ul>
        <button
          type="button"
          onClick={() => go(q ? `/templates?q=${encodeURIComponent(q)}` : "/templates")}
          className="flex w-full items-center justify-between border-t border-line px-5 py-3.5 text-sm text-muted hover:text-ink"
        >
          {q ? `See all results for “${q}”` : "Browse the full catalog"}
          <IconArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
