export function syncProductVisibility(products, databaseProducts) {
  const productsById = new Map(databaseProducts.map((product) => [String(product.id), product]));
  return products.flatMap((product) => {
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
}
