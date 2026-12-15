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

export function syncProductVisibility(products, databaseProducts) {
  const productsById = new Map(databaseProducts.map((product) => [String(product.id), product]));
  const synchronizedProducts = products.flatMap((product) => {
    const savedProduct = productsById.get(String(product.id));
    if (savedProduct?.is_active === false) return [];
    return [
      savedProduct
        ? {
            ...product,
            is_active: true,
            personalization_enabled: savedProduct.personalization_enabled === true,
          }
        : product,
    ];
  });
  const catalogIds = new Set(products.map((product) => String(product.id)));
  const addedProducts = databaseProducts
    .filter((product) => !catalogIds.has(String(product.id)) && product.is_active !== false)
    .map((product) => catalogProductFromRow({ ...product, is_active: true }));
  return [...synchronizedProducts, ...addedProducts];
}
