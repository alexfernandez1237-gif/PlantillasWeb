"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { z } from "zod";
import type { LicenseId } from "@/data/licenses";
import { cartItemSchema, MAX_CART_LINES, priceCart, type CartItem, type PricedLine } from "@/lib/cart";

const STORAGE_KEY = "plinto.cart.v1";
const storedCartSchema = z.array(cartItemSchema).max(MAX_CART_LINES);

interface CartApi {
  items: CartItem[];
  lines: PricedLine[];
  total: number;
  count: number;
  ready: boolean;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (item: CartItem, opts?: { openDrawer?: boolean }) => void;
  remove: (slug: string) => void;
  setLicense: (slug: string, license: LicenseId) => void;
  has: (slug: string) => CartItem | undefined;
  clear: () => void;
}

const CartContext = createContext<CartApi | null>(null);

function read(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = storedCartSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setItems(read());
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setItems(read());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable (private mode): cart still works for this session */
    }
  }, [items, ready]);

  const add = useCallback((item: CartItem, opts?: { openDrawer?: boolean }) => {
    // One license per product: adding the same product again switches its license.
    setItems((cur) => [...cur.filter((i) => i.slug !== item.slug), item].slice(-MAX_CART_LINES));
    if (opts?.openDrawer !== false) setIsOpen(true);
  }, []);
  const remove = useCallback((slug: string) => setItems((cur) => cur.filter((i) => i.slug !== slug)), []);
  const setLicense = useCallback(
    (slug: string, license: LicenseId) => setItems((cur) => cur.map((i) => (i.slug === slug ? { ...i, license } : i))),
    [],
  );
  const clear = useCallback(() => setItems([]), []);
  const has = useCallback((slug: string) => items.find((i) => i.slug === slug), [items]);

  const value = useMemo<CartApi>(() => {
    const { lines, total } = priceCart(items);
    return {
      items,
      lines,
      total,
      count: lines.length,
      ready,
      isOpen,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      add,
      remove,
      setLicense,
      has,
      clear,
    };
  }, [items, ready, isOpen, add, remove, setLicense, has, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartApi {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
