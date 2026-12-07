import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { createServiceRoleSupabase } from '@rifad/supabase/service-role';
import {
  isOrderStatus,
  orderStatusLabels,
  orderStatusStyles,
  orderStatuses,
} from '@/features/admin/orderStatus';
import { Link } from '@/i18n/navigation';
import { toLocale, type Locale } from '@/i18n/routing';
import { requireAdmin } from '@/server/admin';
import { deleteOrderAction, updateOrderStatusAction } from '../../actions';

export const metadata: Metadata = {
  title: 'تفاصيل الطلب',
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

type ItemRow = {
  slug: string;
  name_ar: string;
  name_en: string;
  unit_price: number | string;
  quantity: number;
  line_total: number | string;
};

type OrderDetail = {
  id: string;
  created_at: string;
  customer_name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  payment: string;
  subtotal: number | string;
  shipping: number | string;
  total: number | string;
  status: string | null;
  store_order_items: ItemRow[] | null;
};

const text = {
  ar: {
    back: 'رجوع إلى الطلبات',
    title: 'تفاصيل الطلب',
    orderId: 'رقم الطلب',
    date: 'التاريخ والوقت',
    customer: 'بيانات العميل',
    name: 'الاسم',
    email: 'البريد الإلكتروني',
    phone: 'رقم الهاتف',
    city: 'المدينة',
    address: 'العنوان',
    payment: 'طريقة الدفع',
    items: 'المنتجات',
    item: 'المنتج',
    unitPrice: 'سعر الوحدة',
    quantity: 'الكمية',
    lineTotal: 'الإجمالي',
    subtotal: 'المجموع الفرعي',
    shipping: 'الشحن',
    total: 'الإجمالي النهائي',
    notFound: 'لا يوجد طلب بهذا الرقم.',
    status: 'حالة الطلب',
    statusHint: 'اختر الحالة ثم اضغط حفظ.',
    save: 'حفظ الحالة',
    saved: 'تم تحديث حالة الطلب.',
    danger: 'حذف الطلب',
    dangerHint: 'الحذف نهائي ولا يمكن التراجع عنه.',
    delete: 'تأكيد الحذف',
  },
  en: {
    back: 'Back to orders',
    title: 'Order details',
    orderId: 'Order number',
    date: 'Date and time',
    customer: 'Customer',
    name: 'Name',
    email: 'Email',
    phone: 'Phone',
    city: 'City',
    address: 'Address',
    payment: 'Payment method',
    items: 'Items',
    item: 'Item',
    unitPrice: 'Unit price',
    quantity: 'Qty',
    lineTotal: 'Line total',
    subtotal: 'Subtotal',
    shipping: 'Shipping',
    total: 'Total',
    notFound: 'No order with that number.',
    status: 'Order status',
    statusHint: 'Pick a status, then save.',
    save: 'Save status',
    saved: 'Order status updated.',
    danger: 'Delete order',
    dangerHint: 'Deletion is permanent and cannot be undone.',
    delete: 'Confirm delete',
  },
} as const;

const paymentLabels: Record<string, { ar: string; en: string }> = {
  cod: { ar: 'الدفع عند الاستلام', en: 'Cash on delivery' },
  card: { ar: 'بطاقة عند الاستلام', en: 'Card on delivery' },
};

function money(value: number, locale: Locale, currency: string) {
  const formatted = new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
    maximumFractionDigits: 2,
  }).format(value);
  return `${formatted} ${currency}`;
}

/** تفاصيل طلب واحد مع تعديل حالته وحذفه. */
export default async function Page({ params }: PageProps) {
  const { locale: rawLocale, id } = await params;
  const locale = toLocale(rawLocale);
  setRequestLocale(locale);
  const t = text[locale];
  const catalogText = await getTranslations({ locale, namespace: 'catalog.product' });
  const currency = catalogText('currency');

  await requireAdmin(locale);

  const supabase = createServiceRoleSupabase();
  const { data, error } = await supabase
    .from('store_orders')
    .select(
      'id, created_at, customer_name, email, phone, city, address, payment, subtotal, shipping, total, status, store_order_items(slug, name_ar, name_en, unit_price, quantity, line_total)',
    )
    .eq('id', id)
    .maybeSingle();

  if (error || !data) notFound();
  const order = data as unknown as OrderDetail;
  const status = order.status && isOrderStatus(order.status) ? order.status : 'pending';

  const dateFormat = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'Africa/Cairo',
  });

  const rows: { label: string; value: string }[] = [
    { label: t.orderId, value: order.id },
    { label: t.date, value: dateFormat.format(new Date(order.created_at)) },
    { label: t.name, value: order.customer_name },
    { label: t.email, value: order.email },
    { label: t.phone, value: order.phone },
    { label: t.city, value: order.city },
    { label: t.address, value: order.address },
    { label: t.payment, value: paymentLabels[order.payment]?.[locale] ?? order.payment },
  ];

  return (
    <div className="mx-auto grid max-w-4xl gap-8 px-4 py-12">
      <div className="grid gap-2">
        <Link
          href="/admin/orders"
          className="text-sm text-ink-500 underline decoration-cream-300 underline-offset-4 hover:text-burgundy-900"
        >
          {t.back}
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold text-burgundy-900">{t.title}</h1>
          <span
            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${orderStatusStyles[status]}`}
          >
            {orderStatusLabels[status][locale]}
          </span>
        </div>
        <p className="text-ink-700">{order.id}</p>
      </div>

      <section className="grid gap-3 rounded-3xl bg-cream-50 p-6 ring-1 ring-cream-300">
        <h2 className="text-lg font-semibold text-burgundy-900">{t.status}</h2>
        <p className="text-sm text-ink-700">{t.statusHint}</p>
        <form action={updateOrderStatusAction} className="flex flex-wrap items-center gap-3">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="id" value={order.id} />
          <select
            name="status"
            defaultValue={status}
            className="h-11 rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm text-ink-900 outline-none focus:border-burgundy-700 focus:ring-4 focus:ring-burgundy-100"
          >
            {orderStatuses.map((option) => (
              <option key={option} value={option}>
                {orderStatusLabels[option][locale]}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="h-11 rounded-xl bg-burgundy-900 px-5 text-sm font-semibold text-cream-50"
          >
            {t.save}
          </button>
        </form>
      </section>

      <section className="grid gap-3 rounded-3xl bg-cream-50 p-6 ring-1 ring-cream-300">
        <h2 className="text-lg font-semibold text-burgundy-900">{t.customer}</h2>
        <dl className="grid gap-2 sm:grid-cols-2">
          {rows.map((row) => (
            <div key={row.label} className="grid gap-0.5">
              <dt className="text-xs text-ink-500">{row.label}</dt>
              <dd className="text-sm text-ink-900">{row.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="grid gap-3">
        <h2 className="text-lg font-semibold text-burgundy-900">{t.items}</h2>
        <div className="overflow-x-auto rounded-3xl bg-cream-50 ring-1 ring-cream-300">
          <table className="w-full text-start text-sm">
            <thead className="text-ink-700">
              <tr>
                <th className="p-4 text-start font-semibold">{t.item}</th>
                <th className="p-4 text-start font-semibold">{t.unitPrice}</th>
                <th className="p-4 text-start font-semibold">{t.quantity}</th>
                <th className="p-4 text-start font-semibold">{t.lineTotal}</th>
              </tr>
            </thead>
            <tbody>
              {(order.store_order_items ?? []).map((item) => (
                <tr key={item.slug} className="border-t border-cream-300">
                  <td className="p-4 text-ink-900">
                    {locale === 'ar' ? item.name_ar : item.name_en}
                  </td>
                  <td className="p-4 text-ink-700">
                    {money(Number(item.unit_price), locale, currency)}
                  </td>
                  <td className="p-4 text-ink-700">{item.quantity}</td>
                  <td className="p-4 text-ink-900">
                    {money(Number(item.line_total), locale, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-2 rounded-3xl bg-cream-50 p-6 ring-1 ring-cream-300">
        <div className="flex items-center justify-between text-sm text-ink-700">
          <span>{t.subtotal}</span>
          <span>{money(Number(order.subtotal), locale, currency)}</span>
        </div>
        <div className="flex items-center justify-between text-sm text-ink-700">
          <span>{t.shipping}</span>
          <span>{money(Number(order.shipping), locale, currency)}</span>
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-cream-300 pt-3 text-base font-semibold text-burgundy-900">
          <span>{t.total}</span>
          <span>{money(Number(order.total), locale, currency)}</span>
        </div>
      </section>

      <details className="rounded-3xl bg-cream-50 p-6 ring-1 ring-cream-300">
        <summary className="cursor-pointer text-sm font-semibold text-rose-700">{t.danger}</summary>
        <p className="mt-3 text-sm text-ink-700">{t.dangerHint}</p>
        <form action={deleteOrderAction} className="mt-3">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="id" value={order.id} />
          <button
            type="submit"
            className="h-11 rounded-xl bg-rose-700 px-5 text-sm font-semibold text-white"
          >
            {t.delete}
          </button>
        </form>
      </details>
    </div>
  );
}
