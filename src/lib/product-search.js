// Tags use the existing comma-separated catalog field, editable in the admin panel.
export const productTags = (product) =>
  [...(Array.isArray(product.tags) ? product.tags : []), ...String(product.tag || "").split(/[,#]/)]
    .map((tag) => tag.trim())
    .filter(Boolean);

const normalize = (value) =>
  String(value || "")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

export function matchesProductSearch(product, query) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const text = normalize(
    [
      product.name,
      product.category,
      product.description,
      ...productTags(product),
      ...(product.gallery || []).map((item) => item.color),
    ].join(" "),
  );
  return terms.every((term) => text.includes(term));
}

export function productBadge(product) {
  return productTags(product).find((tag) => /^(new|bestseller|personalized)$/i.test(tag));
}
