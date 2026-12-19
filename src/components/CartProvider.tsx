"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  key: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  options: Record<string, string>;
  swatch?: string;
  qty: number;
  design?: string | null;
};

type CartCtx = {
  items: CartItem[];
  ready: boolean;
  count: number;
  subtotal: number;
  add: (item: Omit<CartItem, "key">) => boolean;
  remove: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const STORE = "bsmti_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  const persist = useCallback((next: CartItem[]) => {
    try {
      localStorage.setItem(STORE, JSON.stringify(next));
      return true;
    } catch {
      return false;
    }
  }, []);

  const add = useCallback(
    (item: Omit<CartItem, "key">) => {
      const key = `${item.productId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const next = [...items, { ...item, key }];
      if (!persist(next)) return false;
      setItems(next);
      return true;
    },
    [items, persist],
  );

  const remove = useCallback(
    (key: string) => {
      const next = items.filter((i) => i.key !== key);
      persist(next);
      setItems(next);
    },
    [items, persist],
  );

  const setQty = useCallback(
    (key: string, qty: number) => {
      const next = items.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(100, qty)) } : i));
      persist(next);
      setItems(next);
    },
    [items, persist],
  );

  const clear = useCallback(() => {
    persist([]);
    setItems([]);
  }, [persist]);

  const value = useMemo<CartCtx>(
    () => ({
      items,
      ready,
      count: items.reduce((s, i) => s + i.qty, 0),
      subtotal: items.reduce((s, i) => s + i.qty * i.price, 0),
      add,
      remove,
      setQty,
      clear,
    }),
    [items, ready, add, remove, setQty, clear],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("CartProvider missing");
  return c;
}
