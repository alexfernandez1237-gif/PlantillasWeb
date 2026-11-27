"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/format";
import type { Locale } from "@/lib/types";
import { Photo } from "../photo";
import { IconChevronLeft, IconChevronRight, IconClose, IconExpand } from "../icons";

export interface GalleryItem {
  src: string;
  alt: string;
  caption: string;
  category: string;
  span?: "tall" | "wide" | "normal";
}

interface Strings {
  open: string;
  prev: string;
  next: string;
  close: string;
  counter: string;
  filtersLabel: string;
}

export function GalleryGrid({
  locale,
  filters,
  items,
  strings,
}: {
  locale: Locale;
  filters: { id: string; label: string }[];
  items: GalleryItem[];
  strings: Strings;
}) {
  const [filter, setFilter] = useState("all");
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);

  const visible = filter === "all" ? items : items.filter((i) => i.category === filter);
  const usedFilters = filters.filter((f) => f.id === "all" || items.some((i) => i.category === f.id));

  const show = useCallback(
    (dir: 1 | -1) => setIndex((i) => (i == null ? i : (i + dir + visible.length) % visible.length)),
    [visible.length],
  );

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (index != null && !d.open) d.showModal();
    if (index == null && d.open) d.close();
  }, [index]);

  const current = index != null ? visible[index] : null;
  const fmt = (i: number) => strings.counter.replace("{i}", String(i + 1)).replace("{n}", String(visible.length));

  return (
    <>
      <div role="group" aria-label={strings.filtersLabel} className="no-scrollbar -mx-5 mb-10 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0 md:mb-14">
        {usedFilters.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              "min-h-10 shrink-0 rounded-full border px-5 text-[13px] tracking-wide transition-colors",
              filter === f.id ? "border-paper bg-paper text-ink" : "border-paper/20 text-paper/70 hover:border-paper/60 hover:text-paper",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Celular: carrusel horizontal · Tablet y escritorio: grilla editorial */}
      <ul
        key={filter}
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-flow-dense md:auto-rows-[200px] md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 lg:auto-rows-[240px] lg:grid-cols-4 xl:auto-rows-[280px]"
      >
        {visible.map((item, i) => (
          <li
            key={item.src + item.caption}
            className={cn(
              "fade-in relative w-[78vw] shrink-0 snap-center xs:w-[64vw] md:w-auto",
              item.span === "wide" && "md:col-span-2",
              item.span === "tall" && "md:row-span-2",
            )}
            style={{ ["--d" as string]: `${Math.min(i, 8) * 60}ms` }}
          >
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={strings.open.replace("{caption}", item.caption)}
              className="group zoom-on-hover relative block aspect-[4/5] w-full overflow-hidden bg-graphite md:aspect-auto md:h-full"
            >
              <Photo photo={{ src: item.src, alt: item.alt }} locale={locale} sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 80vw" />
              <span className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent opacity-90 transition-opacity duration-700 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100" />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 text-left md:p-5">
                <span className="display text-lg leading-tight md:translate-y-2 md:opacity-0 md:transition-all md:duration-700 md:group-hover:translate-y-0 md:group-hover:opacity-100">
                  {item.caption}
                </span>
                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-paper/40 text-paper md:opacity-0 md:transition-opacity md:duration-700 md:group-hover:opacity-100">
                  <IconExpand size={14} />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onClose={() => setIndex(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") show(1);
          if (e.key === "ArrowLeft") show(-1);
        }}
        aria-label={current?.caption}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink/97 p-0 text-paper backdrop:bg-ink/90"
      >
        {current && index != null && (
          <div
            className="relative flex h-full flex-col"
            onPointerDown={(e) => (touchX.current = e.clientX)}
            onPointerUp={(e) => {
              if (touchX.current == null) return;
              const dx = e.clientX - touchX.current;
              touchX.current = null;
              if (Math.abs(dx) > 50) show(dx < 0 ? 1 : -1);
            }}
          >
            <div className="flex items-center justify-between px-5 py-4 sm:px-8">
              <p className="numeral text-sm text-paper/60" aria-live="polite">
                {fmt(index)}
              </p>
              <button type="button" autoFocus onClick={() => setIndex(null)} className="grid size-11 place-items-center text-paper/80 hover:text-paper" aria-label={strings.close}>
                <IconClose size={24} />
              </button>
            </div>
            <div className="relative mx-auto w-full flex-1 px-4 sm:px-20">
              <div key={current.src} className="fade-in relative h-full">
                <Photo photo={{ src: current.src, alt: current.alt }} locale={locale} sizes="100vw" className="!object-contain" />
              </div>
              <button
                type="button"
                onClick={() => show(-1)}
                className="absolute top-1/2 left-2 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-paper/25 text-paper/80 transition-colors hover:border-paper hover:text-paper sm:grid"
                aria-label={strings.prev}
              >
                <IconChevronLeft size={22} />
              </button>
              <button
                type="button"
                onClick={() => show(1)}
                className="absolute top-1/2 right-2 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-paper/25 text-paper/80 transition-colors hover:border-paper hover:text-paper sm:grid"
                aria-label={strings.next}
              >
                <IconChevronRight size={22} />
              </button>
            </div>
            <div className="flex items-center justify-between gap-4 px-5 py-5 sm:justify-center sm:px-8">
              <button type="button" onClick={() => show(-1)} className="grid size-11 place-items-center text-paper/80 sm:hidden" aria-label={strings.prev}>
                <IconChevronLeft size={22} />
              </button>
              <p className="display text-center text-xl">{current.caption}</p>
              <button type="button" onClick={() => show(1)} className="grid size-11 place-items-center text-paper/80 sm:hidden" aria-label={strings.next}>
                <IconChevronRight size={22} />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
