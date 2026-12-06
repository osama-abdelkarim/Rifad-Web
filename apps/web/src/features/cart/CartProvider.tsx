'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

const STORAGE_KEY = 'rifad-cart';
const MAX_QTY = 99;

export type CartLines = Record<string, number>;

type CartContextValue = {
  /** سطور السلة: slug ← الكمية. */
  lines: CartLines;
  /** إجمالي عدد القطع. */
  count: number;
  /** false حتى تُقرأ السلة من المتصفح (لتفادي وميض "السلة فارغة"). */
  ready: boolean;
  add: (slug: string, qty?: number) => void;
  setQuantity: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue>({
  lines: {},
  count: 0,
  ready: false,
  add: () => {},
  setQuantity: () => {},
  remove: () => {},
  clear: () => {},
});

function readStorage(): CartLines {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== 'object') return {};
    const lines: CartLines = {};
    for (const [slug, qty] of Object.entries(parsed)) {
      if (typeof qty === 'number' && Number.isFinite(qty) && qty > 0) {
        lines[slug] = Math.min(Math.floor(qty), MAX_QTY);
      }
    }
    return lines;
  } catch {
    return {};
  }
}

/**
 * سلة محفوظة في المتصفح (slug ← كمية فقط). الأسعار لا تُخزَّن هنا:
 * تُقرأ من الكتالوج وتُعاد حسابها على السيرفر عند إنشاء الطلب.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLines>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLines(readStorage());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* التخزين غير متاح: نكمل بدون حفظ */
    }
  }, [lines, ready]);

  const add = useCallback((slug: string, qty = 1) => {
    setLines((current) => ({
      ...current,
      [slug]: Math.min((current[slug] ?? 0) + Math.max(1, qty), MAX_QTY),
    }));
  }, []);

  const setQuantity = useCallback((slug: string, qty: number) => {
    setLines((current) => {
      if (!(slug in current)) return current;
      return { ...current, [slug]: Math.min(Math.max(1, Math.floor(qty)), MAX_QTY) };
    });
  }, []);

  const remove = useCallback((slug: string) => {
    setLines((current) => {
      const { [slug]: _removed, ...rest } = current;
      return rest;
    });
  }, []);

  const clear = useCallback(() => setLines({}), []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: Object.values(lines).reduce((sum, qty) => sum + qty, 0),
      ready,
      add,
      setQuantity,
      remove,
      clear,
    }),
    [lines, ready, add, setQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
