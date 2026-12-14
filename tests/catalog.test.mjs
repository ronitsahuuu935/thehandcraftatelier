import test from "node:test";
import assert from "node:assert/strict";
import { activeCatalogProducts, syncProductVisibility } from "../src/lib/catalog.js";

test("admin catalog can retain hidden products while sending only active products to the storefront", () => {
  const products = [{ id: 1, is_active: true }, { id: 2, is_active: false }, { id: 3 }];

  assert.deepEqual(activeCatalogProducts(products), [{ id: 1, is_active: true }, { id: 3 }]);
});

test("catalog sync hides inactive products and updates active product settings", () => {
  const catalog = [
    { id: 1, name: "Available", personalization_enabled: false },
    { id: 2, name: "Hidden", personalization_enabled: true },
    { id: 3, name: "Local fallback" },
  ];

  assert.deepEqual(
    syncProductVisibility(catalog, [
      { id: 1, is_active: true, personalization_enabled: true },
      { id: 2, is_active: false, personalization_enabled: true },
    ]),
    [
      {
        id: 1,
        name: "Available",
        is_active: true,
        personalization_enabled: true,
      },
      { id: 3, name: "Local fallback" },
    ],
  );
});
