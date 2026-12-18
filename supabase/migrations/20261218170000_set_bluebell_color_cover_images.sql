-- Use full-shirt photos as the color swatch covers for Lavender and Sage Green.
with gallery_items as (
  select
    image.value as media,
    image.ordinality,
    min(image.ordinality) over (
      partition by coalesce(nullif(image.value->>'color', ''), 'White')
    ) as color_order
  from public.products as product
  cross join lateral jsonb_array_elements(
    case when jsonb_typeof(product.gallery) = 'array'
      then product.gallery else '[]'::jsonb end
  ) with ordinality as image(value, ordinality)
  where product.id = 2009
), reordered_gallery as (
  select jsonb_agg(
    media
    order by
      color_order,
      case
        when media->>'color' = 'Lavender'
          and media->>'src' like '%bluebell-garden-embroidered-shirt-lavender-04.webp%' then 0
        when media->>'color' = 'Sage Green'
          and media->>'src' like '%bluebell-garden-embroidered-shirt-sage-green-03.webp%' then 0
        else 1
      end,
      ordinality
  ) as gallery
  from gallery_items
)
update public.products as product
set gallery = reordered_gallery.gallery,
    updated_at = now()
from reordered_gallery
where product.id = 2009;
