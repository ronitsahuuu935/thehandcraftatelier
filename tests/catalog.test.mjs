import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { activeCatalogProducts, syncProductVisibility } from "../src/lib/catalog.js";
import { matchesProductSearch } from "../src/lib/product-search.js";
import {
  colorOptionsForProduct,
  galleryForColor,
  productSelectionForCart,
} from "../src/lib/product-variants.js";

const products = JSON.parse(
  readFileSync(new URL("../src/data/products.json", import.meta.url), "utf8"),
);

test("admin catalog can retain hidden products while sending only active products to the storefront", () => {
  const products = [{ id: 1, is_active: true }, { id: 2, is_active: false }, { id: 3 }];

  assert.deepEqual(activeCatalogProducts(products), [{ id: 1, is_active: true }, { id: 3 }]);
});

test("catalog sync only shows products explicitly marked active by the database", () => {
  const catalog = [
    { id: 1, name: "Available", personalization_enabled: false },
    { id: 2, name: "Hidden", personalization_enabled: true },
    { id: 3, name: "Local fallback" },
  ];

  assert.deepEqual(
    syncProductVisibility(catalog, [
      { id: 1, is_active: true, personalization_enabled: true },
      {
        id: 2,
        name: "Edited while hidden",
        is_active: false,
        personalization_enabled: true,
      },
      { id: 4, name: "Unconfirmed product" },
    ]),
    [
      {
        id: 1,
        name: "Available",
        is_active: true,
        personalization_enabled: true,
      },
    ],
  );
});

test("catalog sync adds active database products that are not in the bundled catalog", () => {
  const catalog = [{ id: 1, name: "Existing", personalization_enabled: false }];

  assert.deepEqual(
    syncProductVisibility(catalog, [
      { id: 1, is_active: true, personalization_enabled: true },
      {
        id: 2,
        name: "Admin product",
        price: 1800,
        category: "Accessories",
        image_url: "/products/admin-product.webp",
        gallery: [{ src: "/products/admin-product.webp", color: "Natural" }],
        sizes: ["One size"],
        stock_quantity: 4,
        personalization_enabled: false,
        is_active: true,
      },
      { id: 3, name: "Hidden admin product", is_active: false },
    ]),
    [
      { id: 1, name: "Existing", is_active: true, personalization_enabled: true },
      {
        id: 2,
        name: "Admin product",
        price: 1800,
        category: "Accessories",
        image_url: "/products/admin-product.webp",
        gallery: [{ src: "/products/admin-product.webp", color: "Natural" }],
        sizes: ["One size"],
        stock_quantity: 4,
        personalization_enabled: false,
        is_active: true,
        image: "/products/admin-product.webp",
      },
    ],
  );
});

test("sheep copy and search use the corrected catalog record", () => {
  const sheep = products.find((product) => product.id === 2001);
  assert.equal(
    sheep.description,
    "🐑 A tiny hand-embroidered brown sheep adds a playful touch to this button-front shirt. Choose from soft colour options and pair it with your favourite everyday pieces. 🌿",
  );
  assert.doesNotMatch(sheep.description, /woodland teddy|🐻/i);
  assert.equal(matchesProductSearch(sheep, "sheep"), true);
});

test("color options switch to only the selected color's photos without duplicate options", () => {
  const gallery = [
    { src: "white-1.webp", color: "White" },
    { src: "white-2.webp", color: "White" },
    { src: "sage-1.webp", color: "Sage Green" },
  ];
  assert.deepEqual(colorOptionsForProduct(gallery), ["White", "Sage Green"]);
  assert.deepEqual(galleryForColor(gallery, "Sage Green"), [gallery[2]]);
  assert.deepEqual(galleryForColor(gallery, "White"), gallery.slice(0, 2));
});

test("the sheep product switches from White to Sage Green photos and keeps the selected cart options", () => {
  const sheep = products.find((product) => product.id === 2001);
  const gallery = sheep.gallery.map((image) => ({ ...image, src: image.source }));
  assert.deepEqual(colorOptionsForProduct(gallery), [
    "White",
    "Dusty Rose",
    "Ivory",
    "Sage Green",
    "Lavender",
  ]);
  assert.ok(galleryForColor(gallery, "White").every((image) => image.color === "White"));
  assert.ok(galleryForColor(gallery, "Sage Green").every((image) => image.color === "Sage Green"));
  assert.notEqual(
    galleryForColor(gallery, "White")[0].src,
    galleryForColor(gallery, "Sage Green")[0].src,
  );

  const selected = productSelectionForCart(sheep, {
    size: "L",
    color: "Sage Green",
    quantity: 2,
  });
  assert.equal(selected.size, "L");
  assert.equal(selected.color, "Sage Green");
  assert.equal(selected.quantity, 2);
});

test("monogram listing clearly says the photographed initial is the only one sold", () => {
  const tee = products.find((product) => product.id === 2021);
  assert.match(tee.description, /pictured initial only/i);
  assert.match(tee.description, /custom initials are not available/i);
});
