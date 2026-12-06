import Image from 'next/image';
import { LayoutDashboard } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';
import { createServiceRoleSupabase } from '@rifad/supabase/service-role';
import { TransitionLink } from '@/components/navigation/TransitionLink';
import { AccountButton } from '@/features/auth/AccountButton';
import { CartButton } from './CartButton';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MobileNav } from './MobileNav';
import { NavLinks } from './NavLinks';
import { getCurrentUser } from '@/server/session';

type HeaderAccount = { fullName: string; avatarUrl: string | null; admin: boolean };

/** بيانات صاحب الجلسة الحالية للهيدر (الاسم والصورة ودور الإدارة). */
async function loadHeaderAccount(): Promise<HeaderAccount | null> {
  try {
    const user = await getCurrentUser();
    if (!user) return null;
    const supabase = createServiceRoleSupabase();
    const { data, error } = await supabase
      .from('store_users')
      .select('full_name, avatar_url, role')
      .eq('id', user.id)
      .maybeSingle();
    if (error || !data) return null;
    const row = data as { full_name: string; avatar_url: string | null; role: string | null };
    return { fullName: row.full_name, avatarUrl: row.avatar_url ?? null, admin: row.role === 'admin' };
  } catch {
    return null;
  }
}

export async function SiteHeader() {
  const site = await getTranslations('site');
  const a11y = await getTranslations('a11y');
  const locale = await getLocale();
  const account = await loadHeaderAccount();
  const admin = account?.admin ?? false;
  const dashboardLabel = locale === 'ar' ? 'لوحة التحكم' : 'Dashboard';

  return (
    <header className="site-header relative z-30 bg-cream-100">
      <div className="mx-auto flex h-20 max-w-[90rem] items-center justify-between gap-4 px-5 md:h-24 md:px-10">
        <TransitionLink
          href="/"
          aria-label={a11y('home', { name: site('name') })}
          className="shrink-0"
        >
          <Image
            src="/brand/logo.webp"
            alt={site('name')}
            width={720}
            height={406}
            priority
            sizes="(min-width: 768px) 150px, 100px"
            className="h-auto w-[100px] md:w-[150px]"
          />
        </TransitionLink>

        <nav aria-label={a11y('mainNav')} className="hidden lg:block">
          <NavLinks variant="desktop" className="flex items-center gap-8 text-lg xl:gap-12" />
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {admin ? (
            <TransitionLink
              href="/admin"
              aria-label={dashboardLabel}
              className="hidden items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-burgundy-800 transition-colors hover:bg-burgundy-100 sm:flex"
            >
              <LayoutDashboard className="size-5" strokeWidth={1.6} aria-hidden="true" />
              <span>{dashboardLabel}</span>
            </TransitionLink>
          ) : null}
          <AccountButton
            user={account ? { fullName: account.fullName, avatarUrl: account.avatarUrl } : null}
          />
          <CartButton />
          <span className="hidden h-7 w-px bg-cream-300 sm:block" aria-hidden="true" />
          <LanguageSwitcher />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
