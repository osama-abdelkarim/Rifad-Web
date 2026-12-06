import type { Order } from './types';

const KEY = 'rifad-last-order';

/** آخر طلب يُحفظ في sessionStorage فقط (يختفي بإغلاق التبويب) لعرض الإيصال. */
export function saveLastOrder(order: Order) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(order));
  } catch {
    /* التخزين غير متاح */
  }
}

export function loadLastOrder(): Order | null {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Order> | null;
    if (
      !parsed ||
      typeof parsed.id !== 'string' ||
      !Array.isArray(parsed.lines) ||
      typeof parsed.total !== 'number' ||
      !parsed.customer
    ) {
      return null;
    }
    return parsed as Order;
  } catch {
    return null;
  }
}
