-- Refresh the public sheep-shirt gallery so the storefront stops serving its
-- previously saved product photos. The product remains editable in the admin.
update public.products
set
  image_url = '/media/products/little-brown-sheep-shirt-dusty-rose-01.webp',
  gallery = jsonb_build_array(
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-white-01.webp', 'color', 'White', 'contain', true),
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-white-hanger.webp', 'color', 'White', 'contain', true),
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-dusty-rose-01.webp', 'color', 'Dusty Rose', 'contain', true),
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-dusty-rose-02.webp', 'color', 'Dusty Rose', 'contain', true),
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-ivory-01.webp', 'color', 'Ivory', 'contain', true),
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-ivory-02.webp', 'color', 'Ivory', 'contain', true),
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-sage-green-01.webp', 'color', 'Sage Green', 'contain', true),
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-sage-green-02.webp', 'color', 'Sage Green', 'contain', true),
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-lavender-01.webp', 'color', 'Lavender', 'contain', true),
    jsonb_build_object('src', '/media/products/little-brown-sheep-shirt-lavender-02.webp', 'color', 'Lavender', 'contain', true)
  ),
  updated_at = now()
where id = 2001;
