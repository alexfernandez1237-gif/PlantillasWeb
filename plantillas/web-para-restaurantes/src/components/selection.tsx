"use client";

/**
 * "Tu selección": el visitante marca platos de la carta, ve un total estimado,
 * los comparte con un enlace o los suma a su solicitud de reserva.
 * Se guarda en el navegador (localStorage); no es un carrito ni un pedido.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { IconBookmark, IconClose, IconShare } from "./icons";

export interface ClientItem {
  id: string;
  category: string;
  categoryLabel: string;
  name: string;
  description: string;
  price: number | null;
  priceLabel: string;
  priceNote: string;
  photo?: string;
  tags: string[];
  pairing?: string;
}

export interface SelectionStrings {
  selection: string;
  empty: string;
  estimate: string;
  estimateNote: string;
  attach: string;
  share: string;
  copied: string;
  clear: string;
  close: string;
  shared: string;
  remove: string;
  messageTitle: string;
}

interface Ctx {
  ids: string[];
  items: Record<string, ClientItem>;
  has: (id: string) => boolean;
  toggle: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  openDrawer: () => void;
  attached: boolean;
  setAttached: (v: boolean) => void;
  /** Líneas de texto para mensajes ("- Plato ($ 10.000)"). */
  lines: () => string[];
}

const SelectionContext = createContext<Ctx | null>(null);

export function useSelection(): Ctx {
  const ctx = useContext(SelectionContext);
  if (!ctx) throw new Error("useSelection fuera de SelectionProvider");
  return ctx;
}

export function useOptionalSelection(): Ctx | null {
  return useContext(SelectionContext);
}

export function SelectionProvider({
  storageKey,
  items,
  strings,
  formatTotal,
  children,
}: {
  storageKey: string;
  items: ClientItem[];
  strings: SelectionStrings;
  formatTotal: { locale: string; currency: string };
  children: ReactNode;
}) {
  const byId = useMemo(() => Object.fromEntries(items.map((i) => [i.id, i])), [items]);
  const [ids, setIds] = useState<string[]>([]);
  const [attached, setAttached] = useState(false);
  const [open, setOpen] = useState(false);
  const [sharedNotice, setSharedNotice] = useState(false);
  const [copied, setCopied] = useState(false);
  const [covered, setCovered] = useState(false);
  const loaded = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Carga inicial: enlace compartido (?seleccion=a,b) o lo guardado en el navegador.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shared = params.get("seleccion") ?? params.get("selection");
    let initial: string[] = [];
    if (shared) {
      initial = shared.split(",").filter((id) => byId[id]);
      params.delete("seleccion");
      params.delete("selection");
      const qs = params.toString();
      window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`);
      if (initial.length) {
        setSharedNotice(true);
        setOpen(true);
      }
    } else {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
        if (Array.isArray(saved)) initial = saved.filter((id: unknown) => typeof id === "string" && byId[id as string]);
      } catch {
        initial = [];
      }
    }
    setIds(initial);
    loaded.current = true;
  }, [byId, storageKey]);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(ids));
    } catch {
      /* almacenamiento no disponible */
    }
    if (!ids.length) setAttached(false);
  }, [ids, storageKey]);

  // El botón flotante se oculta sobre el formulario de reservas y el pie, para no tapar nada.
  useEffect(() => {
    const targets = [document.getElementById("reservas"), document.querySelector("footer")].filter(Boolean) as Element[];
    const inView = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
        setCovered(inView.size > 0);
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const toggle = useCallback((id: string) => setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id])), []);
  const remove = useCallback((id: string) => setIds((cur) => cur.filter((x) => x !== id)), []);
  const clear = useCallback(() => setIds([]), []);
  const has = useCallback((id: string) => ids.includes(id), [ids]);

  const lines = useCallback(
    () => ids.map((id) => byId[id]).filter(Boolean).map((i) => `- ${i.name}${i.price != null ? ` (${i.priceLabel})` : ""}`),
    [ids, byId],
  );

  const total = ids.reduce((sum, id) => sum + (byId[id]?.price ?? 0), 0);
  const totalLabel = new Intl.NumberFormat(formatTotal.locale, {
    style: "currency",
    currency: formatTotal.currency,
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  }).format(total);

  async function share() {
    const url = new URL(window.location.href);
    url.search = `?seleccion=${ids.join(",")}`;
    url.hash = "carta";
    const data = { title: strings.selection, text: `${strings.messageTitle}:\n${lines().join("\n")}`, url: url.toString() };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      /* el usuario canceló */
    }
  }

  const ctx: Ctx = {
    ids,
    items: byId,
    has,
    toggle,
    remove,
    clear,
    openDrawer: () => {
      setSharedNotice(false);
      setOpen(true);
    },
    attached,
    setAttached,
    lines,
  };

  return (
    <SelectionContext.Provider value={ctx}>
      {children}

      {/* Botón flotante */}
      <button
        type="button"
        onClick={ctx.openDrawer}
        aria-hidden={ids.length === 0 || covered}
        tabIndex={ids.length === 0 || covered ? -1 : 0}
        className={`print-hidden fixed right-4 bottom-[5.5rem] z-40 flex items-center gap-3 rounded-full border border-accent/50 bg-ink/90 py-2.5 pr-5 pl-3 text-paper shadow-[0_18px_40px_-12px_rgba(0,0,0,.6)] backdrop-blur-md transition-all duration-500 ease-[var(--ease-cine)] md:right-8 md:bottom-8 ${
          ids.length && !covered ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
        }`}
      >
        <span className="grid size-8 place-items-center rounded-full bg-accent text-ink">
          <IconBookmark size={15} />
        </span>
        <span className="text-[13px] tracking-wide">
          {strings.selection} <span className="text-accent">· {ids.length}</span>
        </span>
      </button>

      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
        aria-labelledby="selection-title"
        className="m-0 ml-auto h-dvh max-h-none w-[min(100vw,27rem)] max-w-none border-l border-paper/10 bg-graphite p-0 text-paper backdrop:bg-ink/60 backdrop:backdrop-blur-[2px]"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-paper/10 px-6 py-5">
            <h2 id="selection-title" className="display text-2xl">
              {strings.selection} <span className="numeral text-accent">{ids.length}</span>
            </h2>
            <button type="button" onClick={() => setOpen(false)} className="-m-2 p-2 text-paper/70 hover:text-paper" aria-label={strings.close}>
              <IconClose size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5">
            {sharedNotice && <p className="mb-5 border-l border-accent/70 pl-4 text-sm text-paper/80">{strings.shared}</p>}
            {ids.length === 0 ? (
              <p className="text-[15px] leading-relaxed text-paper/70">{strings.empty}</p>
            ) : (
              <ul className="divide-y divide-paper/10">
                {ids.map((id) => {
                  const item = byId[id];
                  if (!item) return null;
                  return (
                    <li key={id} className="flex items-start justify-between gap-4 py-4">
                      <div>
                        <p className="eyebrow text-paper/50">{item.categoryLabel}</p>
                        <p className="mt-1.5 font-display text-lg leading-snug">{item.name}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="text-sm text-accent">{item.price != null ? item.priceLabel : ""}</span>
                        <button
                          type="button"
                          onClick={() => remove(id)}
                          className="p-1 text-paper/50 hover:text-paper"
                          aria-label={`${strings.remove}: ${item.name}`}
                        >
                          <IconClose size={16} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {ids.length > 0 && (
            <div className="border-t border-paper/10 px-6 py-6">
              <div className="flex items-baseline justify-between">
                <span className="eyebrow text-paper/60">{strings.estimate}</span>
                <span className="font-display text-2xl text-accent">{totalLabel}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-paper/50">{strings.estimateNote}</p>
              <div className="mt-6 grid gap-3">
                <button
                  type="button"
                  className="btn btn-accent w-full"
                  onClick={() => {
                    setAttached(true);
                    setOpen(false);
                    document.getElementById("reservas")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  <span>{strings.attach}</span>
                </button>
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" className="btn btn-line text-paper" onClick={share}>
                    <IconShare size={15} />
                    <span>{copied ? strings.copied : strings.share}</span>
                  </button>
                  <button type="button" className="btn btn-line text-paper" onClick={clear}>
                    <span>{strings.clear}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </dialog>
    </SelectionContext.Provider>
  );
}
