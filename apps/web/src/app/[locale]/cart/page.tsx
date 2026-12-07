import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageTransition } from '@/components/motion/PageTransition';
import { getCatalog } from '@/server/catalog';
import { CartView } from '@/features/cart/CartView';
import { toLocale } from '@/i18n/routing';
import { toProductView } from '@/lib/catalog';
import { buildAlternates } from '@/lib/seo';

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: 'pages' });
  return {
    title: t('cart'),
    alternates: buildAlternates(locale, '/cart'),
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }: PageProps) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations('pages');
  const catalog = (await getCatalog()).map((product) => toProductView(product, locale));

  return (
    <PageTransition>
      <div className="mx-auto max-w-[90rem] px-5 pt-8 pb-20 md:px-10 md:pb-28">
        <h1 className="mb-8 text-3xl font-bold text-burgundy-900 md:text-4xl">{t('cart')}</h1>
        <CartView catalog={catalog} />
      </div>
    </PageTransition>
  );
}
