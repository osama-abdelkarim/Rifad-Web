import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageTransition } from '@/components/motion/PageTransition';
import { ReceiptView } from '@/features/checkout/ReceiptView';
import { toLocale } from '@/i18n/routing';
import { buildAlternates } from '@/lib/seo';

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: 'receipt' });
  return {
    title: t('title'),
    alternates: buildAlternates(locale, '/receipt'),
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }: PageProps) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);

  return (
    <PageTransition>
      <div className="mx-auto max-w-4xl px-5 pt-8 pb-20 md:px-10 md:pb-28">
        <ReceiptView />
      </div>
    </PageTransition>
  );
}
