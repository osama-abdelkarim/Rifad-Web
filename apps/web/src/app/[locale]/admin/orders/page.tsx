import type { Metadata } from 'next';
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

export const metadata: Metadata = {
  title: 'إدارة الطلبات',
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string; q?: string; deleted?: string }>;
};

type OrderItem = { slug: string; name_ar: string; name_en: string; quantity: number };

type OrderRow = {
  id: string;
  created_at: string;
  customer_name: string;
  email: string;
  city: string;
  total: number | string;
  status: string | null;
  store_order_items: OrderItem[] | null;
};

const text = {
  ar: {
    title: 'إدارة الطلبات',
    lead: 'كل طلبات المتجر، مع البحث والتصفية وتغيير حالة الطلب.',
    all: 'الكل',
    search: 'ابحث برقم الطلب أو اسم العميل أو البريد',
    searchButton: 'بحث',
    clear: 'مسح',
    empty: 'لا توجد طلبات مطابقة',
    emptyHint: 'جرّب تغيير البحث أو التصفية.',
    order: 'الطلب',
    customer: 'العميل',
    items: 'المنتجات',
    total: 'الإجمالي',
    status: 'الحالة',
    open: 'عرض',
    deleted: 'تم حذف الطلب.',
    unavailable: 'تعذر تحميل الطلبات',
    unavailableHint: 'حدث خطأ أثناء قراءة البيانات. أعد تحميل الصفحة بعد قليل.',
  },
  en: {
    title: 'Order management',
    lead: 'Every order in the store, with search, filtering and status updates.',
    all: 'All',
    search: 'Search by order number, customer name or email',
    searchButton: 'Search',
    clear: 'Clear',
    empty: 'No matching orders',
    emptyHint: 'Try a different search or filter.',
    order: 'Order',
    customer: 'Customer',
    items: 'Items',
    total: 'Total',
    status: 'Status',
    open: 'View',
    deleted: 'The order was deleted.',
    unavailable: 'Could not load orders',
    unavailableHint: 'Something went wrong while reading the data. Reload the page in a moment.',
  },
} as const;

function money(value: number, locale: Locale, currency: string) {
  const formatted = new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
    maximumFractionDigits: 2,
  }).format(value);
  return `${formatted} ${currency}`;
}

export default async function Page({ params, searchParams }: PageProps) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = text[locale];
  const catalogText = await getTranslations({ locale, namespace: 'catalog.product' });
  const currency = catalogText('currency');

  const query = await searchParams;
  const statusFilter = query.status && isOrderStatus(query.status) ? query.status : null;
  const search = (query.q ?? '').trim().slice(0, 80);

  const supabase = createServiceRoleSupabase();
  let request = supabase
    .from('store_orders')
    .select(
      'id, created_at, customer_name, email, city, total, status, store_order_items(slug, name_ar, name_en, quantity)',
    )
    .order('created_at', { ascending: false })
    .limit(200);

  if (statusFilter) request = request.eq('status', statusFilter);
  if (search) {
    const safe = search.replace(/[(),*%]/g, ' ').trim();
    if (safe) {
      request = request.or(
        `id.ilike.%${safe}%,customer_name.ilike.%${safe}%,email.ilike.%${safe}%,city.ilike.%${safe}%`,
      );
    }
  }

  const { data, error } = await request;
  const rows = (data ?? []) as unknown as OrderRow[];

  const dateFormat = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Cairo',
  });

  const filterHref = (status?: string) => {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (search) params.set('q', search);
    const suffix = params.toString();
    return suffix ? `/admin/orders?${suffix}` : '/admin/orders';
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12">
      <div className="grid gap-2">
        <h1 className="text-3xl font-bold text-burgundy-900">{t.title}</h1>
        <p className="text-ink-700">{t.lead}</p>
      </div>

      {query.deleted ? (
        <p className="rounded-2xl bg-emerald-50 px-5 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
          {t.deleted}
        </p>
      ) : null}

      <div className="grid gap-3">
        <form className="flex flex-wrap items-center gap-2" method="get">
          {statusFilter ? <input type="hidden" name="status" value={statusFilter} /> : null}
          <input
            type="search"
            name="q"
            defaultValue={search}
            placeholder={t.search}
            className="h-11 min-w-0 flex-1 rounded-xl border border-cream-300 bg-cream-50 px-4 text-sm text-ink-900 outline-none focus:border-burgundy-700 focus:ring-4 focus:ring-burgundy-100"
          />
          <button
            type="submit"
            className="h-11 rounded-xl bg-burgundy-900 px-5 text-sm font-semibold text-cream-50"
          >
            {t.searchButton}
          </button>
          {search || statusFilter ? (
            <Link
              href="/admin/orders"
              className="h-11 rounded-xl px-4 text-sm font-medium leading-[2.75rem] text-ink-700 ring-1 ring-cream-300"
            >
              {t.clear}
            </Link>
          ) : null}
        </form>

        <div className="flex flex-wrap gap-2 text-sm">
          <Link
            href={filterHref()}
            className={`rounded-full px-4 py-2 font-medium ring-1 ring-cream-300 ${
              statusFilter ? 'bg-cream-50 text-ink-700' : 'bg-burgundy-900 text-cream-50'
            }`}
          >
            {t.all}
          </Link>
          {orderStatuses.map((status) => (
            <Link
              key={status}
              href={filterHref(status)}
              className={`rounded-full px-4 py-2 font-medium ring-1 ring-cream-300 ${
                statusFilter === status ? 'bg-burgundy-900 text-cream-50' : 'bg-cream-50 text-ink-700'
              }`}
            >
              {orderStatusLabels[status][locale]}
            </Link>
          ))}
        </div>
      </div>

      {error ? (
        <div className="grid place-items-center rounded-3xl border border-dashed border-cream-300 bg-cream-50 px-6 py-16 text-center">
          <div>
            <h2 className="text-xl font-semibold text-burgundy-900">{t.unavailable}</h2>
            <p className="mt-2 max-w-md text-ink-700">{t.unavailableHint}</p>
          </div>
        </div>
      ) : rows.length === 0 ? (
        <div className="grid place-items-center rounded-3xl border border-dashed border-cream-300 bg-cream-50 px-6 py-16 text-center">
          <div>
            <h2 className="text-xl font-semibold text-burgundy-900">{t.empty}</h2>
            <p className="mt-2 max-w-md text-ink-700">{t.emptyHint}</p>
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
                <th className="p-4 text-start font-semibold">{t.status}</th>
                <th className="p-4 text-start font-semibold" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const status = row.status && isOrderStatus(row.status) ? row.status : 'pending';
                return (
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
                    <td className="p-4">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${orderStatusStyles[status]}`}
                      >
                        {orderStatusLabels[status][locale]}
                      </span>
                    </td>
                    <td className="p-4">
                      <Link
                        href={`/admin/orders/${row.id}`}
                        className="text-xs font-medium text-burgundy-900 underline decoration-cream-300 underline-offset-4 hover:decoration-burgundy-900"
                      >
                        {t.open}
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
