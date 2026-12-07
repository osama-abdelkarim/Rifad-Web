'use server';

import { revalidatePath } from 'next/cache';
import { createServiceRoleSupabase } from '@rifad/supabase/service-role';
import { categorySlugs } from '@/config/categories';
import { productIcons } from '@/config/products';
import { isOrderStatus } from '@/features/admin/orderStatus';
import { redirect } from '@/i18n/navigation';
import { toLocale } from '@/i18n/routing';
import { requireAdmin } from '@/server/admin';

function field(data: FormData, key: string) {
  return String(data.get(key) ?? '').trim();
}

function numberField(data: FormData, key: string) {
  const raw = field(data, key);
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

function localeOf(data: FormData) {
  return toLocale(field(data, 'locale'));
}

/** تغيير حالة الطلب من صفحة تفاصيل الطلب. */
export async function updateOrderStatusAction(formData: FormData) {
  const locale = localeOf(formData);
  await requireAdmin(locale);
  const id = field(formData, 'id');
  const status = field(formData, 'status');
  if (!id || !isOrderStatus(status)) return;

  const supabase = createServiceRoleSupabase();
  await supabase
    .from('store_orders')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id);

  revalidatePath(`/${locale}/admin`);
  revalidatePath(`/${locale}/admin/orders`);
  revalidatePath(`/${locale}/admin/orders/${id}`);
}

/** حذف طلب نهائيًا (وبنوده معه بالـ cascade). */
export async function deleteOrderAction(formData: FormData) {
  const locale = localeOf(formData);
  await requireAdmin(locale);
  const id = field(formData, 'id');
  if (!id) return;

  const supabase = createServiceRoleSupabase();
  await supabase.from('store_orders').delete().eq('id', id);

  revalidatePath(`/${locale}/admin`);
  revalidatePath(`/${locale}/admin/orders`);
  redirect({ href: '/admin/orders?deleted=1', locale });
}

/** إنشاء منتج جديد أو تحديث منتج موجود من صفحة المنتجات. */
export async function saveProductAction(formData: FormData) {
  const locale = localeOf(formData);
  await requireAdmin(locale);

  const mode = field(formData, 'mode') === 'create' ? 'create' : 'update';
  const slug = field(formData, 'slug').toLowerCase();
  const nameAr = field(formData, 'name_ar');
  const nameEn = field(formData, 'name_en');
  const category = field(formData, 'category_slug');
  const icon = field(formData, 'icon');
  const price = numberField(formData, 'price');
  const compareAt = numberField(formData, 'compare_at_price');
  const sales = numberField(formData, 'sales');
  const stock = numberField(formData, 'stock');

  const back = (code: string) => redirect({ href: `/admin/products?error=${code}`, locale });

  if (!/^[a-z0-9-]{2,60}$/.test(slug)) return back('slug');
  if (!nameAr || !nameEn) return back('names');
  if (price === null || price < 0) return back('price');
  if (!(categorySlugs as readonly string[]).includes(category)) return back('category');
  if (!(productIcons as readonly string[]).includes(icon)) return back('icon');

  const payload = {
    slug,
    name_ar: nameAr,
    name_en: nameEn,
    description_ar: field(formData, 'description_ar'),
    description_en: field(formData, 'description_en'),
    category_slug: category,
    icon,
    image: field(formData, 'image') || null,
    price,
    compare_at_price: compareAt !== null && compareAt > 0 ? compareAt : null,
    sales: sales ?? 0,
    stock: stock ?? 0,
    is_active: field(formData, 'is_active') === 'on',
    updated_at: new Date().toISOString(),
  };

  const supabase = createServiceRoleSupabase();
  const { error } =
    mode === 'create'
      ? await supabase.from('store_products').insert(payload)
      : await supabase.from('store_products').update(payload).eq('slug', slug);

  if (error) return back(error.code === '23505' ? 'duplicate' : 'failed');

  revalidatePath(`/${locale}/admin`);
  revalidatePath(`/${locale}/admin/products`);
  revalidatePath(`/${locale}`);
  revalidatePath(`/${locale}/categories/${category}`);
  revalidatePath(`/${locale}/categories/${category}/${slug}`);
  redirect({ href: '/admin/products?saved=1', locale });
}

/** حذف منتج من الكتالوج. */
export async function deleteProductAction(formData: FormData) {
  const locale = localeOf(formData);
  await requireAdmin(locale);
  const slug = field(formData, 'slug').toLowerCase();
  if (!slug) return;

  const supabase = createServiceRoleSupabase();
  await supabase.from('store_products').delete().eq('slug', slug);

  revalidatePath(`/${locale}/admin`);
  revalidatePath(`/${locale}/admin/products`);
  revalidatePath(`/${locale}`);
  redirect({ href: '/admin/products?deleted=1', locale });
}
