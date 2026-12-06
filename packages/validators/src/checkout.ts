import { z } from 'zod';

export const paymentMethods = ['cod', 'cardOnDelivery'] as const;
export type PaymentMethod = (typeof paymentMethods)[number];

/** بيانات الشحن. رسائل الأخطاء أكواد تُترجم في الواجهة (checkout.errors). */
export const checkoutCustomerSchema = z.object({
  fullName: z.string().trim().min(3, 'nameShort').max(80, 'nameLong'),
  phone: z
    .string()
    .trim()
    .transform((value) => value.replace(/[\s-]/g, ''))
    .pipe(z.string().regex(/^\+?\d{8,15}$/, 'phone')),
  city: z.string().trim().min(2, 'cityRequired').max(60, 'cityRequired'),
  address: z.string().trim().min(8, 'addressShort').max(300, 'addressShort'),
  payment: z.enum(paymentMethods, 'invalid'),
});

export type CheckoutCustomerInput = z.infer<typeof checkoutCustomerSchema>;

/** سطور السلة المرسلة من المتصفح: slug وكمية فقط. الأسعار تُحسب على السيرفر. */
export const cartLinesSchema = z
  .array(
    z.object({
      slug: z.string().min(1).max(120),
      quantity: z.number().int().min(1).max(99),
    }),
  )
  .min(1, 'cartEmpty')
  .max(50, 'invalid');

export type CartLinesInput = z.infer<typeof cartLinesSchema>;
