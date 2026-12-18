-- The Sky Blue photo is a close-up of the shared embroidery pattern, not a
-- separate color. Include it in every color's gallery while keeping each
-- color's own product photo as its cover.
update public.products
set gallery = jsonb_build_array(
  jsonb_build_object('src', '/media/products/woodland-bunny-garden-shirt-dusty-rose-01.webp', 'color', 'Dusty Rose', 'contain', true),
  jsonb_build_object('src', '/media/products/woodland-bunny-garden-shirt-sky-blue-01.webp', 'color', 'Dusty Rose', 'contain', true),
  jsonb_build_object('src', '/media/products/woodland-bunny-garden-shirt-sage-green-01.webp', 'color', 'Sage Green', 'contain', true),
  jsonb_build_object('src', '/media/products/woodland-bunny-garden-shirt-sky-blue-01.webp', 'color', 'Sage Green', 'contain', true),
  jsonb_build_object('src', '/media/products/woodland-bunny-garden-shirt-white-01.webp', 'color', 'White', 'contain', true),
  jsonb_build_object('src', '/media/products/woodland-bunny-garden-shirt-sky-blue-01.webp', 'color', 'White', 'contain', true),
  jsonb_build_object('src', '/media/products/woodland-bunny-garden-shirt-ivory-01.webp', 'color', 'Ivory', 'contain', true),
  jsonb_build_object('src', '/media/products/woodland-bunny-garden-shirt-sky-blue-01.webp', 'color', 'Ivory', 'contain', true),
  jsonb_build_object('src', '/media/products/woodland-bunny-garden-shirt-lavender-01.webp', 'color', 'Lavender', 'contain', true),
  jsonb_build_object('src', '/media/products/woodland-bunny-garden-shirt-sky-blue-01.webp', 'color', 'Lavender', 'contain', true)
),
updated_at = now()
where id = 2004;
