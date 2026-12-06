create table public.store_users (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now(),
  constraint store_users_email_lowercase check (email = lower(email))
);

create table public.store_orders (
  id text primary key,
  created_at timestamptz not null,
  user_id uuid not null references public.store_users(id),
  customer_name text not null,
  email text not null,
  phone text not null,
  city text not null,
  address text not null,
  payment text not null,
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  shipping numeric(12, 2) not null check (shipping >= 0),
  total numeric(12, 2) not null check (total >= 0)
);

create table public.store_order_items (
  order_id text not null references public.store_orders(id) on delete cascade,
  slug text not null,
  name_ar text not null,
  name_en text not null,
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  quantity integer not null check (quantity between 1 and 99),
  line_total numeric(12, 2) not null check (line_total >= 0),
  primary key (order_id, slug)
);

alter table public.store_users enable row level security;
alter table public.store_orders enable row level security;
alter table public.store_order_items enable row level security;

revoke all on table public.store_users, public.store_orders, public.store_order_items
  from anon, authenticated;
grant select, insert, update, delete on table public.store_users, public.store_orders,
  public.store_order_items to service_role;

create function public.save_store_order(
  p_id text,
  p_created_at timestamptz,
  p_user_id uuid,
  p_customer_name text,
  p_email text,
  p_phone text,
  p_city text,
  p_address text,
  p_payment text,
  p_subtotal numeric,
  p_shipping numeric,
  p_total numeric,
  p_items jsonb
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.store_orders (
    id, created_at, user_id, customer_name, email, phone, city, address,
    payment, subtotal, shipping, total
  ) values (
    p_id, p_created_at, p_user_id, p_customer_name, p_email, p_phone, p_city,
    p_address, p_payment, p_subtotal, p_shipping, p_total
  );

  insert into public.store_order_items (
    order_id, slug, name_ar, name_en, unit_price, quantity, line_total
  )
  select
    p_id, item.slug, item.name_ar, item.name_en, item.unit_price, item.quantity, item.line_total
  from jsonb_to_recordset(p_items) as item(
    slug text,
    name_ar text,
    name_en text,
    unit_price numeric,
    quantity integer,
    line_total numeric
  );
end;
$$;

revoke all on function public.save_store_order(
  text, timestamptz, uuid, text, text, text, text, text, text, numeric, numeric, numeric, jsonb
) from public, anon, authenticated;
grant execute on function public.save_store_order(
  text, timestamptz, uuid, text, text, text, text, text, text, numeric, numeric, numeric, jsonb
) to service_role;
