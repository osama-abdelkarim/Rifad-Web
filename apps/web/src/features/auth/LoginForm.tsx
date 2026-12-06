'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@rifad/ui';
import { TransitionLink } from '@/components/navigation/TransitionLink';
import { loginAction } from './actions';
import { fieldClass } from './fieldClass';
import type { AuthState } from './types';

const initialState: AuthState = {};

export function LoginForm({ next }: { next: string }) {
  const t = useTranslations('auth');
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="grid gap-5" noValidate>
      <input type="hidden" name="next" value={next} />

      <div className="grid gap-2">
        <label htmlFor="email" className="text-sm font-medium text-burgundy-900">
          {t('email')}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="username"
          required
          dir="ltr"
          className={fieldClass}
          placeholder="name@example.com"
        />
      </div>

      <div className="grid gap-2">
        <label htmlFor="password" className="text-sm font-medium text-burgundy-900">
          {t('password')}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          dir="ltr"
          className={fieldClass}
        />
      </div>

      {state.error ? (
        <p role="alert" className="rounded-xl bg-burgundy-100 px-4 py-3 text-sm text-burgundy-800">
          {t(`errors.${state.error}`)}
        </p>
      ) : null}

      <Button type="submit" size="lg" disabled={pending} className="w-full px-6">
        {pending ? t('login.submitting') : t('login.submit')}
      </Button>

      <p className="text-center text-sm text-ink-700">
        {t('login.noAccount')}{' '}
        <TransitionLink
          href={`/register?next=${encodeURIComponent(next)}`}
          className="font-semibold text-burgundy-700 underline-offset-4 hover:underline"
        >
          {t('login.createAccount')}
        </TransitionLink>
      </p>
    </form>
  );
}
