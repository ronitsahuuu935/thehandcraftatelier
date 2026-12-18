import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createServer } from "vite";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom" });
try {
  const { products } = await server.ssrLoadModule("/src/data/catalog.js");
  const { designs } = await server.ssrLoadModule("/src/data/designs.js");
  const source = JSON.parse(fs.readFileSync("src/data/products.json", "utf8"));
  const actual = fs.readdirSync("public/media/products").map((file) => "/media/products/" + file);
  const included = source.flatMap((product) => product.gallery.map((item) => item.source));
  for (const asset of included) {
    assert.ok(actual.includes(asset), `Missing product asset: ${asset}`);
  }
  for (const asset of actual) {
    assert.ok(asset.endsWith(".webp"), `Non-WebP product image: ${asset}`);
    assert.ok(included.includes(asset), `Unassigned product image: ${asset}`);
  }
  assert.equal(products.length, 34);
  for (const id of [1016, 1022, 1023, 1024, 1033, 1034, 1036])
    assert.ok(
      products.some((p) => p.id === id),
      `Missing preserved product ${id}`,
    );
  for (const product of products) {
    assert.ok(product.tag.split(",").length >= 7, `Too few search tags: ${product.name}`);
    if (product.id === 2001) {
      assert.equal(
        product.description,
        "🐑 A tiny hand-embroidered brown sheep adds a playful touch to this button-front shirt. Choose from soft colour options and pair it with your favourite everyday pieces. 🌿",
      );
    } else {
      assert.ok(
        /\p{Extended_Pictographic}/u.test(product.description),
        `Missing emoji: ${product.name}`,
      );
    }
  }
  assert.equal(designs.length, 33);
  const { default: OurStory } = await server.ssrLoadModule("/src/OurStory.jsx");
  const { Home } = await server.ssrLoadModule("/src/pages/Home.jsx");
  const { ProductDetail } = await server.ssrLoadModule("/src/pages/ProductDetail.jsx");
  const { default: ContactUs } = await server.ssrLoadModule("/src/ContactUs.jsx");
  const { GoogleSignInScreen } = await server.ssrLoadModule(
    "/src/components/GoogleSignInScreen.jsx",
  );
  const { CartDrawer } = await server.ssrLoadModule("/src/components/CartDrawer.jsx");
  const { SOCIAL } = await server.ssrLoadModule("/src/data/storefront.js");
  const { ProductCard } = await server.ssrLoadModule("/src/components/ProductCard.jsx");
  for (const stock_quantity of [0, 2]) {
    const product = { ...products[0], stock_quantity };
    const card = renderToStaticMarkup(React.createElement(ProductCard, { product }));
    assert.equal(/class="quick-add" disabled=""/.test(card), stock_quantity === 0);
    const detail = renderToStaticMarkup(
      React.createElement(ProductDetail, {
        product,
        productCatalog: products,
        isWishlisted: () => false,
      }),
    );
    for (const button of ["add-large", "buy-large"]) {
      assert.equal(
        new RegExp(`class="[^"]*${button}" disabled=""`).test(detail),
        stock_quantity === 0,
      );
    }
  }
  const props = {
    goShop: () => {},
    navigate: () => {},
    onOpen: () => {},
    onAdd: () => {},
    onBuyNow: () => {},
    isWishlisted: () => false,
    onToggleWishlist: () => {},
    productCatalog: products,
    search: "",
  };
  const markup = [
    renderToStaticMarkup(React.createElement(OurStory, props)),
    renderToStaticMarkup(React.createElement(Home, props)),
    renderToStaticMarkup(React.createElement(ContactUs, { contact: SOCIAL })),
    renderToStaticMarkup(React.createElement(GoogleSignInScreen, { onGoogleSignIn: () => {} })),
    ...products.map((product) =>
      renderToStaticMarkup(React.createElement(ProductDetail, { ...props, product })),
    ),
  ].join("");
  const checkoutSignIn = renderToStaticMarkup(
    React.createElement(GoogleSignInScreen, { onGoogleSignIn: () => {}, checkout: true }),
  );
  assert.match(checkoutSignIn, /Guest checkout isn’t available/);
  const bag = renderToStaticMarkup(
    React.createElement(CartDrawer, {
      cart: [
        {
          id: 2001,
          name: "Little Brown Sheep Shirt",
          image: products.find((product) => product.id === 2001).image,
          price: 999,
          quantity: 2,
          size: "L",
          color: "Sage Green",
        },
      ],
      onClose: () => {},
      onRemove: () => {},
      onQuantityChange: () => {},
      onCheckout: () => {},
    }),
  );
  assert.match(bag, /Size: L/);
  assert.match(bag, /Color: Sage Green/);
  assert.match(bag, />2<\/span>/);
  assert.match(bag, /Estimated total/);
  const assets = new Set(
    [...markup.matchAll(/(?:src|poster)="([^" ]+)"/g)]
      .map((match) => match[1])
      .filter((src) => src.startsWith("/")),
  );
  for (const match of markup.matchAll(/url\((\/[^)]+)\)/g)) assets.add(match[1]);
  for (const src of assets) {
    assert.ok(src.startsWith("/media/"), `Asset still depends on an original folder: ${src}`);
    assert.ok(fs.existsSync(path.join("public", src)), `Missing rendered asset ${src}`);
  }
  // Check CSS backgrounds, favicon, preload, and admin asset paths too.
  for (const filename of [
    "src/story.css",
    "src/contact.css",
    "src/styles.css",
    "src/admin.css",
    "src/AdminPanel.jsx",
    "index.html",
  ]) {
    const text = fs.readFileSync(filename, "utf8");
    assert.ok(!/["'`](?:\/images\/|\/products\/)/.test(text), `Legacy asset path in ${filename}`);
    for (const match of text.matchAll(/["'](\/media\/[^"']+)["']/g)) {
      assert.ok(
        fs.existsSync(path.join("public", match[1])),
        `Missing asset in ${filename}: ${match[1]}`,
      );
    }
  }
  for (const product of products)
    for (const item of product.gallery)
      assert.ok(fs.existsSync(path.join("public", item.src)), `Missing gallery asset ${item.src}`);
  console.log(
    JSON.stringify({
      products: products.length,
      designs: designs.length,
      productAssets: actual.length,
      renderedAssets: assets.size,
      allProductImagesUsed: true,
    }),
  );
} finally {
  await server.close();
}
