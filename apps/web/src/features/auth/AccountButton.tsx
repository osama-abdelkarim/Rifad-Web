'use client';

import { User } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { TransitionLink } from '@/components/navigation/TransitionLink';

const buttonClass =
  'grid size-11 place-items-center overflow-hidden rounded-full text-burgundy-800 transition-colors hover:bg-burgundy-100';

type AccountButtonProps = {
  user: { fullName: string; avatarUrl: string | null } | null;
};

function initialsOf(fullName: string) {
  return fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

/** زر الحساب في الهيدر: دخول للزائر، وصفحة الحساب للمستخدم المسجّل. */
export function AccountButton({ user }: AccountButtonProps) {
  const t = useTranslations('account');

  if (!user) {
    return (
      <TransitionLink href="/login" aria-label={t('login')} className={buttonClass}>
        <User className="size-6" strokeWidth={1.6} aria-hidden="true" />
      </TransitionLink>
    );
  }

  return (
    <TransitionLink
      href="/account"
      aria-label={t('login')}
      title={user.fullName}
      className={buttonClass}
    >
      {user.avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.avatarUrl}
          alt={user.fullName}
          width={44}
          height={44}
          className="size-11 object-cover"
        />
      ) : (
        <span className="grid size-11 place-items-center rounded-full bg-burgundy-100 text-sm font-semibold text-burgundy-900">
          {initialsOf(user.fullName)}
        </span>
      )}
    </TransitionLink>
  );
}
