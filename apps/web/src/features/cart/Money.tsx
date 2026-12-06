'use client';

import { useTranslations } from 'next-intl';
import { formatNumber } from '@/lib/catalog';

export function Money({ value }: { value: number }) {
  const t = useTranslations('catalog.product');
  return (
    <>
      <span dir="ltr">{formatNumber(value)}</span> {t('currency')}
    </>
  );
}
