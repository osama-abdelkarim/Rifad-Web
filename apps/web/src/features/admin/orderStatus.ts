export const orderStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const;

export type OrderStatus = (typeof orderStatuses)[number];

export const orderStatusLabels: Record<OrderStatus, { ar: string; en: string }> = {
  pending: { ar: 'قيد المراجعة', en: 'Pending' },
  confirmed: { ar: 'تم التأكيد', en: 'Confirmed' },
  shipped: { ar: 'تم الشحن', en: 'Shipped' },
  delivered: { ar: 'تم التسليم', en: 'Delivered' },
  cancelled: { ar: 'ملغي', en: 'Cancelled' },
};

export const orderStatusStyles: Record<OrderStatus, string> = {
  pending: 'bg-cream-200 text-burgundy-900',
  confirmed: 'bg-emerald-50 text-emerald-800',
  shipped: 'bg-sky-50 text-sky-800',
  delivered: 'bg-emerald-100 text-emerald-900',
  cancelled: 'bg-rose-50 text-rose-800',
};

export function isOrderStatus(value: string): value is OrderStatus {
  return (orderStatuses as readonly string[]).includes(value);
}
