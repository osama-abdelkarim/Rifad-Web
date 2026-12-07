import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageTransition } from '@/components/motion/PageTransition';
import { getCatalog } from '@/server/catalog';
import { CheckoutView } from '@/features/checkout/CheckoutView';
import { toLocale } from '@/i18n/routing';
import { toProductView } from '@/lib/catalog';
import { buildAlternates } from '@/lib/seo';

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: 'checkout' });
  return {
    title: t('title'),
    alternates: buildAlternates(locale, '/checkout'),
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }: PageProps) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations('checkout');
  const catalog = (await getCatalog()).map((product) => toProductView(product, locale));

  return (
    <PageTransition>
      <div className="mx-auto max-w-[90rem] px-5 pt-8 pb-20 md:px-10 md:pb-28">
        <h1 className="mb-8 text-3xl font-bold text-burgundy-900 md:text-4xl">{t('title')}</h1>
        <CheckoutView catalog={catalog} />
      </div>
    </PageTransition>
  );
}
