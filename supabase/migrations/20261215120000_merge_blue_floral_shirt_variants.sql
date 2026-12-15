-- Merge three listings for the same embroidered shirt into product 2009.
-- Existing order and review references stay attached to their original product IDs.
do $$
begin
  if not exists (select 1 from public.products where id = 2009) then
    raise exception 'Canonical Blue Floral Vine Shirt product (id 2009) was not found';
  end if;
end;
$$;

with gallery_items as (
  select
    p.id as product_id,
    e.ordinality,
    case p.id when 2009 then 0 when 7 then 1 else 2 end as source_priority,
    e.value as media
  from public.products p
  cross join lateral jsonb_array_elements(
    case when jsonb_typeof(p.gallery) = 'array' then p.gallery else '[]'::jsonb end
  ) with ordinality as e(value, ordinality)
  where p.id in (7, 1002, 2009)
  union all
  select
    2009,
    1,
    3,
    '{"src":"/media/products/bluebell-garden-embroidered-shirt-sky-blue-01.webp","color":"Sky Blue","contain":true}'::jsonb
), normalized as (
  select
    product_id,
    ordinality,
    source_priority,
    coalesce(nullif(media->>'src', ''), nullif(media->>'source', '')) as image_source,
    media || jsonb_build_object(
      'color',
      case lower(trim(coalesce(nullif(media->>'color', ''), 'White')))
        when 'dusty rose' then 'Dusty Rose'
        when 'dusty pink' then 'Dusty Rose'
        when 'ivory' then 'Ivory'
        when 'lavender' then 'Lavender'
        when 'sage green' then 'Sage Green'
        when 'white' then 'White'
        when 'sky blue' then 'Sky Blue'
        when 'powder blue' then 'Sky Blue'
        else trim(coalesce(nullif(media->>'color', ''), 'White'))
      end
    ) as media
  from gallery_items
), unique_images as (
  select distinct on (image_source)
    image_source,
    media,
    source_priority,
    ordinality
  from normalized
  where image_source is not null
  order by image_source, source_priority, ordinality
), merged_gallery as (
  select jsonb_agg(media order by source_priority, ordinality) as gallery
  from unique_images
)
update public.products as canonical
set
  name = 'Blue Floral Vine Shirt',
  price = 999,
  gallery = merged_gallery.gallery,
  image_url = merged_gallery.gallery->0->>'src',
  is_active = true,
  updated_at = now()
from merged_gallery
where canonical.id = 2009;

-- Keep old IDs intact for historic orders and reviews, while removing duplicate listings.
update public.products
set is_active = false, updated_at = now()
where id in (7, 1002);
