-- Replace duplicate, previously saved Supabase image URLs with the current
-- catalogue galleries. Keep each product's chosen hanger cover first by color.
update public.products
set
  image_url = '/media/products/little-brown-sheep-shirt-dusty-rose-01.webp',
  gallery = jsonb_build_array(
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-dusty-rose-01.webp', 'color', 'Dusty Rose', 'contain', true),
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-dusty-rose-02.webp', 'color', 'Dusty Rose', 'contain', true),
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-ivory-01.webp', 'color', 'Ivory', 'contain', true),
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-ivory-02.webp', 'color', 'Ivory', 'contain', true),
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-sage-green-01.webp', 'color', 'Sage Green', 'contain', true),
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-sage-green-02.webp', 'color', 'Sage Green', 'contain', true),
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-lavender-01.webp', 'color', 'Lavender', 'contain', true),
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-lavender-02.webp', 'color', 'Lavender', 'contain', true),
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-white-01.webp', 'color', 'White', 'contain', true),
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-white-hanger.webp', 'color', 'White', 'contain', true)
  ),
  updated_at = now()
where id = 2001;

update public.products
set
  image_url = '/media/products/bluebell-garden-embroidered-shirt-dusty-rose-01.webp',
  gallery = jsonb_build_array(
    jsonb_build_object('src', '/media/products/bluebell-garden-embroidered-shirt-dusty-rose-01.webp', 'color', 'Dusty Rose', 'contain', true),
    jsonb_build_object('src', '/media/products/bluebell-garden-embroidered-shirt-dusty-rose-02.webp', 'color', 'Dusty Rose', 'contain', true),
    jsonb_build_object('src', '/media/products/bluebell-garden-embroidered-shirt-dusty-rose-03.webp', 'color', 'Dusty Rose', 'contain', true),
    jsonb_build_object('src', '/media/products/bluebell-garden-embroidered-shirt-dusty-rose-04.webp', 'color', 'Dusty Rose', 'contain', true),
    jsonb_build_object('src', '/media/products/bluebell-garden-embroidered-shirt-ivory-01.webp', 'color', 'Ivory', 'contain', true),
    jsonb_build_object('src', '/media/products/bluebell-garden-embroidered-shirt-ivory-02.webp', 'color', 'Ivory', 'contain', true),
    jsonb_build_object('src', '/media/products/bluebell-garden-embroidered-shirt-ivory-03.webp', 'color', 'Ivory', 'contain', true),
    jsonb_build_object('src', '/media/products/bluebell-garden-embroidered-shirt-ivory-04.webp', 'color', 'Ivory', 'contain', true),
    jsonb_build_object('src', '/media/products/bluebell-garden-embroidered-shirt-lavender-04.webp', 'color', 'Lavender', 'contain', true),
    jsonb_build_object('src', '/media/products/bluebell-garden-embroidered-shirt-lavender-01.webp', 'color', 'Lavender', 'contain', true),
    jsonb_build_object('src', '/media/products/bluebell-garden-embroidered-shirt-lavender-02.webp', 'color', 'Lavender', 'contain', true),
    jsonb_build_object('src', '/media/products/bluebell-garden-embroidered-shirt-lavender-03.webp', 'color', 'Lavender', 'contain', true),
    jsonb_build_object('src', '/media/products/bluebell-garden-embroidered-shirt-sage-green-03.webp', 'color', 'Sage Green', 'contain', true),
    jsonb_build_object('src', '/media/products/bluebell-garden-embroidered-shirt-sage-green-01.webp', 'color', 'Sage Green', 'contain', true),
    jsonb_build_object('src', '/media/products/bluebell-garden-embroidered-shirt-sage-green-02.webp', 'color', 'Sage Green', 'contain', true),
    jsonb_build_object('src', '/media/products/bluebell-garden-embroidered-shirt-sage-green-04.webp', 'color', 'Sage Green', 'contain', true)
  ),
  updated_at = now()
where id = 2009;
