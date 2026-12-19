export const isVideo = (item) => item?.type === "video" || /\.mp4(?:\?|$)/i.test(item?.src || "");

// Older orders sometimes stored the cover photo, even for another color.
export function orderItemImage(product, item = product) {
  const gallery = Array.isArray(product?.gallery) ? product.gallery : [];
  const color = String(item?.color || "")
    .trim()
    .toLowerCase();
  const cover = product?.image || product?.image_url;
  const saved = item?.image;
  const photo = gallery.find(
    (entry) =>
      entry?.src &&
      !isVideo(entry) &&
      (!color ||
        String(entry.color || "")
          .trim()
          .toLowerCase() === color),
  );
  if (color) {
    if (photo) return photo.src;
    // If the variant has been retired, avoid substituting a different color.
    if (saved && saved !== cover) return saved;
    if (gallery.some((entry) => entry?.color)) return null;
  }
  return cover || saved || photo?.src || null;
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
