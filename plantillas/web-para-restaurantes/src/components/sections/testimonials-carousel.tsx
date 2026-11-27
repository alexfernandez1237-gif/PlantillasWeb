"use client";

import { useState } from "react";
import { cn } from "@/lib/format";
import { IconChevronLeft, IconChevronRight } from "../icons";

export function TestimonialsCarousel({
  items,
  strings,
}: {
  items: { quote: string; author: string; detail: string }[];
  strings: { prev: string; next: string };
}) {
  const [i, setI] = useState(0);
  const go = (d: number) => setI((cur) => (cur + d + items.length) % items.length);
  const item = items[i];
  if (!item) return null;
  return (
    <div className="grid gap-10 md:grid-cols-12 md:gap-6" aria-roledescription="carousel">
      <span aria-hidden className="display -mb-10 block text-[9rem] leading-none text-accent/70 md:col-span-1 md:mb-0 md:text-[11rem]">
        “
      </span>
      <figure key={i} className="fade-in md:col-span-10 md:col-start-2" aria-live="polite" aria-roledescription="slide">
        <blockquote className="display text-[clamp(1.75rem,3.6vw,3.25rem)] leading-[1.15]">{item.quote}</blockquote>
        <figcaption className="mt-10 flex items-center gap-4 text-sm">
          <span className="h-px w-10 bg-accent" aria-hidden />
          <span className="tracking-wide">{item.author}</span>
          <span className="text-paper/50">· {item.detail}</span>
        </figcaption>
      </figure>
      {items.length > 1 && (
        <div className="flex items-center justify-between gap-6 border-t border-paper/12 pt-6 md:col-span-10 md:col-start-2">
          <div className="flex gap-2.5">
            {items.map((_, k) => (
              <button
                key={k}
                type="button"
                onClick={() => setI(k)}
                aria-label={`${k + 1} / ${items.length}`}
                aria-current={k === i ? "true" : undefined}
                className="group grid h-8 place-items-center"
              >
                <span className={cn("block h-px transition-all duration-700", k === i ? "w-12 bg-accent" : "w-6 bg-paper/30 group-hover:bg-paper/70")} />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="numeral mr-2 text-sm text-paper/55">
              {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
            </span>
            <button type="button" onClick={() => go(-1)} aria-label={strings.prev} className="grid size-11 place-items-center rounded-full border border-paper/25 transition-colors hover:border-paper">
              <IconChevronLeft size={18} />
            </button>
            <button type="button" onClick={() => go(1)} aria-label={strings.next} className="grid size-11 place-items-center rounded-full border border-paper/25 transition-colors hover:border-paper">
              <IconChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
