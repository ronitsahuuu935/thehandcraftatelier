import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

// Audit by default. Publishing requires confirmed nonzero prices in products.json.
process.loadEnvFile(".env");
const apply = process.argv.includes("--apply");
const client = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } },
);
const bucket =
  process.env.SUPABASE_STORAGE_BUCKET ||
  process.env.VITE_SUPABASE_STORAGE_BUCKET ||
  "product-images";
const catalog = JSON.parse(await fs.readFile("src/data/products.json", "utf8"));
const preserved = [1016, 1022, 1023, 1024, 1033, 1034, 1036];
const snapshot = JSON.parse(
  await fs.readFile(".local-backups/catalog-december-2026/database-before.json", "utf8"),
);
const retire = snapshot.filter((p) => !preserved.includes(Number(p.id))).map((p) => p.id);
if (new Set(catalog.map((p) => p.id)).size !== catalog.length) throw Error("Duplicate product IDs");
if (!preserved.every((id) => catalog.some((p) => p.id === id)))
  throw Error("Missing preserved product");
const pending = catalog.filter((p) => Number(p.price) <= 0);
console.log(
  JSON.stringify({
    products: catalog.length,
    preserved,
    retire,
    pendingPrices: pending.map((p) => p.name),
  }),
);
if (!apply) process.exit(0);
if (pending.length)
  throw Error("Confirm new product prices and stock in src/data/products.json before publishing.");
const { data: current, error: readError } = await client.from("products").select("*");
if (readError) throw readError;
for (const id of preserved)
  if (!current.some((p) => Number(p.id) === id))
    throw Error(`Missing live protected product ${id}`);
// Refuse concurrent changes to existing rows rather than overwrite admin edits.
for (const previous of snapshot) {
  const row = current.find((p) => p.id === previous.id);
  if (!row || JSON.stringify(row) !== JSON.stringify(previous))
    throw Error(`Product ${previous.id} changed since the backup; review it before publishing.`);
}
await fs.writeFile(
  `.local-backups/catalog-december-2026/pre-publish-${Date.now()}.json`,
  JSON.stringify(current, null, 2),
);
const uploaded = new Map();
async function upload(source) {
  if (uploaded.has(source)) return uploaded.get(source);
  const bytes = await fs.readFile(path.join("public", source));
  const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 12);
  const key = `catalog/december-2026/${path.basename(source, ".webp")}-${hash}.webp`;
  const { error } = await client.storage
    .from(bucket)
    .upload(key, bytes, { contentType: "image/webp", cacheControl: "31536000", upsert: false });
  if (
    error &&
    String(error.statusCode) !== "409" &&
    error.message !== "The resource already exists"
  )
    throw error;
  const url = client.storage.from(bucket).getPublicUrl(key).data.publicUrl;
  uploaded.set(source, url);
  return url;
}
// Upload the distinct photos concurrently before changing product rows.
const rows = [];
const assetSources = [
  ...new Set(
    catalog.flatMap((product) => [
      product.imageSource,
      ...product.gallery.map((item) => item.source),
    ]),
  ),
];
let completed = 0;
for (let i = 0; i < assetSources.length; i += 8) {
  const batch = assetSources.slice(i, i + 8);
  await Promise.all(batch.map(upload));
  completed += batch.length;
  console.log(`Uploaded ${completed}/${assetSources.length} product images`);
}
for (const product of catalog) {
  const { imageSource, gallery, ...values } = product;
  const remoteGallery = [];
  for (const { source, ...metadata } of gallery)
    remoteGallery.push({ ...metadata, src: uploaded.get(source) });
  rows.push({
    ...values,
    image_url: uploaded.get(imageSource),
    gallery: remoteGallery,
    is_active: true,
  });
}
const { error: saveError } = await client.from("products").upsert(rows, { onConflict: "id" });
if (saveError) throw saveError;
const result = { published: rows.length, deleted: [], archived: [] };
// Historical orders contain snapshots. Preserve rows referenced by orders or reviews.
const { data: orders, error: orderError } = await client.from("orders").select("items");
const { data: reviews, error: reviewError } = await client
  .from("product_reviews")
  .select("product_id");
if (orderError || reviewError) throw orderError || reviewError;
const referenced = new Set([
  ...orders.flatMap((o) => (o.items || []).map((i) => Number(i.product_id ?? i.id))),
  ...reviews.map((r) => Number(r.product_id)),
]);
for (const id of retire) {
  const archive = referenced.has(Number(id));
  const query = archive
    ? client.from("products").update({ is_active: false })
    : client.from("products").delete();
  const { error } = await query.eq("id", id);
  if (error) throw error;
  result[archive ? "archived" : "deleted"].push(id);
}
const { data: active, error: verifyError } = await client
  .from("products")
  .select("id")
  .eq("is_active", true);
if (verifyError) throw verifyError;
if (active.length !== rows.length || !rows.every((p) => active.some((a) => a.id === p.id)))
  throw Error("Live catalog differs from the planned catalog");
await fs.writeFile(
  ".local-backups/catalog-december-2026/publish-result.json",
  JSON.stringify(result, null, 2),
);
console.log(JSON.stringify(result));
