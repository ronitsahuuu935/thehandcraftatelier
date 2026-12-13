import test from "node:test";
import assert from "node:assert/strict";
import { syncProductVisibility } from "../src/lib/catalog.js";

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
