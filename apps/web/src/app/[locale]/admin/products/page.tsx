import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { categories } from '@/config/categories';
import { productIcons } from '@/config/products';
import { Link } from '@/i18n/navigation';
import { toLocale, type Locale } from '@/i18n/routing';
import { listStoreProducts } from '@/server/catalog';
import { saveProductAction } from '../actions';

export const metadata: Metadata = {
  title: 'إدارة المنتجات',
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ saved?: string; deleted?: string; error?: string }>;
};

const text = {
  ar: {
    title: 'إدارة المنتجات',
    lead: 'أضف منتجات جديدة، وحدّث الأسعار والمخزون والحالة، وكل تغيير يظهر في المتجر فورًا.',
    add: 'إضافة منتج',
    slug: 'المعرّف (بالإنجليزية، مثل: wireless-charger)',
    nameAr: 'الاسم بالعربية',
    nameEn: 'الاسم بالإنجليزية',
    descriptionAr: 'الوصف بالعربية',
    descriptionEn: 'الوصف بالإنجليزية',
    category: 'القسم',
    icon: 'الأيقونة',
    image: 'رابط الصورة (اختياري)',
    price: 'السعر',
    compareAt: 'السعر قبل الخصم',
    sales: 'عدد المبيعات',
    stock: 'المخزون',
    active: 'معروض في المتجر',
    save: 'حفظ',
    create: 'إضافة المنتج',
    product: 'المنتج',
    status: 'الحالة',
    edit: 'تعديل',
    empty: 'لا توجد منتجات بعد',
    emptyHint: 'أضف أول منتج من النموذج أعلاه.',
    activeLabel: 'معروض',
    inactiveLabel: 'مخفي',
    saved: 'تم حفظ المنتج.',
    deleted: 'تم حذف المنتج.',
    errors: {
      slug: 'المعرّف غير صالح: حروف إنجليزية صغيرة وأرقام وشرطات فقط.',
      names: 'الاسم بالعربية والإنجليزية مطلوب.',
      price: 'السعر غير صالح.',
      category: 'القسم غير معروف.',
      icon: 'الأيقونة غير معروفة.',
      duplicate: 'يوجد منتج بنفس المعرّف.',
      failed: 'تعذر حفظ المنتج، حاول مرة أخرى.',
    },
  },
  en: {
    title: 'Product management',
    lead: 'Add products, update prices, stock and visibility, and every change shows on the storefront right away.',
    add: 'Add a product',
    slug: 'Slug (lowercase, e.g. wireless-charger)',
    nameAr: 'Name in Arabic',
    nameEn: 'Name in English',
    descriptionAr: 'Description in Arabic',
    descriptionEn: 'Description in English',
    category: 'Category',
    icon: 'Icon',
    image: 'Image URL (optional)',
    price: 'Price',
    compareAt: 'Compare-at price',
    sales: 'Sales',
    stock: 'Stock',
    active: 'Visible on the storefront',
    save: 'Save',
    create: 'Create product',
    product: 'Product',
    status: 'Status',
    edit: 'Edit',
    empty: 'No products yet',
    emptyHint: 'Add the first product with the form above.',
    activeLabel: 'Live',
    inactiveLabel: 'Hidden',
    saved: 'Product saved.',
    deleted: 'Product deleted.',
    errors: {
      slug: 'Invalid slug: lowercase letters, digits and dashes only.',
      names: 'Arabic and English names are required.',
      price: 'Invalid price.',
      category: 'Unknown category.',
      icon: 'Unknown icon.',
      duplicate: 'A product with that slug already exists.',
      failed: 'Could not save the product. Try again.',
    },
  },
} as const;

function money(value: number, locale: Locale, currency: string) {
  const formatted = new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
    maximumFractionDigits: 2,
  }).format(value);
  return `${formatted} ${currency}`;
}

const inputClass =
  'h-11 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm text-ink-900 outline-none focus:border-burgundy-700 focus:ring-4 focus:ring-burgundy-100';

export default async function Page({ params, searchParams }: PageProps) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = text[locale];
  const catalogText = await getTranslations({ locale, namespace: 'catalog.product' });
  const categoryNames = await getTranslations({ locale, namespace: 'categories.names' });
  const currency = catalogText('currency');

  const query = await searchParams;
  const errorCode = query.error && query.error in t.errors ? (query.error as keyof typeof t.errors) : null;

  let rows: Awaited<ReturnType<typeof listStoreProducts>> = [];
  let failed = false;
  try {
    rows = await listStoreProducts();
  } catch {
    failed = true;
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12">
      <div className="grid gap-2">
        <h1 className="text-3xl font-bold text-burgundy-900">{t.title}</h1>
        <p className="text-ink-700">{t.lead}</p>
      </div>

      {query.saved ? (
        <p className="rounded-2xl bg-emerald-50 px-5 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
          {t.saved}
        </p>
      ) : null}
      {query.deleted ? (
        <p className="rounded-2xl bg-emerald-50 px-5 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
          {t.deleted}
        </p>
      ) : null}
      {errorCode ? (
        <p className="rounded-2xl bg-rose-50 px-5 py-3 text-sm text-rose-800 ring-1 ring-rose-200">
          {t.errors[errorCode]}
        </p>
      ) : null}
      {failed ? (
        <p className="rounded-2xl bg-rose-50 px-5 py-3 text-sm text-rose-800 ring-1 ring-rose-200">
          {t.errors.failed}
        </p>
      ) : null}

      <details className="rounded-3xl bg-cream-50 p-6 ring-1 ring-cream-300">
        <summary className="cursor-pointer text-lg font-semibold text-burgundy-900">
          {t.add}
        </summary>
        <form action={saveProductAction} className="mt-5 grid gap-4">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="mode" value="create" />

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1 text-sm text-ink-700">
              <span>{t.slug}</span>
              <input name="slug" required pattern="[a-z0-9-]{2,60}" className={inputClass} dir="ltr" />
            </label>
            <label className="grid gap-1 text-sm text-ink-700">
              <span>{t.image}</span>
              <input name="image" className={inputClass} dir="ltr" placeholder="/products/item.webp" />
            </label>
            <label className="grid gap-1 text-sm text-ink-700">
              <span>{t.nameAr}</span>
              <input name="name_ar" required className={inputClass} dir="rtl" />
            </label>
            <label className="grid gap-1 text-sm text-ink-700">
              <span>{t.nameEn}</span>
              <input name="name_en" required className={inputClass} dir="ltr" />
            </label>
            <label className="grid gap-1 text-sm text-ink-700">
              <span>{t.descriptionAr}</span>
              <textarea name="description_ar" rows={3} className="rounded-xl border border-cream-300 bg-cream-50 p-3 text-sm" dir="rtl" />
            </label>
            <label className="grid gap-1 text-sm text-ink-700">
              <span>{t.descriptionEn}</span>
              <textarea name="description_en" rows={3} className="rounded-xl border border-cream-300 bg-cream-50 p-3 text-sm" dir="ltr" />
            </label>
            <label className="grid gap-1 text-sm text-ink-700">
              <span>{t.category}</span>
              <select name="category_slug" defaultValue="electronics" className={inputClass}>
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {categoryNames(category.nameKey)}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm text-ink-700">
              <span>{t.icon}</span>
              <select name="icon" defaultValue="headphones" className={inputClass} dir="ltr">
                {productIcons.map((icon) => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm text-ink-700">
              <span>{t.price}</span>
              <input name="price" type="number" min="0" step="0.01" required className={inputClass} dir="ltr" />
            </label>
            <label className="grid gap-1 text-sm text-ink-700">
              <span>{t.compareAt}</span>
              <input name="compare_at_price" type="number" min="0" step="0.01" className={inputClass} dir="ltr" />
            </label>
            <label className="grid gap-1 text-sm text-ink-700">
              <span>{t.stock}</span>
              <input name="stock" type="number" min="0" step="1" defaultValue={0} className={inputClass} dir="ltr" />
            </label>
            <label className="grid gap-1 text-sm text-ink-700">
              <span>{t.sales}</span>
              <input name="sales" type="number" min="0" step="1" defaultValue={0} className={inputClass} dir="ltr" />
            </label>
          </div>

          <label className="flex items-center gap-2 text-sm text-ink-700">
            <input type="checkbox" name="is_active" defaultChecked className="size-4" />
            <span>{t.active}</span>
          </label>

          <button
            type="submit"
            className="h-11 w-fit rounded-xl bg-burgundy-900 px-6 text-sm font-semibold text-cream-50"
          >
            {t.create}
          </button>
        </form>
      </details>

      {rows.length === 0 ? (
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
                <th className="p-4 text-start font-semibold">{t.product}</th>
                <th className="p-4 text-start font-semibold">{t.category}</th>
                <th className="p-4 text-start font-semibold">{t.price}</th>
                <th className="p-4 text-start font-semibold">{t.compareAt}</th>
                <th className="p-4 text-start font-semibold">{t.stock}</th>
                <th className="p-4 text-start font-semibold">{t.status}</th>
                <th className="p-4 text-start font-semibold" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.slug} className="border-t border-cream-300 align-top">
                  <td className="p-4">
                    <p className="font-medium text-ink-900">
                      {locale === 'ar' ? row.name_ar : row.name_en}
                    </p>
                    <p className="text-xs text-ink-500" dir="ltr">
                      {row.slug}
                    </p>
                  </td>
                  <td className="p-4 text-ink-700" dir="ltr">
                    {row.category_slug}
                  </td>
                  <td className="p-4 font-medium text-burgundy-900">
                    {money(Number(row.price), locale, currency)}
                  </td>
                  <td className="p-4 text-ink-700">
                    {row.compare_at_price ? money(Number(row.compare_at_price), locale, currency) : '—'}
                  </td>
                  <td className="p-4 text-ink-700">{row.stock}</td>
                  <td className="p-4">
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        row.is_active
                          ? 'bg-emerald-50 text-emerald-800'
                          : 'bg-cream-200 text-ink-700'
                      }`}
                    >
                      {row.is_active ? t.activeLabel : t.inactiveLabel}
                    </span>
                  </td>
                  <td className="p-4">
                    <Link
                      href={`/admin/products/${row.slug}`}
                      className="text-xs font-medium text-burgundy-900 underline decoration-cream-300 underline-offset-4 hover:decoration-burgundy-900"
                    >
                      {t.edit}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
