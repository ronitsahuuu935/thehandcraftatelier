-- Replace the retired White gallery photo for the sheep shirt with its hanger image.
-- The new image is served from the storefront's public media directory.
update public.products as product
set
  image_url = case
    when product.image_url like '%little-brown-sheep-shirt-white-02.webp%'
      then '/media/products/little-brown-sheep-shirt-white-01.webp'
    else product.image_url
  end,
  gallery = coalesce(
    (
      select jsonb_agg(media order by position)
      from jsonb_array_elements(coalesce(product.gallery, '[]'::jsonb))
        with ordinality as images(media, position)
      where media->>'src' not like '%little-brown-sheep-shirt-white-02.webp%'
        and media->>'src' not like '%little-brown-sheep-shirt-white-hanger.webp%'
    ),
    '[]'::jsonb
  ) || jsonb_build_array(
    jsonb_build_object(
      'src', '/media/products/little-brown-sheep-shirt-white-hanger.webp',
      'color', 'White',
      'contain', true
    )
  ),
  updated_at = now()
where product.id = 2001
  and (
    product.image_url like '%little-brown-sheep-shirt-white-02.webp%'
    or product.gallery::text like '%little-brown-sheep-shirt-white-02.webp%'
  );
