'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@rifad/ui';
import { TransitionLink } from '@/components/navigation/TransitionLink';
import { registerAction } from './actions';
import { fieldClass } from './fieldClass';
import type { AuthErrorCode, AuthState } from './types';

const initialState: AuthState = {};

type FieldName = 'fullName' | 'email' | 'password' | 'confirmPassword';

export function RegisterForm({ next }: { next: string }) {
  const t = useTranslations('auth');
  const [state, formAction, pending] = useActionState(registerAction, initialState);

  if (state.confirmEmail) {
    return (
      <div role="status" className="grid gap-5 text-center">
        <p className="rounded-xl bg-cream-200 px-4 py-4 text-ink-900">{t('register.confirmEmail')}</p>
        <TransitionLink
          href={`/login?next=${encodeURIComponent(next)}`}
          className="font-semibold text-burgundy-700 underline-offset-4 hover:underline"
        >
          {t('register.goToLogin')}
        </TransitionLink>
      </div>
    );
  }

  function fieldError(name: FieldName) {
    const code: AuthErrorCode | undefined = state.fieldErrors?.[name];
    return code ? (
      <p id={`${name}-error`} className="text-sm text-burgundy-700">
        {t(`errors.${code}`)}
      </p>
    ) : null;
  }

  const describedBy = (name: FieldName) =>
    state.fieldErrors?.[name] ? `${name}-error` : undefined;

  return (
    <form action={formAction} className="grid gap-5" noValidate>
      <input type="hidden" name="next" value={next} />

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

      <div className="grid gap-2">
        <label htmlFor="email" className="text-sm font-medium text-burgundy-900">
          {t('email')}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          dir="ltr"
          aria-describedby={describedBy('email')}
          className={fieldClass}
          placeholder="name@example.com"
        />
        {fieldError('email')}
      </div>

      <div className="grid gap-2">
        <label htmlFor="password" className="text-sm font-medium text-burgundy-900">
          {t('password')}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          dir="ltr"
          aria-describedby={describedBy('password')}
          className={fieldClass}
        />
        <p className="text-xs text-ink-500">{t('register.passwordHint')}</p>
        {fieldError('password')}
      </div>

      <div className="grid gap-2">
        <label htmlFor="confirmPassword" className="text-sm font-medium text-burgundy-900">
          {t('confirmPassword')}
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          dir="ltr"
          aria-describedby={describedBy('confirmPassword')}
          className={fieldClass}
        />
        {fieldError('confirmPassword')}
      </div>

      {state.error ? (
        <p role="alert" className="rounded-xl bg-burgundy-100 px-4 py-3 text-sm text-burgundy-800">
          {t(`errors.${state.error}`)}
        </p>
      ) : null}

      <Button type="submit" size="lg" disabled={pending} className="w-full px-6">
        {pending ? t('register.submitting') : t('register.submit')}
      </Button>

      <p className="text-center text-sm text-ink-700">
        {t('register.haveAccount')}{' '}
        <TransitionLink
          href={`/login?next=${encodeURIComponent(next)}`}
          className="font-semibold text-burgundy-700 underline-offset-4 hover:underline"
        >
          {t('register.login')}
        </TransitionLink>
      </p>
    </form>
  );
}
