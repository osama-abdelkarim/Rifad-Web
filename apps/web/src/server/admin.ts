import { notFound } from 'next/navigation';
import { createServiceRoleSupabase } from '@rifad/supabase/service-role';
import { redirect } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getCurrentUser, type SessionUser } from './session';

/**
 * حماية صفحات ووظائف لوحة التحكم: لازم جلسة متجر، وصاحب الجلسة لازم يكون admin.
 * غير المسجل يذهب لتسجيل الدخول، والمستخدم العادي يحصل على 404.
 */
export async function requireAdmin(locale: Locale): Promise<SessionUser> {
  const user = await getCurrentUser().catch(() => null);
  if (!user) {
    redirect({ href: '/login', locale });
    throw new Error('unauthenticated');
  }

  const supabase = createServiceRoleSupabase();
  const { data, error } = await supabase
    .from('store_users')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (error || data?.role !== 'admin') notFound();
  return user;
}
