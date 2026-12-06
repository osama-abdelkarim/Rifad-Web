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

/** هل صاحب الجلسة الحالية admin؟ */
async function isAdminSession() {
  try {
    const user = await getCurrentUser();
    if (!user) return false;
    const supabase = createServiceRoleSupabase();
    const { data, error } = await supabase
      .from('store_users')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();
    return !error && data?.role === 'admin';
  } catch {
    return false;
  }
}

export async function SiteHeader() {
  const site = await getTranslations('site');
  const a11y = await getTranslations('a11y');
  const locale = await getLocale();
  const admin = await isAdminSession();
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
          <AccountButton />
          <CartButton />
          <span className="hidden h-7 w-px bg-cream-300 sm:block" aria-hidden="true" />
          <LanguageSwitcher />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
