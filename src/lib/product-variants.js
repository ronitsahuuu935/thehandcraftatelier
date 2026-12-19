export const isVideo = (item) => item?.type === "video" || /\.mp4(?:\?|$)/i.test(item?.src || "");

const colorKey = (value) => String(value || "").trim().toLowerCase();

export function photoForColor(gallery, color) {
  const key = colorKey(color);
  if (!key || !Array.isArray(gallery)) return null;
  const photo = gallery.find(
    (entry) => typeof entry?.src === "string" && entry.src.trim() && !isVideo(entry) && colorKey(entry.color) === key,
  );
  return photo?.src.trim() || null;
}

export function orderItemImage(product, item = product) {
  const gallery = Array.isArray(product?.gallery) ? product.gallery : [];
  const color = colorKey(item?.color);
  if (color) {
    // Only newer orders record which color the server matched to the saved image.
    if (item.image && colorKey(item.image_color) === color) return item.image;
    // Legacy snapshots may contain a different color's cover.
    return photoForColor(gallery, color);
  }
  const photo = gallery.find((entry) => entry?.src && !isVideo(entry));
  return product?.image || product?.image_url || item?.image || photo?.src || null;
}

export function colorOptionsForProduct(gallery = []) {
  return [...new Set(gallery.map((image) => String(image?.color || "").trim()).filter(Boolean))];
}

export function galleryForColor(gallery = [], color = "") {
  return color ? gallery.filter((image) => String(image?.color || "").trim() === color) : gallery;
}

export function productSelectionForCart(product, { size, color, quantity, personalization = "" }) {
  return { ...product, size, color: color || null, quantity, personalization };
}
