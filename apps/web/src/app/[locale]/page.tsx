import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageTransition } from '@/components/motion/PageTransition';
import { Link } from '@/i18n/navigation';
import { toLocale } from '@/i18n/routing';
import { featuredCategories } from '@/config/categories';
import { getCatalog } from '@/server/catalog';
import { ProductCard } from '@/features/catalog/ProductCard';
import { TrustBar } from '@/features/home/trust/TrustBar';
import { sortProducts, toProductView } from '@/lib/catalog';

type PageProps = { params: Promise<{ locale: string }> };

/** الأسعار تُقرأ من قاعدة البيانات، فالكتالوج يتغير مع كل تعديل من لوحة التحكم. */
export const revalidate = 0;

export default async function HomePage({ params }: PageProps) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);

  const hero = await getTranslations('hero');
  const home = await getTranslations('home');
  const categoryNames = await getTranslations('categories.names');
  const products = await getCatalog();

  const picks = sortProducts(
    products.map((product) => toProductView(product, locale)),
    'bestSellers',
  ).slice(0, 4);

  return (
    <PageTransition>
      {/* باند الهيرو المضغوط: عنوان وسطر تعريفي وزر، ثم الأقسام والمنتجات في نفس الشاشة */}
      <section
        aria-labelledby="hero-title"
        className="bg-burgundy-900 text-cream-50"
      >
        <div className="mx-auto flex max-w-[90rem] flex-col gap-4 px-5 py-7 md:px-10 lg:min-h-[171px] lg:flex-row lg:items-center lg:justify-between lg:py-8">
          <div className="grid gap-2">
            <p className="text-xs font-medium tracking-[0.2em] text-gold-300">
              {hero('eyebrow')}
            </p>
            <h1 id="hero-title" className="text-2xl font-bold md:text-3xl">
              {hero('line1')} {hero('line2')}
            </h1>
            <p className="max-w-xl text-sm text-cream-200">{hero('subtitle')}</p>
          </div>
          <Link
            href="/shop"
            className="justify-self-start rounded-full bg-gold-300 px-6 py-3 text-sm font-semibold text-burgundy-950 transition-colors hover:bg-gold-500 lg:shrink-0"
          >
            {hero('cta')}
          </Link>
        </div>
      </section>

      {/* شرائح الأقسام */}
      <nav aria-label={home('allCategories')} className="bg-cream-100">
        <ul className="mx-auto flex max-w-[90rem] snap-x items-center gap-2 overflow-x-auto px-5 pt-5 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] md:flex-wrap md:overflow-visible md:px-10">
          {featuredCategories.map((category) => (
            <li key={category.slug} className="shrink-0 snap-start">
              <Link
                href={`/categories/${category.slug}`}
                className="inline-flex items-center rounded-full bg-cream-50 px-4 py-2 text-sm text-ink-800 ring-1 ring-cream-300 transition-colors hover:bg-burgundy-100 hover:text-burgundy-900"
              >
                {categoryNames(category.nameKey)}
              </Link>
            </li>
          ))}
          <li className="shrink-0 snap-start">
            <Link
              href="/categories"
              className="inline-flex items-center rounded-full bg-cream-50 px-4 py-2 text-sm font-medium text-burgundy-800 ring-1 ring-cream-300 transition-colors hover:bg-burgundy-100"
            >
              {home('allCategories')}
            </Link>
          </li>
        </ul>
      </nav>

      {/* صف منتجات كامل فوق الطية */}
      <section aria-labelledby="popular-title" className="bg-cream-100">
        <div className="mx-auto max-w-[90rem] px-5 pt-6 pb-10 md:px-10">
          <div className="flex items-end justify-between gap-4">
            <h2 id="popular-title" className="text-xl font-bold text-burgundy-900 md:text-2xl">
              {home('popular')}
            </h2>
            <Link
              href="/shop"
              className="text-sm font-medium text-burgundy-700 underline-offset-4 hover:underline"
            >
              {home('viewAllProducts')}
            </Link>
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {picks.map((product) => (
              <li key={product.slug}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <TrustBar />
    </PageTransition>
  );
}
