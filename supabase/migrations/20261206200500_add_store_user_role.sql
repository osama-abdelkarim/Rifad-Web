-- دور المستخدم في المتجر: 'user' افتراضيًا، و'admin' لحساب الإدارة الوحيد.
alter table public.store_users
  add column role text not null default 'user'
  constraint store_users_role_check check (role in ('user', 'admin'));
