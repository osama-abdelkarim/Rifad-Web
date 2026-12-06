'use client';

import { useMemo } from 'react';
import { calculateTotals } from '@/config/checkout';
import type { ProductView } from '@/lib/catalog';
import { useCart } from './CartProvider';

export type DetailedLine = {
  product: ProductView;
  quantity: number;
  lineTotal: number;
};

/** يطابق سطور السلة مع الكتالوج (المنتجات غير الموجودة تُتجاهل) ويحسب المجاميع للعرض. */
export function useCartLines(catalog: ProductView[]) {
  const { lines, ready } = useCart();

  return useMemo(() => {
    const detailed: DetailedLine[] = [];
    for (const product of catalog) {
      const quantity = lines[product.slug];
      if (quantity) detailed.push({ product, quantity, lineTotal: product.price * quantity });
    }
    const subtotal = detailed.reduce((sum, line) => sum + line.lineTotal, 0);
    return { ready, lines: detailed, ...calculateTotals(subtotal) };
  }, [catalog, lines, ready]);
}
