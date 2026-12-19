-- Product 2009 is the canonical listing for the merged Blue Floral shirt.
-- Preserve its historical review by relinking it before removing old IDs.
do $$
begin
  if not exists (select 1 from public.products where id = 2009) then
    raise exception 'Canonical Blue Floral Vine Shirt product (id 2009) was not found';
  end if;

  if exists (
    select 1
    from public.product_reviews as old_review
    join public.product_reviews as canonical_review
      on canonical_review.order_id = old_review.order_id
     and canonical_review.product_id = 2009
    where old_review.product_id in (7, 1002)
  ) then
    raise exception 'A duplicate review exists for the same order and canonical product';
  end if;
end;
$$;

update public.product_reviews
set product_id = 2009
where product_id in (7, 1002);

delete from public.products
where id in (7, 1002)
  and is_active = false;
