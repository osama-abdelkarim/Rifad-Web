import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageTransition } from '@/components/motion/PageTransition';
import { AuthShell } from '@/features/auth/AuthShell';
import { RegisterForm } from '@/features/auth/RegisterForm';
import { sanitizeNext } from '@/features/auth/next';
import { toLocale } from '@/i18n/routing';
import { buildAlternates } from '@/lib/seo';

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: 'auth' });
  return {
    title: t('register.title'),
    alternates: buildAlternates(locale, '/register'),
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params, searchParams }: PageProps) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const next = sanitizeNext((await searchParams).next);
  const t = await getTranslations('auth');
  const site = await getTranslations('site');

  return (
    <PageTransition>
      <AuthShell title={t('register.title')} lead={t('register.lead')} logoAlt={site('name')}>
        <RegisterForm next={next} />
      </AuthShell>
    </PageTransition>
  );
}
