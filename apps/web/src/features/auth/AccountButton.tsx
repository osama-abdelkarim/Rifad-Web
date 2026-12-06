'use client';

import { LogOut, User } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { TransitionLink } from '@/components/navigation/TransitionLink';
import { useRouter } from '@/i18n/navigation';
import { logoutAction } from './actions';
import { AUTH_CHANGED_EVENT, useUser } from './useUser';

const buttonClass =
  'grid size-11 place-items-center rounded-full text-burgundy-800 transition-colors hover:bg-burgundy-100';

/** زر الحساب في الهيدر: دخول للزائر، وخروج للمستخدم المسجّل. */
export function AccountButton() {
  const t = useTranslations('account');
  const router = useRouter();
  const { user, ready } = useUser();

  async function signOut() {
    await logoutAction();
    window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
    router.refresh();
  }

  if (!ready) return <span className="size-11" aria-hidden="true" />;

  if (!user) {
    return (
      <TransitionLink href="/login" aria-label={t('login')} className={buttonClass}>
        <User className="size-6" strokeWidth={1.6} aria-hidden="true" />
      </TransitionLink>
    );
  }

  return (
    <button
      type="button"
      onClick={signOut}
      aria-label={t('logout')}
      title={user.fullName}
      className={buttonClass}
    >
      <LogOut className="size-6" strokeWidth={1.6} aria-hidden="true" />
    </button>
  );
}
