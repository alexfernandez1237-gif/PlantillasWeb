"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/format";
import type { Locale } from "@/lib/types";
import type { ResolvedMenu } from "@/lib/menu-data";
import { Photo } from "../photo";
import { IconArrowRight, IconArrowUpRight, IconCheck, IconGlass, IconPlus } from "../icons";
import { useSelection } from "../selection";

export interface MenuStrings {
  dietFilter: string;
  categories: string;
  noResults: string;
  clearFilters: string;
  signature: string;
  pairing: string;
  addToSelection: string;
  removeFromSelection: string;
  fullMenu: string;
  tastingPairing: string;
  tastingCta: string;
  tastingPrefill: string;
  itemsCount: string;
}

export function MenuBoard({
  locale,
  menu,
  strings,
  fullMenuHref,
}: {
  locale: Locale;
  menu: ResolvedMenu;
  strings: MenuStrings;
  fullMenuHref: string;
}) {
  const { categories, diets, items, tasting, footnote } = menu;
  const [cat, setCat] = useState(categories[0]?.id ?? "");
  const [activeDiets, setActiveDiets] = useState<string[]>([]);
  const [hovered, setHovered] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const selection = useSelection();

  const byId = useMemo(() => Object.fromEntries(items.map((i) => [i.id, i])), [items]);
  const filtered = items.filter((i) => i.category === cat && activeDiets.every((d) => i.tags.includes(d)));
  const current = categories.find((c) => c.id === cat);

  // Fotos de la vista previa (escritorio): portada de la categoría + platos con foto.
  const previewPhotos = useMemo(() => {
    const list = [current?.cover, ...items.filter((i) => i.category === cat && i.photo).map((i) => i.photo)].filter(Boolean) as string[];
    return Array.from(new Set(list));
  }, [cat, current, items]);
  const hoveredItem = hovered ? byId[hovered] : null;
  const shownPhoto = hoveredItem?.photo ?? current?.cover;

  useEffect(() => {
    if (!flash) return;
    const el = document.getElementById(`plato-${flash}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    const t = setTimeout(() => setFlash(null), 1900);
    return () => clearTimeout(t);
  }, [flash]);

  function goTo(id: string) {
    const item = byId[id];
    if (!item) return;
    setActiveDiets([]);
    setCat(item.category);
    setHovered(id);
    setFlash(id);
  }

  function onTabKey(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (e.key === "ArrowRight") next = (index + 1) % categories.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + categories.length) % categories.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = categories.length - 1;
    else return;
    e.preventDefault();
    setCat(categories[next].id);
    tabRefs.current[next]?.focus();
  }

  function prefillTasting() {
    window.dispatchEvent(new CustomEvent("reservation:prefill", { detail: { notes: strings.tastingPrefill } }));
    document.getElementById("reservas")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div>
      {/* Categorías y filtros */}
      <div className="flex flex-col gap-6 border-b border-paper/12 lg:flex-row lg:items-end lg:justify-between">
        <div role="tablist" aria-label={strings.categories} className="no-scrollbar -mx-5 flex gap-8 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          {categories.map((c, i) => {
            const selected = c.id === cat;
            return (
              <button
                key={c.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                role="tab"
                type="button"
                id={`tab-${c.id}`}
                aria-selected={selected}
                aria-controls="menu-panel"
                tabIndex={selected ? 0 : -1}
                onKeyDown={(e) => onTabKey(e, i)}
                onClick={() => {
                  setCat(c.id);
                  setHovered(null);
                }}
                className={cn(
                  "group relative shrink-0 pb-5 text-left transition-colors",
                  selected ? "text-paper" : "text-paper/60 hover:text-paper/80",
                )}
              >
                <span className="numeral mr-2 align-top text-xs text-accent">{String(i + 1).padStart(2, "0")}</span>
                <span className="display text-[1.65rem] md:text-[2rem]">{c.label}</span>
                <span
                  className={cn(
                    "absolute inset-x-0 -bottom-px h-px origin-left bg-accent transition-transform duration-700 ease-[var(--ease-cine)]",
                    selected ? "scale-x-100" : "scale-x-0",
                  )}
                  aria-hidden
                />
              </button>
            );
          })}
        </div>

        {diets.length > 0 && (
          <div className="flex items-center gap-2 pb-5" role="group" aria-label={strings.dietFilter}>
            <span className="eyebrow mr-2 hidden text-paper/60 sm:inline">{strings.dietFilter}</span>
            {diets.map((d) => {
              const on = activeDiets.includes(d.id);
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setActiveDiets((cur) => (on ? cur.filter((x) => x !== d.id) : [...cur, d.id]))}
                  className={cn(
                    "flex min-h-10 items-center gap-2 rounded-full border px-4 text-[13px] transition-colors",
                    on ? "border-accent bg-accent text-ink" : "border-paper/20 text-paper/75 hover:border-paper/50",
                  )}
                >
                  {on && <IconCheck size={14} />}
                  {d.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-12 lg:gap-16">
        {/* Lista */}
        <div id="menu-panel" role="tabpanel" aria-labelledby={`tab-${cat}`} className="lg:col-span-7">
          {filtered.length === 0 ? (
            <div className="border border-dashed border-paper/20 px-6 py-12 text-center">
              <p className="text-paper/70">{strings.noResults}</p>
              <button type="button" onClick={() => setActiveDiets([])} className="link-line mt-4 text-sm text-accent">
                {strings.clearFilters}
              </button>
            </div>
          ) : (
            <ul key={`${cat}-${activeDiets.join()}`}>
              {filtered.map((item, i) => {
                const selected = selection.has(item.id);
                const pairing = item.pairing ? byId[item.pairing] : null;
                return (
                  <li
                    key={item.id}
                    id={`plato-${item.id}`}
                    onMouseEnter={() => setHovered(item.id)}
                    onFocus={() => setHovered(item.id)}
                    className={cn(
                      "fade-in group grid grid-cols-[auto_1fr_auto] gap-x-4 border-b border-paper/10 py-6 sm:gap-x-6 md:py-7",
                      flash === item.id && "flash",
                    )}
                    style={{ ["--d" as string]: `${i * 60}ms` }}
                  >
                    {item.photo ? (
                      <div className="relative size-[68px] overflow-hidden sm:size-20 lg:hidden">
                        <Photo photo={{ src: item.photo, alt: item.name }} locale={locale} sizes="80px" decorative />
                      </div>
                    ) : (
                      <span className="numeral w-[68px] pt-1 text-sm text-accent/80 sm:w-20 lg:hidden">{String(i + 1).padStart(2, "0")}</span>
                    )}
                    <span className="numeral hidden pt-2 text-sm text-accent/80 lg:block">{String(i + 1).padStart(2, "0")}</span>

                    <div className="min-w-0">
                      <div className="flex items-baseline gap-3">
                        <h3 className="display text-[1.3rem] leading-tight sm:text-[1.55rem]">{item.name}</h3>
                        <span className="leader hidden sm:block" aria-hidden />
                        <p className="ml-auto shrink-0 text-right font-display text-[1.15rem] whitespace-nowrap text-accent sm:ml-0 sm:text-[1.3rem]">
                          {item.price != null ? item.priceLabel : ""}
                          {item.priceNote && <span className="ml-1.5 font-body text-xs tracking-wide text-paper/50">/ {item.priceNote}</span>}
                        </p>
                      </div>
                      <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-paper/65">{item.description}</p>
                      {(item.tags.length > 0 || pairing) && (
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-paper/55">
                          {item.tags.includes("signature") && (
                            <span className="eyebrow flex items-center gap-1.5 text-accent">
                              <span className="size-1.5 rotate-45 bg-accent" aria-hidden />
                              {strings.signature}
                            </span>
                          )}
                          {diets
                            .filter((d) => item.tags.includes(d.id))
                            .map((d) => (
                              <span key={d.id} title={d.label} className="rounded-full border border-paper/20 px-2 py-0.5 text-[11px] tracking-wide">
                                <span aria-hidden>{d.short}</span>
                                <span className="sr-only">{d.label}</span>
                              </span>
                            ))}
                          {pairing && (
                            <button type="button" onClick={() => goTo(pairing.id)} className="group/p flex items-center gap-2 text-left text-paper/70 hover:text-paper">
                              <IconGlass size={14} className="text-accent" />
                              <span>
                                {strings.pairing}: <span className="link-line">{pairing.name}</span>
                                {pairing.price != null && <span className="text-paper/60"> · {pairing.priceLabel}</span>}
                              </span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => selection.toggle(item.id)}
                      aria-pressed={selected}
                      aria-label={`${selected ? strings.removeFromSelection : strings.addToSelection}: ${item.name}`}
                      title={selected ? strings.removeFromSelection : strings.addToSelection}
                      className={cn(
                        "mt-0.5 grid size-10 place-items-center self-start rounded-full border transition-all duration-500",
                        selected ? "border-accent bg-accent text-ink" : "border-paper/20 text-paper/70 hover:border-accent hover:text-accent",
                      )}
                    >
                      {selected ? <IconCheck size={16} /> : <IconPlus size={16} />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Vista previa (escritorio) */}
        <div className="hidden lg:col-span-5 lg:block">
          <div className="sticky top-[calc(var(--header-h)+2rem)]">
            <div className="grain relative aspect-[4/5] overflow-hidden bg-graphite">
              {previewPhotos.map((p) => (
                <div key={p} className={cn("absolute inset-0 transition-opacity duration-700 ease-[var(--ease-cine)]", p === shownPhoto ? "opacity-100" : "opacity-0")}>
                  <Photo photo={{ src: p, alt: "" }} locale={locale} sizes="(min-width: 1440px) 560px, 38vw" decorative className={cn("transition-transform duration-[2000ms] ease-[var(--ease-cine)]", p === shownPhoto ? "scale-100" : "scale-105")} />
                </div>
              ))}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent p-7 pt-20">
                <p className="eyebrow text-accent">{current?.label}</p>
                <p className="display mt-2 text-2xl">{hoveredItem && hoveredItem.category === cat ? hoveredItem.name : current?.label}</p>
              </div>
            </div>
            <p className="mt-4 text-xs text-paper/60">{current ? strings.itemsCount.replace("{n}", String(current.count)) : ""}</p>
          </div>
        </div>
      </div>

      {/* Menú degustación */}
      {tasting && (
        <div data-reveal className="mt-16 grid gap-8 border border-accent/35 p-7 sm:p-10 md:mt-20 md:grid-cols-12 md:items-center">
          <div className="md:col-span-7">
            <p className="eyebrow text-accent">{tasting.title}</p>
            <p className="display mt-4 text-[clamp(1.6rem,2.6vw,2.4rem)] leading-tight">{tasting.description}</p>
          </div>
          <div className="flex flex-col gap-6 md:col-span-5 md:items-end md:text-right">
            <div>
              <p className="font-display text-4xl text-accent">{tasting.price}</p>
              <p className="mt-1 text-sm text-paper/60">
                {tasting.note}
                {tasting.pairingPrice && ` · ${strings.tastingPairing} + ${tasting.pairingPrice}`}
              </p>
            </div>
            <button type="button" onClick={prefillTasting} className="btn btn-line text-paper">
              <span>{strings.tastingCta}</span>
              <IconArrowRight size={16} className="btn-arrow" />
            </button>
          </div>
        </div>
      )}

      <div className="mt-10 flex flex-col gap-4 text-sm text-paper/55 sm:flex-row sm:items-center sm:justify-between">
        <p>{footnote}</p>
        <a href={fullMenuHref} className="flex items-center gap-2 text-paper/85 hover:text-paper">
          <span className="link-line">{strings.fullMenu}</span>
          <IconArrowUpRight size={15} />
        </a>
      </div>
    </div>
  );
}
