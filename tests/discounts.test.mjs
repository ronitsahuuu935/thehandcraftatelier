import test from "node:test";
import assert from "node:assert/strict";
import { categoryDiscount, meetsMinimumPurchase } from "../src/lib/discounts.js";
import { shippingCostFor, shippingCostForCoupon } from "../src/lib/shipping.js";

test("minimum purchase is optional and accepts the exact threshold", () => {
  assert.equal(meetsMinimumPurchase({}, 0), true);
  assert.equal(meetsMinimumPurchase({ minimum_purchase_amount: 500 }, 500), true);
  assert.equal(meetsMinimumPurchase({ minimumPurchaseAmount: 500 }, 499.99), false);
});

test("minimum purchase is checked before discounting eligible products", () => {
  const coupon = {
    type: "Percentage",
    value: 10,
    applicable_to: '["Shirts"]',
    minimum_purchase_amount: 1000,
  };
  const items = [
    { category: "Shirts", price: 600, quantity: 1 },
    { category: "Accessories", price: 500, quantity: 1 },
  ];

  assert.equal(meetsMinimumPurchase(coupon, 1100), true);
  assert.equal(categoryDiscount(coupon, items), 60);
  assert.equal(meetsMinimumPurchase(coupon, 999), false);
});

test("free-shipping coupons waive shipping while other coupons keep the standard fee", () => {
  assert.equal(shippingCostForCoupon(1000, "Jaipur", { free_shipping: true }), 0);
  assert.equal(shippingCostForCoupon(1000, "Jaipur", { freeShipping: true }), 0);
  assert.equal(shippingCostForCoupon(1000, "Jaipur", { free_shipping: false }), 60);
  assert.equal(shippingCostForCoupon(1000, "Jaipur", null), 60);
});

test("standard shipping stays flat at the homepage threshold and above", () => {
  for (const subtotal of [1997, 1998, 1999, 2997]) {
    const shipping = shippingCostFor(subtotal);
    assert.equal(shipping, 60, `shipping for ₹${subtotal}`);
    assert.equal(subtotal + shipping, subtotal + 60, `total for ₹${subtotal}`);
  }
  assert.equal(shippingCostForCoupon(2997, "Jaipur", { free_shipping: true }), 0);
});
