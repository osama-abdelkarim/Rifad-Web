'use client';

import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, buttonVariants } from '@rifad/ui';
import { TransitionLink } from '@/components/navigation/TransitionLink';
import { Money } from '@/features/cart/Money';
import { toLocale } from '@/i18n/routing';
import { loadLastOrder } from './orderStorage';
import type { Order } from './types';

export function ReceiptView() {
  const t = useTranslations('receipt');
  const cart = useTranslations('cart');
  const checkout = useTranslations('checkout');
  const site = useTranslations('site');
  const locale = toLocale(useLocale());
  const [order, setOrder] = useState<Order | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setOrder(loadLastOrder());
    setReady(true);
  }, []);

  if (!ready) {
    return <p className="py-24 text-center text-ink-700">{cart('loading')}</p>;
  }

  if (!order) {
    return (
      <div className="grid place-items-center gap-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-burgundy-900">{t('missingTitle')}</h2>
        <p className="text-ink-700">{t('missingText')}</p>
        <TransitionLink href="/shop" className={buttonVariants({ className: 'mt-2' })}>
          {cart('startShopping')}
        </TransitionLink>
      </div>
    );
  }

  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeStyle: 'short' }).format(
    new Date(order.createdAt),
  );

  return (
    <div className="grid gap-6">
      <div
        role="status"
        className="rounded-3xl bg-cream-200 px-6 py-4 text-center font-semibold text-burgundy-900 print:hidden"
      >
        {t('success')}
      </div>

      <article className="grid gap-8 rounded-3xl bg-cream-50 p-6 shadow-lift ring-1 ring-cream-300 md:p-10 print:rounded-none print:p-0 print:shadow-none print:ring-0">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-cream-300 pb-6">
          <div>
            <p className="text-3xl font-bold text-burgundy-800">{site('name')}</p>
            <p className="text-ink-700">{t('title')}</p>
          </div>
          <dl className="grid gap-1 text-sm text-ink-700 sm:text-end">
            <div>
              <dt className="inline font-semibold text-burgundy-900">{t('orderNumber')}: </dt>
              <dd className="inline" dir="ltr">
                {order.id}
              </dd>
            </div>
            <div>
              <dt className="inline font-semibold text-burgundy-900">{t('date')}: </dt>
              <dd className="inline">{date}</dd>
            </div>
          </dl>
        </header>

        <section className="grid gap-2 text-ink-700">
          <h2 className="text-lg font-bold text-burgundy-900">{t('customer')}</h2>
          <p className="font-medium text-ink-900">{order.customer.fullName}</p>
          {order.customer.email ? <p dir="ltr" className="text-start">{order.customer.email}</p> : null}
          <p dir="ltr" className="text-start">
            {order.customer.phone}
          </p>
          <p>
            {order.customer.city} - {order.customer.address}
          </p>
          <p>
            <span className="font-semibold text-burgundy-900">{t('payment')}: </span>
            {checkout(`payment.${order.payment}`)}
          </p>
        </section>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead>
              <tr className="border-b border-cream-300 text-burgundy-900">
                <th scope="col" className="py-2 text-start font-semibold">
                  {t('item')}
                </th>
                <th scope="col" className="hidden py-2 text-start font-semibold sm:table-cell">
                  {t('quantity')}
                </th>
                <th scope="col" className="hidden py-2 text-start font-semibold sm:table-cell">
                  {t('unitPrice')}
                </th>
                <th scope="col" className="py-2 text-end font-semibold">
                  {t('lineTotal')}
                </th>
              </tr>
            </thead>
            <tbody className="text-ink-700">
              {order.lines.map((line) => (
                <tr key={line.slug} className="border-b border-cream-200">
                  <td className="py-3 font-medium text-ink-900">
                    {line.name[locale]}
                    <span className="mt-1 block text-xs font-normal text-ink-500 sm:hidden">
                      <Money value={line.unitPrice} /> × {line.quantity}
                    </span>
                  </td>
                  <td className="hidden py-3 sm:table-cell">{line.quantity}</td>
                  <td className="hidden py-3 sm:table-cell">
                    <Money value={line.unitPrice} />
                  </td>
                  <td className="py-3 text-end">
                    <Money value={line.lineTotal} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <dl className="ms-auto grid w-full max-w-xs gap-3 text-ink-700">
          <div className="flex justify-between gap-4">
            <dt>{cart('subtotal')}</dt>
            <dd>
              <Money value={order.subtotal} />
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>{cart('shipping')}</dt>
            <dd>{order.shipping === 0 ? cart('shippingFree') : <Money value={order.shipping} />}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-cream-300 pt-3 text-lg font-bold text-burgundy-900">
            <dt>{cart('total')}</dt>
            <dd>
              <Money value={order.total} />
            </dd>
          </div>
        </dl>

        <p className="text-center text-sm text-ink-500">{t('thanks')}</p>
      </article>

      <div className="flex flex-wrap justify-center gap-3 print:hidden">
        <Button type="button" onClick={() => window.print()}>
          <Printer className="size-5" aria-hidden="true" />
          {t('print')}
        </Button>
        <TransitionLink href="/shop" className={buttonVariants({ variant: 'outline' })}>
          {t('continueShopping')}
        </TransitionLink>
      </div>
    </div>
  );
}
