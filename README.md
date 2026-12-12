# The Hand Craft Atelier

A React storefront for handmade embroidery, with customer accounts, an admin dashboard, and Cashfree checkout. Vite builds the frontend; the `api/` directory contains the server endpoints used by Vercel.

## Local development

```sh
npm install
npm run dev
```

Copy `.env.example` to `.env` and supply the credentials needed for the features you are working on. Keep `.env` out of Git. The local product catalog remains available when Supabase is not configured. Vite serves the frontend; server endpoints need a Vercel-compatible environment.

## Source layout

- `src/main.jsx` mounts the application and loads the shared styles.
- `src/App.jsx` coordinates navigation, authentication, product loading, the shopping bag, and payment returns.
- `src/components/` contains shared storefront UI: header, footer, product cards, shopping bag, and sign-in screen.
- `src/pages/` contains the home, shop, product, wishlist, account, and checkout screens.
- `src/OurStory.jsx`, `src/ContactUs.jsx`, and `src/DesignGallery.jsx` contain the brand pages and embroidery gallery.
- `src/data/` holds shared contact details, local catalog data, sizes, locations, and application constants.
- `src/AdminPanel.jsx` contains admin workflows; `src/admin/` holds reusable admin UI and data helpers.
- `src/lib/` contains currency formatting and Supabase/Cashfree integration helpers. `cashfree-server.js` is for server endpoints only.
- `api/` handles customer orders, reviews, admin actions, and payment requests.
- `public/media/images/` and `public/media/products/` hold all website images and videos; `public/policies/` holds policy pages.
- `supabase/` contains database setup and migrations.

## Everyday changes

Update contact details in `src/data/storefront.js`. The Contact Us page, footer social links, and floating social links use the same values. Contact Us is linked only from the footer; Our Story is linked from both the header and footer.

The contact form opens a prepared email in the visitor's email app. It does not send email from the server.

The local catalog is a fallback. Product changes from Supabase are loaded by the application, so changing local fallback prices does not change the shared catalog.

Coupon codes can optionally require a minimum cart subtotal, calculated before discounts and shipping, and can waive shipping. Apply `supabase/migrations/20261212213000_discount_minimum_purchase.sql` and `supabase/migrations/20261212220000_discount_free_shipping.sql` before using these fields in the admin panel.

## Formatting and validation

```sh
npm run format
npm run format:check
npm run build
```

Formatting covers application code, API handlers, styles, and static HTML. Generated `dist/` output and installed dependencies are excluded. Keep CSS overrides in their existing order unless you have checked the affected desktop and mobile layouts.

The production build goes to `dist/`. `npm run preview` serves that build locally; it does not run the server endpoints.

## Updated image and product collection

The December refresh contains 24 new designs with selectable colour galleries and seven preserved products. All product-folder photos are WebP. Original photos and the live database snapshot are retained in `.local-backups/catalog-december-2026/` (ignored by Git).

`src/data/products.json` is the local catalog. New products have a draft price of `0` and stock of `0` pending the owner's confirmation; **do not publish those placeholders**. Confirm prices, stock and offered sizes before publishing. Existing protected products keep their IDs, prices, stock and sizes. `src/data/catalog-image-map.json` records original-to-WebP filenames.

Product search matches all query words across names, comma-separated tags, categories, descriptions and gallery colours. Edit the existing **Product tags (comma-separated)** field in admin. Search is available in the mobile header too. Only promotional tags such as New, Bestseller and Personalized become card badges.

Run `node scripts/publish-december-catalog.mjs` to review the planned import. After filling in the confirmed values, run `node scripts/publish-december-catalog.mjs --apply`. It refuses zero-price drafts and concurrent database changes, uploads and verifies WebP photos, updates the seven protected products, inserts new products, and removes retired products. Rows referenced by orders or reviews are archived (`is_active = false`) to preserve history. A report and database backups are saved locally. The database remains the live storefront's source of truth; local changes alone do not replace its listings.

Run `python scripts/prepare-responsive-images.py`, `npm run check:catalog`, `node --test tests/*.test.mjs`, and `npm run build` before deploying. Deploy the updated website after the database import so the tag-search changes reach the live site. The one-time `refresh-december-catalog.py` conversion script expects the original numbered photos and is not intended to run again against the renamed folder.

## Shipping labels

Paid orders have a **Label** action next to **View** in the admin Orders table. It re-reads the saved delivery details and payment status using the signed-in Supabase session, then downloads a PDF directly. Pending and failed payments do not show this action. The label includes the full delivery address, prepaid status, order total and ID, and the atelier return address. Missing recipient names, street addresses, or PIN codes block generation.

Labels use a printable 4×6-inch layout and extend vertically for exceptionally long addresses rather than truncating them. The bundled Noto font supports English, Hindi, and the rupee symbol; its OFL license is included in `public/media/fonts/`. PDFs are generated locally in the admin browser. No courier service or tracking number is created. Run `npm run test:labels` for payment eligibility, PDF layout, long-address, and download checks.
