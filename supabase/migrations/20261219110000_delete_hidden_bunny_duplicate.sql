-- Remove the hidden duplicate Bunny shirt; keep its order JSON snapshots intact.
do $$
begin
  if not exists (select 1 from public.products where id = 2004 and is_active = true) then
    raise exception 'Visible Woodland Bunny Garden Shirt (id 2004) was not found';
  end if;
end;
$$;

delete from public.products
where id = 1001
  and name = 'Woodland Bunny Shirt'
  and is_active = false;
