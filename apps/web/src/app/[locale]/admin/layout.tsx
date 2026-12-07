import type { ReactNode } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { toLocale } from '@/i18n/routing';
import { requireAdmin } from '@/server/admin';

type AdminLayoutProps = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

const nav = [
  { href: '/admin', ar: 'لوحة التحكم', en: 'Dashboard' },
  { href: '/admin/orders', ar: 'الطلبات', en: 'Orders' },
  { href: '/admin/products', ar: 'المنتجات', en: 'Products' },
] as const;

/** إطار لوحة التحكم: التحقق من صلاحية الإدارة ثم شريط التنقل بين صفحات اللوحة. */
export default async function AdminLayout({ children, params }: AdminLayoutProps) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  await requireAdmin(locale);

  return (
    <div className="min-h-[60vh]">
      <div className="border-b border-cream-300 bg-cream-200/60">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3 text-sm">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full bg-cream-50 px-4 py-2 font-medium text-burgundy-900 ring-1 ring-cream-300 transition-colors hover:bg-cream-100"
            >
              {locale === 'ar' ? item.ar : item.en}
            </Link>
          ))}
        </nav>
      </div>
      {children}
    </div>
  );
}
