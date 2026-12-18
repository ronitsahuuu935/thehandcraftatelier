export const MAX_ORDER_QUANTITY = 100;
export const BULK_ORDER_MESSAGE =
  "For such a bulk order, contact our support directly from our Contact Us page.";

export function canPurchase(product, quantity = 1) {
  if (!product || product.is_active === false || !Number.isInteger(quantity) || quantity < 1)
    return false;
  return quantity <= MAX_ORDER_QUANTITY;
}

export function cartAvailabilityError(items, products) {
  const totals = new Map();
  for (const item of items) {
    const id = String(item.product_id ?? item.id);
    const quantity = Number(item.quantity ?? 1);
    if (!Number.isInteger(quantity) || quantity < 1) return "Choose a valid quantity.";
    totals.set(id, (totals.get(id) || 0) + quantity);
  }
  for (const [id, quantity] of totals) {
    if (quantity > MAX_ORDER_QUANTITY) return BULK_ORDER_MESSAGE;
    const product = products.find((candidate) => String(candidate.id) === id);
    if (!product) return "A product in your bag is no longer available.";
    if (!canPurchase(product, quantity))
      return `${product.name} is out of stock or the requested quantity is unavailable.`;
  }
  return "";
}
