'use server';

import { cartLinesSchema, checkoutCustomerSchema } from '@rifad/validators';
import { calculateTotals } from '@/config/checkout';
import { getCatalog } from '@/server/catalog';
import { addOrder } from '@/server/database';
import { getCurrentUser } from '@/server/session';
import {
  toCheckoutErrorCode,
  type CheckoutField,
  type Order,
  type OrderLine,
  type PlaceOrderResult,
} from './types';

const fields: readonly CheckoutField[] = ['fullName', 'phone', 'city', 'address', 'payment'];

function newOrderId() {
  const day = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  return `RF-${day}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
}

/**
 * ينشئ الطلب على السيرفر: يتحقق من المدخلات، ويتأكد من تسجيل الدخول،
 * ويعيد حساب الأسعار والمجاميع من الكتالوج (لا يصدّق أي سعر قادم من المتصفح)،
 * ثم يحفظه في قاعدة البيانات.
 */
export async function placeOrderAction(input: {
  lines: unknown;
  customer: unknown;
}): Promise<PlaceOrderResult> {
  const customer = checkoutCustomerSchema.safeParse(input.customer);
  if (!customer.success) {
    const fieldErrors: Partial<Record<CheckoutField, ReturnType<typeof toCheckoutErrorCode>>> = {};
    for (const issue of customer.error.issues) {
      const key = issue.path[0];
      const field = fields.find((item) => item === key);
      if (field && !fieldErrors[field]) fieldErrors[field] = toCheckoutErrorCode(issue.message);
    }
    return { ok: false, fieldErrors };
  }

  const parsedLines = cartLinesSchema.safeParse(input.lines);
  if (!parsedLines.success) {
    return { ok: false, error: toCheckoutErrorCode(parsedLines.error.issues[0]?.message) };
  }

  let user: Awaited<ReturnType<typeof getCurrentUser>>;
  try {
    user = await getCurrentUser();
  } catch {
    return { ok: false, error: 'unavailable' };
  }
  if (!user) return { ok: false, error: 'unauthenticated' };

  // دمج السطور المكررة وإعادة التسعير من الكتالوج
  const quantities = new Map<string, number>();
  for (const line of parsedLines.data) {
    quantities.set(line.slug, Math.min((quantities.get(line.slug) ?? 0) + line.quantity, 99));
  }

  const products = await getCatalog();
  const lines: OrderLine[] = [];
  for (const [slug, quantity] of quantities) {
    const product = products.find((item) => item.slug === slug);
    if (!product) return { ok: false, error: 'invalid' };
    lines.push({
      slug,
      name: product.name,
      unitPrice: product.price,
      quantity,
      lineTotal: product.price * quantity,
    });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);

  const order: Order = {
    id: newOrderId(),
    createdAt: new Date().toISOString(),
    customer: {
      fullName: customer.data.fullName,
      email: user.email,
      phone: customer.data.phone,
      city: customer.data.city,
      address: customer.data.address,
    },
    payment: customer.data.payment,
    lines,
    ...calculateTotals(subtotal),
  };

  try {
    await addOrder({
      id: order.id,
      createdAt: order.createdAt,
      userId: user.id,
      customerName: order.customer.fullName,
      email: order.customer.email,
      phone: order.customer.phone,
      city: order.customer.city,
      address: order.customer.address,
      payment: order.payment,
      subtotal: order.subtotal,
      shipping: order.shipping,
      total: order.total,
      items: order.lines.map((line) => ({
        slug: line.slug,
        nameAr: line.name.ar,
        nameEn: line.name.en,
        unitPrice: line.unitPrice,
        quantity: line.quantity,
        lineTotal: line.lineTotal,
      })),
    });
  } catch {
    return { ok: false, error: 'unavailable' };
  }

  return { ok: true, order };
}
