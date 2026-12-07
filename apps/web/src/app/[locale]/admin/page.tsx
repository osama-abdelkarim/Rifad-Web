import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { createServiceRoleSupabase } from '@rifad/supabase/service-role';
import { getCatalog } from '@/server/catalog';
import { Link, redirect } from '@/i18n/navigation';
import { toLocale, type Locale } from '@/i18n/routing';
import { getCurrentUser } from '@/server/session';

export const metadata: Metadata = {
  title: 'لوحة التحكم',
  robots: { index: false, follow: false },
};

type PageProps = { params: Promise<{ locale: string }> };

type OrderItem = {
  slug: string;
  name_ar: string;
  name_en: string;
  quantity: number;
  line_total: number | string;
};

type OrderRow = {
  id: string;
  created_at: string;
  customer_name: string;
  email: string;
  city: string;
  total: number | string;
  store_order_items: OrderItem[] | null;
};

const text = {
  ar: {
    title: 'لوحة التحكم',
    lead: 'ملخص المتجر وأحدث الطلبات.',
    todayOrders: 'طلبات اليوم',
    sales: 'مبيعات اليوم',
    customers: 'العملاء',
    products: 'المنتجات',
    orders: 'الطلبات',
    noOrders: 'لا توجد طلبات بعد',
    noOrdersHint: 'أول طلب يتم من المتجر سيظهر هنا بكل تفاصيله.',
    unavailable: 'تعذر تحميل البيانات',
    unavailableHint: 'حدث خطأ أثناء قراءة البيانات. أعد تحميل الصفحة بعد قليل.',
    order: 'الطلب',
    customer: 'العميل',
    items: 'المنتجات',
    total: 'الإجمالي',
    catalogue: 'منتجات الكتالوج',
  },
  en: {
    title: 'Dashboard',
    lead: 'Store summary and latest orders.',
    todayOrders: "Today's orders",
    sales: "Today's sales",
    customers: 'Customers',
    products: 'Products',
    orders: 'Orders',
    noOrders: 'No orders yet',
    noOrdersHint: 'The first order placed on the store will appear here with its details.',
    unavailable: 'Could not load the data',
    unavailableHint: 'Something went wrong while reading the data. Reload the page in a moment.',
    order: 'Order',
    customer: 'Customer',
    items: 'Items',
    total: 'Total',
    catalogue: 'Catalogue products',
  },
} as const;

/** بداية اليوم بتوقيت القاهرة كوقت UTC. */
function cairoDayStart(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  const wall = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour') % 24,
    get('minute'),
    get('second'),
  );
  const offset = wall - now.getTime();
  return Date.UTC(get('year'), get('month') - 1, get('day')) - offset;
}

function money(value: number, locale: Locale, currency: string) {
  const formatted = new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
    maximumFractionDigits: 2,
  }).format(value);
  return `${formatted} ${currency}`;
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-cream-50 p-5 ring-1 ring-cream-300">
      <p className="text-sm text-ink-700">{label}</p>
      <p className="mt-2 text-3xl font-bold text-burgundy-900">{value}</p>
    </div>
  );
}

/**
 * لوحة التحكم داخل المتجر: نفس حساب المتجر ونفس الجلسة.
 * غير المسجل يذهب لتسجيل الدخول، والمستخدم العادي لا يرى الصفحة إطلاقًا.
 */
export default async function Page({ params }: PageProps) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = text[locale];
  const catalogText = await getTranslations({ locale, namespace: 'catalog.product' });
  const currency = catalogText('currency');

  const user = await getCurrentUser().catch(() => null);
  if (!user) {
    redirect({ href: '/login', locale });
    return null;
  }

  const supabase = createServiceRoleSupabase();
  let role: string | null = null;
  try {
    const roleResult = await supabase
      .from('store_users')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();
    role = roleResult.error ? null : (roleResult.data?.role ?? null);
  } catch {
    role = null;
  }

  if (role !== 'admin') notFound();

  const products = await getCatalog();

  const [customers, orders] = await Promise.all([
    supabase.from('store_users').select('id', { count: 'exact', head: true }),
    supabase
      .from('store_orders')
      .select(
        'id, created_at, customer_name, email, phone, city, address, payment, subtotal, shipping, total, store_order_items(slug, name_ar, name_en, unit_price, quantity, line_total)',
      )
      .order('created_at', { ascending: false })
      .limit(100),
  ]);

  const loaded = !customers.error && !orders.error;
  const rows = (orders.data ?? []) as unknown as OrderRow[];
  const dayStart = cairoDayStart();
  const todays = rows.filter((row) => new Date(row.created_at).getTime() >= dayStart);
  const todaySales = todays.reduce((sum, row) => sum + Number(row.total), 0);

  const dateFormat = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Cairo',
  });

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12">
      <div>
        <h1 className="text-3xl font-bold text-burgundy-900">{t.title}</h1>
        <p className="mt-1 text-ink-700">
          {t.lead} {user.fullName}
        </p>
      </div>

      {loaded ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label={t.todayOrders} value={String(todays.length)} />
          <StatCard label={t.sales} value={money(todaySales, locale, currency)} />
          <StatCard label={t.customers} value={String(customers.count ?? 0)} />
          <StatCard label={t.products} value={String(products.length)} />
        </div>
      ) : (
        <div className="grid place-items-center rounded-3xl border border-dashed border-cream-300 bg-cream-50 px-6 py-16 text-center">
          <div>
            <h2 className="text-xl font-semibold text-burgundy-900">{t.unavailable}</h2>
            <p className="mt-2 max-w-md text-ink-700">{t.unavailableHint}</p>
          </div>
        </div>
      )}

      <section className="grid gap-4">
        <h2 className="text-xl font-semibold text-burgundy-900">{t.orders}</h2>
        {!loaded ? null : rows.length === 0 ? (
          <div className="grid place-items-center rounded-3xl border border-dashed border-cream-300 bg-cream-50 px-6 py-16 text-center">
            <div>
              <h2 className="text-xl font-semibold text-burgundy-900">{t.noOrders}</h2>
              <p className="mt-2 max-w-md text-ink-700">{t.noOrdersHint}</p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-3xl bg-cream-50 ring-1 ring-cream-300">
            <table className="w-full text-start text-sm">
              <thead className="text-ink-700">
                <tr>
                  <th className="p-4 text-start font-semibold">{t.order}</th>
                  <th className="p-4 text-start font-semibold">{t.customer}</th>
                  <th className="p-4 text-start font-semibold">{t.items}</th>
                  <th className="p-4 text-start font-semibold">{t.total}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-t border-cream-300 align-top">
                    <td className="p-4">
                      <Link
                        href={`/admin/orders/${row.id}`}
                        className="font-medium text-burgundy-900 underline decoration-cream-300 underline-offset-4 hover:decoration-burgundy-900"
                      >
                        {row.id}
                      </Link>
                      <p className="text-xs text-ink-500">
                        {dateFormat.format(new Date(row.created_at))}
                      </p>
                    </td>
                    <td className="p-4">
                      <p className="text-ink-900">{row.customer_name}</p>
                      <p className="text-xs text-ink-500">{row.email}</p>
                      <p className="text-xs text-ink-500">{row.city}</p>
                    </td>
                    <td className="p-4">
                      <ul className="grid gap-1">
                        {(row.store_order_items ?? []).map((item) => (
                          <li key={item.slug} className="text-ink-700">
                            {locale === 'ar' ? item.name_ar : item.name_en}
                            <span className="text-ink-500"> × {item.quantity}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="p-4 font-medium text-burgundy-900">
                      {money(Number(row.total), locale, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="grid gap-3">
        <h2 className="text-xl font-semibold text-burgundy-900">{t.catalogue}</h2>
        <ul className="grid gap-2 rounded-3xl bg-cream-50 p-5 ring-1 ring-cream-300 sm:grid-cols-2">
          {products.map((product) => (
            <li key={product.slug} className="flex items-center justify-between gap-3 text-sm">
              <span className="text-ink-900">{product.name[locale]}</span>
              <span className="text-ink-500">{money(product.price, locale, currency)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
