-- VELNQO catalogue and inventory foundation only.
-- Payment, checkout, order capture and payment-provider tables are intentionally excluded.
-- Apply only to a fresh staging project after reviewing the existing schema and policies.
begin;
create extension if not exists pgcrypto;

create table if not exists public.velnqo_products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null check (length(name) between 2 and 160),
  description text not null default '',
  category text not null,
  image_url text,
  is_customisable boolean not null default false,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.velnqo_product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.velnqo_products(id) on delete cascade,
  sku text not null unique,
  size text not null default 'Standard',
  colour text not null default 'Default',
  price_paise integer not null check (price_paise > 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(product_id,size,colour)
);

create index if not exists velnqo_products_active_category_idx on public.velnqo_products(category) where is_active;
create index if not exists velnqo_variants_product_active_idx on public.velnqo_product_variants(product_id) where is_active;

alter table public.velnqo_products enable row level security;
alter table public.velnqo_product_variants enable row level security;
revoke all on public.velnqo_products, public.velnqo_product_variants from anon, authenticated;
grant select on public.velnqo_products, public.velnqo_product_variants to anon, authenticated;
create policy velnqo_products_public_active on public.velnqo_products
  for select to anon, authenticated using (is_active);
create policy velnqo_variants_public_active on public.velnqo_product_variants
  for select to anon, authenticated using (
    is_active and exists (
      select 1 from public.velnqo_products p
      where p.id = product_id and p.is_active
    )
  );
commit;
