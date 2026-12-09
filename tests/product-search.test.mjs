import test from "node:test";
import assert from "node:assert/strict";
import { matchesProductSearch, productBadge } from "../src/lib/product-search.js";
const product = {
  name: "Garden Shirt",
  category: "Shirts",
  tag: "New, botanical, hand embroidered, gift",
  gallery: [{ color: "Soft Lavender" }],
};
test("search finds tags and combines terms across color and tag fields", () => {
  for (const query of ["BOTANICAL", " lavender gift ", "hand-embroidered", "#gift", "", "   "])
    assert.ok(matchesProductSearch(product, query), query);
  assert.equal(matchesProductSearch(product, "lavender rabbit"), false);
  assert.ok(matchesProductSearch({ tags: ["floral"] }, "floral"));
  assert.equal(matchesProductSearch({}, "floral"), false);
});
test("search tags do not overflow the product badge", () => {
  assert.equal(productBadge(product), "New");
  assert.equal(productBadge({ tag: "floral, gift" }), undefined);
});
