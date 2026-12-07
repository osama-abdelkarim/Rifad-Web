import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { categories } from '@/config/categories';
import { productIcons } from '@/config/products';
import { Link } from '@/i18n/navigation';
import { toLocale } from '@/i18n/routing';
import { getStoreProduct } from '@/server/catalog';
import { deleteProductAction, saveProductAction } from '../../actions';

export const metadata: Metadata = {
  title: 'تعديل منتج',
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

const text = {
  ar: {
    back: 'رجوع إلى المنتجات',
    title: 'تعديل منتج',
    slug: 'المعرّف',
    slugHint: 'المعرّف لا يتغير بعد الإنشاء.',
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
    save: 'حفظ التعديلات',
    view: 'عرض في المتجر',
    danger: 'حذف المنتج',
    dangerHint: 'الحذف نهائي ويختفي المنتج من المتجر.',
    delete: 'تأكيد الحذف',
  },
  en: {
    back: 'Back to products',
    title: 'Edit product',
    slug: 'Slug',
    slugHint: 'The slug cannot change after creation.',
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
    save: 'Save changes',
    view: 'View on the storefront',
    danger: 'Delete product',
    dangerHint: 'Deletion is permanent and removes the product from the storefront.',
    delete: 'Confirm delete',
  },
} as const;

const inputClass =
  'h-11 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm text-ink-900 outline-none focus:border-burgundy-700 focus:ring-4 focus:ring-burgundy-100';

export default async function Page({ params }: PageProps) {
  const { locale: rawLocale, slug } = await params;
  const locale = toLocale(rawLocale);
  setRequestLocale(locale);
  const t = text[locale];
  const categoryNames = await getTranslations({ locale, namespace: 'categories.names' });

  const product = await getStoreProduct(slug).catch(() => null);
  if (!product) notFound();

  return (
    <div className="mx-auto grid max-w-4xl gap-6 px-4 py-12">
      <div className="grid gap-2">
        <Link
          href="/admin/products"
          className="text-sm text-ink-500 underline decoration-cream-300 underline-offset-4 hover:text-burgundy-900"
        >
          {t.back}
        </Link>
        <h1 className="text-3xl font-bold text-burgundy-900">{t.title}</h1>
        <p className="text-ink-700" dir="ltr">
          {product.slug}
        </p>
      </div>

      <form action={saveProductAction} className="grid gap-4 rounded-3xl bg-cream-50 p-6 ring-1 ring-cream-300">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="mode" value="update" />
        <input type="hidden" name="slug" value={product.slug} />

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-sm text-ink-700">
            <span>{t.nameAr}</span>
            <input name="name_ar" defaultValue={product.name_ar} required className={inputClass} dir="rtl" />
          </label>
          <label className="grid gap-1 text-sm text-ink-700">
            <span>{t.nameEn}</span>
            <input name="name_en" defaultValue={product.name_en} required className={inputClass} dir="ltr" />
          </label>
          <label className="grid gap-1 text-sm text-ink-700">
            <span>{t.descriptionAr}</span>
            <textarea
              name="description_ar"
              defaultValue={product.description_ar}
              rows={3}
              className="rounded-xl border border-cream-300 bg-cream-50 p-3 text-sm"
              dir="rtl"
            />
          </label>
          <label className="grid gap-1 text-sm text-ink-700">
            <span>{t.descriptionEn}</span>
            <textarea
              name="description_en"
              defaultValue={product.description_en}
              rows={3}
              className="rounded-xl border border-cream-300 bg-cream-50 p-3 text-sm"
              dir="ltr"
            />
          </label>
          <label className="grid gap-1 text-sm text-ink-700">
            <span>{t.category}</span>
            <select name="category_slug" defaultValue={product.category_slug} className={inputClass}>
              {categories.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {categoryNames(category.nameKey)}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm text-ink-700">
            <span>{t.icon}</span>
            <select name="icon" defaultValue={product.icon} className={inputClass} dir="ltr">
              {productIcons.map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm text-ink-700">
            <span>{t.price}</span>
            <input
              name="price"
              type="number"
              min="0"
              step="0.01"
              defaultValue={Number(product.price)}
              required
              className={inputClass}
              dir="ltr"
            />
          </label>
          <label className="grid gap-1 text-sm text-ink-700">
            <span>{t.compareAt}</span>
            <input
              name="compare_at_price"
              type="number"
              min="0"
              step="0.01"
              defaultValue={product.compare_at_price === null ? '' : Number(product.compare_at_price)}
              className={inputClass}
              dir="ltr"
            />
          </label>
          <label className="grid gap-1 text-sm text-ink-700">
            <span>{t.stock}</span>
            <input
              name="stock"
              type="number"
              min="0"
              step="1"
              defaultValue={product.stock}
              className={inputClass}
              dir="ltr"
            />
          </label>
          <label className="grid gap-1 text-sm text-ink-700">
            <span>{t.sales}</span>
            <input
              name="sales"
              type="number"
              min="0"
              step="1"
              defaultValue={product.sales}
              className={inputClass}
              dir="ltr"
            />
          </label>
          <label className="grid gap-1 text-sm text-ink-700 sm:col-span-2">
            <span>{t.image}</span>
            <input name="image" defaultValue={product.image ?? ''} className={inputClass} dir="ltr" />
          </label>
        </div>

        <label className="flex items-center gap-2 text-sm text-ink-700">
          <input type="checkbox" name="is_active" defaultChecked={product.is_active} className="size-4" />
          <span>{t.active}</span>
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="h-11 rounded-xl bg-burgundy-900 px-6 text-sm font-semibold text-cream-50"
          >
            {t.save}
          </button>
          <Link
            href={`/categories/${product.category_slug}/${product.slug}`}
            className="text-sm text-ink-700 underline decoration-cream-300 underline-offset-4 hover:text-burgundy-900"
          >
            {t.view}
          </Link>
        </div>
      </form>

      <details className="rounded-3xl bg-cream-50 p-6 ring-1 ring-cream-300">
        <summary className="cursor-pointer text-sm font-semibold text-rose-700">{t.danger}</summary>
        <p className="mt-3 text-sm text-ink-700">{t.dangerHint}</p>
        <form action={deleteProductAction} className="mt-3">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="slug" value={product.slug} />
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
