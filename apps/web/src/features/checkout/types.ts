import type { Localized } from '@/config/products';

export type PaymentMethod = 'cod' | 'cardOnDelivery';

/** أكواد الأخطاء. لازم تطابق مفاتيح checkout.errors في messages. */
export type CheckoutErrorCode =
  | 'invalid'
  | 'nameShort'
  | 'nameLong'
  | 'phone'
  | 'cityRequired'
  | 'addressShort'
  | 'cartEmpty'
  | 'unauthenticated'
  | 'unavailable';

export type CheckoutField = 'fullName' | 'phone' | 'city' | 'address' | 'payment';

export type OrderLine = {
  slug: string;
  name: Localized;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

export type Order = {
  id: string;
  /** ISO 8601 */
  createdAt: string;
  customer: {
    fullName: string;
    email: string;
    phone: string;
    city: string;
    address: string;
  };
  payment: PaymentMethod;
  lines: OrderLine[];
  subtotal: number;
  shipping: number;
  total: number;
};

export type PlaceOrderResult =
  | { ok: true; order: Order }
  | {
      ok: false;
      error?: CheckoutErrorCode;
      fieldErrors?: Partial<Record<CheckoutField, CheckoutErrorCode>>;
    };

const codes: readonly CheckoutErrorCode[] = [
  'invalid',
  'nameShort',
  'nameLong',
  'phone',
  'cityRequired',
  'addressShort',
  'cartEmpty',
  'unauthenticated',
  'unavailable',
];

export function toCheckoutErrorCode(value: unknown): CheckoutErrorCode {
  return codes.includes(value as CheckoutErrorCode) ? (value as CheckoutErrorCode) : 'invalid';
}
