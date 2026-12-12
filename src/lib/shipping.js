export const FLAT_SHIPPING_FEE = 60;

export function shippingCostFor() {
  return FLAT_SHIPPING_FEE;
}

export function shippingCostForCoupon(subtotal, city, coupon) {
  return coupon?.free_shipping || coupon?.freeShipping ? 0 : shippingCostFor(subtotal, city);
}
