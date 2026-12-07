-- إدارة المتجر: حالة الطلب + جدول منتجات قابل للتحرير من لوحة التحكم.

alter table public.store_orders
  add column if not exists status text not null default 'pending';

alter table public.store_orders
  add column if not exists updated_at timestamptz not null default now();

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'store_orders_status_check'
  ) then
    alter table public.store_orders
      add constraint store_orders_status_check
      check (status in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled'));
  end if;
end $$;

create table if not exists public.store_products (
  slug text primary key,
  name_ar text not null,
  name_en text not null,
  description_ar text not null default '',
  description_en text not null default '',
  category_slug text not null,
  icon text not null default 'headphones',
  image text,
  price numeric(12, 2) not null check (price >= 0),
  compare_at_price numeric(12, 2) check (compare_at_price is null or compare_at_price >= 0),
  sales integer not null default 0 check (sales >= 0),
  stock integer not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.store_products enable row level security;

revoke all on table public.store_products from anon, authenticated;
grant select, insert, update, delete on public.store_products to service_role;

insert into public.store_products (
  slug, name_ar, name_en, description_ar, description_en,
  category_slug, icon, image, price, compare_at_price, sales, stock, is_active
) values
  ('pro-wireless-headphones', 'سماعة لاسلكية احترافية', 'Pro Wireless Headphones',
   'جودة صوت عالية، عزل ممتاز للضوضاء، وبطارية تدوم لفترة أطول لتجربة استماع رائعة.',
   'High-quality sound, excellent noise isolation and a long-lasting battery for a great listening experience.',
   'electronics', 'headphones', null, 90, 110, 1820, 25, true),
  ('high-performance-laptop', 'لابتوب بأداء فائق', 'High-Performance Laptop',
   'معالج سريع وذاكرة كبيرة وشاشة عالية الدقة لتناسب العمل والدراسة والتصميم.',
   'A fast processor, plenty of memory and a high-resolution screen for work, study and design.',
   'electronics', 'laptop', null, 1290, 1460, 640, 8, true),
  ('sport-smart-watch', 'ساعة ذكية رياضية', 'Sport Smart Watch',
   'تتابع نشاطك ونبضات قلبك ونومك، بتصميم خفيف يناسب التمرين والاستخدام اليومي.',
   'Tracks your activity, heart rate and sleep in a light design made for training and everyday use.',
   'electronics', 'watch', null, 150, 190, 1250, 40, true),
  ('portable-bluetooth-speaker', 'سماعة بلوتوث محمولة', 'Portable Bluetooth Speaker',
   'صوت قوي بجهير عميق في تصميم صغير يرافقك أينما ذهبت.',
   'Powerful sound with deep bass in a compact design that goes wherever you do.',
   'electronics', 'speaker', null, 65, 80, 980, 60, true)
on conflict (slug) do nothing;
