import { createServiceRoleSupabase } from '@rifad/supabase/service-role';

export type UserRecord = {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  role: 'user' | 'admin';
};

function mapUser(row: {
  id: string;
  full_name: string;
  email: string;
  password_hash: string;
  created_at: string;
  role: string | null;
}): UserRecord {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    passwordHash: row.password_hash,
    createdAt: row.created_at,
    role: row.role === 'admin' ? 'admin' : 'user',
  };
}

export async function findUserByEmail(email: string) {
  const supabase = createServiceRoleSupabase();
  const { data, error } = await supabase
    .from('store_users')
    .select('id, full_name, email, password_hash, created_at, role')
    .eq('email', email.trim().toLowerCase())
    .maybeSingle();

  if (error) throw error;
  return data ? mapUser(data) : null;
}

export async function findUserById(id: string) {
  const supabase = createServiceRoleSupabase();
  const { data, error } = await supabase
    .from('store_users')
    .select('id, full_name, email, password_hash, created_at, role')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data ? mapUser(data) : null;
}

export async function createUser(input: { fullName: string; email: string; passwordHash: string }) {
  const supabase = createServiceRoleSupabase();
  const { data, error } = await supabase
    .from('store_users')
    .insert({
      full_name: input.fullName,
      email: input.email.trim().toLowerCase(),
      password_hash: input.passwordHash,
    })
    .select('id, full_name, email, password_hash, created_at, role')
    .single();

  if (error?.code === '23505') return null;
  if (error) throw error;
  return mapUser(data);
}

export async function addOrder(order: {
  id: string;
  createdAt: string;
  userId: string;
  customerName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  payment: string;
  subtotal: number;
  shipping: number;
  total: number;
  items: {
    slug: string;
    nameAr: string;
    nameEn: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
}) {
  const supabase = createServiceRoleSupabase();
  const { error } = await supabase.rpc('save_store_order', {
    p_id: order.id,
    p_created_at: order.createdAt,
    p_user_id: order.userId,
    p_customer_name: order.customerName,
    p_email: order.email,
    p_phone: order.phone,
    p_city: order.city,
    p_address: order.address,
    p_payment: order.payment,
    p_subtotal: order.subtotal,
    p_shipping: order.shipping,
    p_total: order.total,
    p_items: order.items.map((item) => ({
      slug: item.slug,
      name_ar: item.nameAr,
      name_en: item.nameEn,
      unit_price: item.unitPrice,
      quantity: item.quantity,
      line_total: item.lineTotal,
    })),
  });

  if (error) throw error;
}
