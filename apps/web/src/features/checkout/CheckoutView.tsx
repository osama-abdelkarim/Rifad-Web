'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Button, buttonVariants } from '@rifad/ui';
import { TransitionLink } from '@/components/navigation/TransitionLink';
import { fieldClass } from '@/features/auth/fieldClass';
import { useUser } from '@/features/auth/useUser';
import { useCart } from '@/features/cart/CartProvider';
import { Money } from '@/features/cart/Money';
import { useCartLines } from '@/features/cart/useCartLines';
import { usePathname, useRouter } from '@/i18n/navigation';
import type { ProductView } from '@/lib/catalog';
import { placeOrderAction } from './actions';
import { saveLastOrder } from './orderStorage';
import type { CheckoutErrorCode, CheckoutField, PaymentMethod } from './types';

const paymentOptions: PaymentMethod[] = ['cod', 'cardOnDelivery'];

export function CheckoutView({ catalog }: { catalog: ProductView[] }) {
  const t = useTranslations('checkout');
  const cart = useTranslations('cart');
  const router = useRouter();
  const pathname = usePathname();
  const { user, ready: userReady } = useUser();
  const { lines: cartLines, clear } = useCart();
  const { ready, lines, subtotal, shipping, total } = useCartLines(catalog);

  const [pending, startTransition] = useTransition();
  const [placed, setPlaced] = useState(false);
  const [error, setError] = useState<CheckoutErrorCode>();
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<CheckoutField, CheckoutErrorCode>>>(
    {},
  );

  if (!ready || placed) {
    return (
      <p role="status" className="py-24 text-center text-ink-700">
        {placed ? t('redirecting') : cart('loading')}
      </p>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="grid place-items-center gap-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-burgundy-900">{cart('emptyTitle')}</h2>
        <p className="text-ink-700">{cart('emptyText')}</p>
        <TransitionLink href="/shop" className={buttonVariants({ className: 'mt-2' })}>
          {cart('startShopping')}
        </TransitionLink>
      </div>
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError(undefined);
    setFieldErrors({});

    startTransition(async () => {
      const result = await placeOrderAction({
        lines: Object.entries(cartLines).map(([slug, quantity]) => ({ slug, quantity })),
        customer: {
          fullName: data.get('fullName'),
          phone: data.get('phone'),
          city: data.get('city'),
          address: data.get('address'),
          payment: data.get('payment'),
        },
      });

      if (!result.ok) {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      saveLastOrder(result.order);
      setPlaced(true);
      clear();
      router.push('/receipt');
    });
  }

  function fieldError(name: CheckoutField) {
    const code = fieldErrors[name];
    return code ? (
      <p id={`${name}-error`} className="text-sm text-burgundy-700">
        {t(`errors.${code}`)}
      </p>
    ) : null;
  }

  const describedBy = (name: CheckoutField) => (fieldErrors[name] ? `${name}-error` : undefined);

  const needsLogin = userReady && !user;
  const next = encodeURIComponent(pathname);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
      <form onSubmit={handleSubmit} noValidate className="grid gap-6">
        {needsLogin ? (
          <div
            role="status"
            className="grid gap-3 rounded-3xl bg-cream-200 p-5 text-ink-900 sm:grid-cols-[1fr_auto] sm:items-center"
          >
            <p>{t('loginRequired')}</p>
            <div className="flex flex-wrap gap-2">
              <TransitionLink
                href={`/login?next=${next}`}
                className={buttonVariants({ size: 'sm' })}
              >
                {t('login')}
              </TransitionLink>
              <TransitionLink
                href={`/register?next=${next}`}
                className={buttonVariants({ size: 'sm', variant: 'outline' })}
              >
                {t('register')}
              </TransitionLink>
            </div>
          </div>
        ) : null}

        <fieldset className="grid gap-5 rounded-3xl bg-cream-50 p-6 shadow-lift ring-1 ring-cream-300 md:p-8">
          <legend className="sr-only">{t('shippingTitle')}</legend>
          <h2 className="text-xl font-bold text-burgundy-900">{t('shippingTitle')}</h2>

          <div className="grid gap-2">
            <label htmlFor="fullName" className="text-sm font-medium text-burgundy-900">
              {t('fullName')}
            </label>
            <input
              id="fullName"
              name="fullName"
              autoComplete="name"
              required
              aria-describedby={describedBy('fullName')}
              className={fieldClass}
            />
            {fieldError('fullName')}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-2">
              <label htmlFor="phone" className="text-sm font-medium text-burgundy-900">
                {t('phone')}
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                dir="ltr"
                aria-describedby={describedBy('phone')}
                className={fieldClass}
              />
              {fieldError('phone')}
            </div>
            <div className="grid gap-2">
              <label htmlFor="city" className="text-sm font-medium text-burgundy-900">
                {t('city')}
              </label>
              <input
                id="city"
                name="city"
                autoComplete="address-level2"
                required
                aria-describedby={describedBy('city')}
                className={fieldClass}
              />
              {fieldError('city')}
            </div>
          </div>

          <div className="grid gap-2">
            <label htmlFor="address" className="text-sm font-medium text-burgundy-900">
              {t('address')}
            </label>
            <textarea
              id="address"
              name="address"
              rows={3}
              autoComplete="street-address"
              required
              aria-describedby={describedBy('address')}
              className={`${fieldClass} h-auto py-3`}
            />
            {fieldError('address')}
          </div>
        </fieldset>

        <fieldset className="grid gap-3 rounded-3xl bg-cream-50 p-6 shadow-lift ring-1 ring-cream-300 md:p-8">
          <legend className="sr-only">{t('paymentTitle')}</legend>
          <h2 className="text-xl font-bold text-burgundy-900">{t('paymentTitle')}</h2>
          {paymentOptions.map((option, index) => (
            <label
              key={option}
              className="flex cursor-pointer items-center gap-3 rounded-2xl border border-cream-300 bg-cream-100 px-4 py-3 has-[:checked]:border-burgundy-700 has-[:checked]:bg-burgundy-100"
            >
              <input
                type="radio"
                name="payment"
                value={option}
                defaultChecked={index === 0}
                className="size-4 accent-burgundy-700"
              />
              <span className="font-medium text-ink-900">{t(`payment.${option}`)}</span>
            </label>
          ))}
          {fieldError('payment')}
        </fieldset>

        {error ? (
          <p role="alert" className="rounded-xl bg-burgundy-100 px-4 py-3 text-sm text-burgundy-800">
            {t(`errors.${error}`)}
          </p>
        ) : null}

        <Button type="submit" size="lg" disabled={pending || needsLogin} className="w-full px-6">
          {pending ? t('placing') : t('placeOrder')}
        </Button>
      </form>

      <aside className="grid gap-4 rounded-3xl bg-cream-50 p-6 shadow-lift ring-1 ring-cream-300 lg:sticky lg:top-6">
        <h2 className="text-xl font-bold text-burgundy-900">{t('billTitle')}</h2>
        <ul className="grid gap-3 text-sm text-ink-700">
          {lines.map(({ product, quantity, lineTotal }) => (
            <li key={product.slug} className="flex justify-between gap-3">
              <span>
                {product.name} <span className="text-ink-500">× {quantity}</span>
              </span>
              <span className="shrink-0">
                <Money value={lineTotal} />
              </span>
            </li>
          ))}
        </ul>
        <dl className="grid gap-3 border-t border-cream-300 pt-4 text-ink-700">
          <div className="flex justify-between gap-4">
            <dt>{cart('subtotal')}</dt>
            <dd>
              <Money value={subtotal} />
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>{cart('shipping')}</dt>
            <dd>{shipping === 0 ? cart('shippingFree') : <Money value={shipping} />}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-cream-300 pt-3 text-lg font-bold text-burgundy-900">
            <dt>{cart('total')}</dt>
            <dd>
              <Money value={total} />
            </dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
