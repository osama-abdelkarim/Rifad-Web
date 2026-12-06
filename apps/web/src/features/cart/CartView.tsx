'use client';

import { Minus, Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { buttonVariants } from '@rifad/ui';
import { TransitionLink } from '@/components/navigation/TransitionLink';
import { ProductVisual } from '@/features/catalog/ProductVisual';
import type { ProductView } from '@/lib/catalog';
import { useCart } from './CartProvider';
import { Money } from './Money';
import { useCartLines } from './useCartLines';

const MAX_QTY = 99;

export function CartView({ catalog }: { catalog: ProductView[] }) {
  const t = useTranslations('cart');
  const product = useTranslations('catalog.product');
  const { setQuantity, remove, clear } = useCart();
  const { ready, lines, subtotal, shipping, total } = useCartLines(catalog);

  if (!ready) {
    return <p className="py-24 text-center text-ink-700">{t('loading')}</p>;
  }

  if (lines.length === 0) {
    return (
      <div className="grid place-items-center gap-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-burgundy-900">{t('emptyTitle')}</h2>
        <p className="text-ink-700">{t('emptyText')}</p>
        <TransitionLink href="/shop" className={buttonVariants({ className: 'mt-2' })}>
          {t('startShopping')}
        </TransitionLink>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
      <ul className="grid gap-4">
        {lines.map(({ product: item, quantity, lineTotal }) => (
          <li
            key={item.slug}
            className="grid grid-cols-[6rem_1fr] gap-4 rounded-3xl bg-cream-50 p-3 shadow-[0_20px_40px_-28px_rgb(112_17_39/0.55)] ring-1 ring-cream-300 sm:grid-cols-[8rem_1fr]"
          >
            <ProductVisual
              icon={item.icon}
              image={item.image}
              alt={item.name}
              sizes="128px"
              className="aspect-square rounded-2xl"
            />
            <div className="grid content-between gap-3 py-1">
              <div className="flex items-start justify-between gap-3">
                <TransitionLink
                  href={item.href}
                  className="text-lg font-bold text-burgundy-800 hover:underline"
                >
                  {item.name}
                </TransitionLink>
                <button
                  type="button"
                  onClick={() => remove(item.slug)}
                  aria-label={t('remove', { name: item.name })}
                  className="grid size-10 shrink-0 place-items-center rounded-full text-ink-500 transition-colors hover:bg-burgundy-100 hover:text-burgundy-700"
                >
                  <Trash2 className="size-5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="group"
                  aria-label={product('quantity')}
                  className="flex h-11 items-center rounded-full border border-cream-300 bg-cream-100 p-1"
                >
                  <button
                    type="button"
                    onClick={() => setQuantity(item.slug, quantity - 1)}
                    disabled={quantity <= 1}
                    aria-label={product('decrease')}
                    className="grid size-9 place-items-center rounded-full text-burgundy-700 transition-colors hover:bg-burgundy-100 disabled:opacity-40"
                  >
                    <Minus className="size-4" aria-hidden="true" />
                  </button>
                  <output
                    aria-live="polite"
                    className="min-w-8 text-center font-semibold text-burgundy-900"
                  >
                    {quantity}
                  </output>
                  <button
                    type="button"
                    onClick={() => setQuantity(item.slug, quantity + 1)}
                    disabled={quantity >= MAX_QTY}
                    aria-label={product('increase')}
                    className="grid size-9 place-items-center rounded-full text-burgundy-700 transition-colors hover:bg-burgundy-100 disabled:opacity-40"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="text-xl font-bold text-burgundy-900">
                  <Money value={lineTotal} />
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="grid gap-4 rounded-3xl bg-cream-50 p-6 shadow-lift ring-1 ring-cream-300 lg:sticky lg:top-6">
        <h2 className="text-xl font-bold text-burgundy-900">{t('summary')}</h2>
        <dl className="grid gap-3 text-ink-700">
          <div className="flex justify-between gap-4">
            <dt>{t('subtotal')}</dt>
            <dd>
              <Money value={subtotal} />
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>{t('shipping')}</dt>
            <dd>{shipping === 0 ? t('shippingFree') : <Money value={shipping} />}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-cream-300 pt-3 text-lg font-bold text-burgundy-900">
            <dt>{t('total')}</dt>
            <dd>
              <Money value={total} />
            </dd>
          </div>
        </dl>

        <TransitionLink href="/checkout" className={buttonVariants({ size: 'lg', className: 'w-full px-6' })}>
          {t('checkout')}
        </TransitionLink>
        <button
          type="button"
          onClick={clear}
          className="text-sm font-medium text-ink-500 underline-offset-4 hover:text-burgundy-700 hover:underline"
        >
          {t('clear')}
        </button>
      </aside>
    </div>
  );
}
