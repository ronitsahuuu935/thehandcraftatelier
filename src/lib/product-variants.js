export function colorOptionsForProduct(gallery = []) {
  return [...new Set(gallery.map((image) => String(image?.color || "").trim()).filter(Boolean))];
}

export function galleryForColor(gallery = [], color = "") {
  return color ? gallery.filter((image) => String(image?.color || "").trim() === color) : gallery;
}

export function productSelectionForCart(product, { size, color, quantity, personalization = "" }) {
  return { ...product, size, color: color || null, quantity, personalization };
}
