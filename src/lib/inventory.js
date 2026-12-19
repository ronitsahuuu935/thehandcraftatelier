import { colorOptionsForProduct, photoForColor } from "./product-variants.js";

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
    const units = Number(item.quantity ?? 1);
    if (!Number.isInteger(units) || units < 1) return "Choose a valid quantity.";
    // Validate each selection before combining quantities for the same product.
    const product = products.find((candidate) => String(candidate.id) === id);
    if (!product) return "A product in your bag is no longer available.";
    const gallery = Array.isArray(product.gallery) ? product.gallery : [];
    const color = String(item.color || "").trim();
    const colors = colorOptionsForProduct(gallery);
    if (colors.length && !color) return "Select a color for " + product.name + ".";
    if (color && (!colors.includes(color) || !photoForColor(gallery, color)))
      return "The selected color for " + product.name + " is unavailable. Please choose it again.";
    const quantity = (totals.get(id) || 0) + units;
    if (quantity > MAX_ORDER_QUANTITY) return BULK_ORDER_MESSAGE;
    totals.set(id, quantity);
    if (!canPurchase(product, quantity))
      return `${product.name} is out of stock or the requested quantity is unavailable.`;
  }
  return "";
}
