alter table public.discounts
  add column if not exists minimum_purchase_amount numeric(12, 2);

alter table public.discounts
  drop constraint if exists discounts_minimum_purchase_amount_nonnegative;

alter table public.discounts
  add constraint discounts_minimum_purchase_amount_nonnegative
  check (minimum_purchase_amount is null or minimum_purchase_amount >= 0);
