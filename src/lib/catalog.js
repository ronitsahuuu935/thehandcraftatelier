export function catalogProductFromRow(
  row,
  {
    resolveImage = (source) => source,
    resolveGalleryItem = (item) => item,
    sizesFallback = [],
  } = {},
) {
  const image = resolveImage(row.image_url) || "/media/images/logo.webp";
  return {
    ...row,
    image,
    gallery:
      Array.isArray(row.gallery) && row.gallery.length
        ? row.gallery.map(resolveGalleryItem)
        : [{ src: image }],
    sizes: Array.isArray(row.sizes) && row.sizes.length ? row.sizes : sizesFallback,
    stock_quantity: row.stock_quantity ?? null,
    personalization_enabled: row.personalization_enabled === true,
  };
}

export function activeCatalogProducts(products) {
  return products.filter((product) => product.is_active !== false);
}

export function syncProductVisibility(products, databaseProducts, options) {
  const productsById = new Map(databaseProducts.map((product) => [String(product.id), product]));
  const synchronizedProducts = products.flatMap((product) => {
    const savedProduct = productsById.get(String(product.id));
    if (!savedProduct || savedProduct.is_active !== true) return [];
    const savedCatalogProduct = catalogProductFromRow(savedProduct, options);
    const hasSavedGallery = Array.isArray(savedProduct.gallery) && savedProduct.gallery.length > 0;
    return [
      {
        ...product,
        ...savedCatalogProduct,
        image: savedProduct.image_url ? savedCatalogProduct.image : product.image,
        gallery: hasSavedGallery ? savedCatalogProduct.gallery : product.gallery,
        sizes:
          Array.isArray(savedProduct.sizes) && savedProduct.sizes.length
            ? savedCatalogProduct.sizes
            : product.sizes,
        stock_quantity: savedProduct.stock_quantity ?? product.stock_quantity ?? null,
        is_active: true,
        personalization_enabled: savedProduct.personalization_enabled === true,
      },
    ];
  });
  const catalogIds = new Set(products.map((product) => String(product.id)));
  const addedProducts = databaseProducts
    .filter((product) => !catalogIds.has(String(product.id)) && product.is_active === true)
    .map((product) => catalogProductFromRow({ ...product, is_active: true }, options));
  return [...synchronizedProducts, ...addedProducts];
}
