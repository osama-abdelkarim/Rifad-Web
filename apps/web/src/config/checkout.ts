/** إعدادات الفاتورة. عدّل القيم هنا فقط. الأسعار بنفس عملة config/site (ج.م). */
export const checkoutConfig = {
  /** رسوم الشحن الثابتة. */
  shippingFee: 60,
  /** الشحن مجاني لو المجموع الفرعي وصل لهذا الحد. */
  freeShippingThreshold: 5000,
} as const;

export function calculateTotals(subtotal: number) {
  const shipping =
    subtotal === 0 || subtotal >= checkoutConfig.freeShippingThreshold
      ? 0
      : checkoutConfig.shippingFee;
  return { subtotal, shipping, total: subtotal + shipping };
}
