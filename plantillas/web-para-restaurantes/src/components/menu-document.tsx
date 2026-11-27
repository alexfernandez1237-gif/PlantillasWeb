"use client";

/** Carta digital (para el QR de las mesas) e imprimible. Usa los mismos datos que la carta del sitio. */
import { useEffect, useState } from "react";
import { cn } from "@/lib/format";
import type { ResolvedMenu } from "@/lib/menu-data";
import { IconCheck, IconPrint } from "./icons";

export function MenuDocument({
  menu,
  strings,
}: {
  menu: ResolvedMenu;
  strings: { dietFilter: string; categories: string; signature: string; pairing: string; print: string; noResults: string; tastingPairing: string };
}) {
  const { categories, diets, items, tasting, footnote } = menu;
  const [active, setActive] = useState(categories[0]?.id);
  const [activeDiets, setActiveDiets] = useState<string[]>([]);
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActive(top.target.id.replace("cat-", ""));
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    categories.forEach((c) => {
      const el = document.getElementById(`cat-${c.id}`);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [categories]);

  const visible = (cat: string) => items.filter((i) => i.category === cat && activeDiets.every((d) => i.tags.includes(d)));

  return (
    <div>
      <div className="print-hidden sticky top-[var(--header-h)] z-30 -mx-5 border-b border-paper/10 bg-ink/95 px-5 backdrop-blur-xl sm:-mx-8 sm:px-8">
        <nav aria-label={strings.categories} className="no-scrollbar flex gap-6 overflow-x-auto py-4">
          {categories.map((c) => (
            <a
              key={c.id}
              href={`#cat-${c.id}`}
              aria-current={active === c.id ? "true" : undefined}
              className={cn("shrink-0 text-[13px] tracking-[0.16em] uppercase transition-colors", active === c.id ? "text-accent" : "text-paper/55")}
            >
              {c.label}
            </a>
          ))}
        </nav>
        <div className="flex flex-wrap items-center gap-2 pb-4" role="group" aria-label={strings.dietFilter}>
          {diets.map((d) => {
            const on = activeDiets.includes(d.id);
            return (
              <button
                key={d.id}
                type="button"
                aria-pressed={on}
                onClick={() => setActiveDiets((cur) => (on ? cur.filter((x) => x !== d.id) : [...cur, d.id]))}
                className={cn("flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-[12px]", on ? "border-accent bg-accent text-ink" : "border-paper/20 text-paper/70")}
              >
                {on && <IconCheck size={13} />}
                {d.label}
              </button>
            );
          })}
          <button type="button" onClick={() => window.print()} className="ml-auto flex min-h-9 items-center gap-2 text-[12px] tracking-[0.14em] text-paper/70 uppercase hover:text-paper">
            <IconPrint size={16} /> {strings.print}
          </button>
        </div>
      </div>

      <div className="print:columns-2 print:gap-10">
        {categories.map((c) => {
          const list = visible(c.id);
          return (
            <section key={c.id} id={`cat-${c.id}`} className="scroll-mt-[calc(var(--header-h)+7.5rem)] pt-12 print:break-inside-avoid print:pt-4">
              <h2 className="display flex items-baseline gap-4 text-[2.2rem] print:text-2xl">
                {c.label}
                <span className="h-px flex-1 bg-accent/40 print:bg-black/30" aria-hidden />
              </h2>
              {list.length === 0 ? (
                <p className="mt-6 text-sm text-paper/50 print:hidden">{strings.noResults}</p>
              ) : (
                <ul className="mt-4">
                  {list.map((item) => {
                    const pairing = item.pairing ? byId[item.pairing] : null;
                    return (
                      <li key={item.id} className="border-b border-paper/10 py-5 print:break-inside-avoid print:border-black/15 print:py-2.5">
                        <div className="flex items-baseline gap-3">
                          <h3 className="display text-[1.3rem] leading-snug print:text-[13pt]">
                            {item.name}
                            {item.tags.includes("signature") && <span className="ml-2 align-middle text-[10px] tracking-[0.2em] text-accent uppercase print:text-black">· {strings.signature}</span>}
                          </h3>
                          <span className="leader" aria-hidden />
                          <span className="shrink-0 font-display text-lg whitespace-nowrap text-accent print:text-[12pt] print:text-black">
                            {item.priceLabel}
                            {item.priceNote && <span className="ml-1 font-body text-xs text-paper/50 print:text-black/60">/ {item.priceNote}</span>}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[14px] leading-relaxed text-paper/60 print:text-[10pt] print:text-black/70">
                          {item.description}
                          {diets
                            .filter((d) => item.tags.includes(d.id))
                            .map((d) => (
                              <span key={d.id} className="ml-2 text-[11px] text-paper/60 print:text-black/60" title={d.label}>
                                [{d.short}]
                              </span>
                            ))}
                        </p>
                        {pairing && (
                          <p className="mt-1 text-[12px] text-paper/60 print:text-black/60">
                            {strings.pairing}: {pairing.name}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      {tasting && (
        <div className="mt-14 border border-accent/40 p-6 print:mt-6 print:break-inside-avoid print:border-black/30">
          <p className="eyebrow text-accent print:text-black">{tasting.title}</p>
          <p className="mt-3 text-[15px] leading-relaxed text-paper/75 print:text-black/80">{tasting.description}</p>
          <p className="mt-4 font-display text-2xl text-accent print:text-black">
            {tasting.price} <span className="font-body text-sm text-paper/55 print:text-black/60">{tasting.note}</span>
          </p>
          {tasting.pairingPrice && (
            <p className="mt-1 text-sm text-paper/55 print:text-black/60">
              {strings.tastingPairing} + {tasting.pairingPrice}
            </p>
          )}
        </div>
      )}

      <p className="mt-10 text-[13px] text-paper/50 print:text-black/60">
        {footnote} {diets.map((d) => `${d.short} = ${d.label}`).join(" · ")}
      </p>
    </div>
  );
}
