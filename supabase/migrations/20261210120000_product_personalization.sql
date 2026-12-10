alter table public.products
  add column if not exists personalization_enabled boolean not null default false;
