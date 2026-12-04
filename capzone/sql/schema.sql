-- ========== جدول المنتجات ==========
create extension if not exists "pgcrypto";

create table if not exists public.products (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(name) between 2 and 120),
  description  text not null default '',
  price        integer not null check (price >= 0),
  image_url    text,
  image_path   text,
  category     text not null check (category in ('hats', 'perfumes')),
  is_available boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists products_category_available_idx
  on public.products (category, is_available);

-- تحديث updated_at تلقائياً عند كل تعديل
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ========== الحماية (RLS) ==========
alter table public.products enable row level security;

drop policy if exists "public reads available products" on public.products;
create policy "public reads available products"
  on public.products for select
  to anon, authenticated
  using (is_available = true);

drop policy if exists "owner reads all products" on public.products;
create policy "owner reads all products"
  on public.products for select
  to authenticated
  using (true);

drop policy if exists "owner inserts products" on public.products;
create policy "owner inserts products"
  on public.products for insert
  to authenticated
  with check (true);

drop policy if exists "owner updates products" on public.products;
create policy "owner updates products"
  on public.products for update
  to authenticated
  using (true) with check (true);

drop policy if exists "owner deletes products" on public.products;
create policy "owner deletes products"
  on public.products for delete
  to authenticated
  using (true);

-- ========== تخزين الصور ==========
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

drop policy if exists "public reads product images" on storage.objects;
create policy "public reads product images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "owner uploads product images" on storage.objects;
create policy "owner uploads product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "owner updates product images" on storage.objects;
create policy "owner updates product images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images');

drop policy if exists "owner deletes product images" on storage.objects;
create policy "owner deletes product images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images');