import React, { useEffect, useState } from "react";

import { Heart, ArrowRight, Plus, Minus, Play, X } from "lucide-react";
import { isVideo } from "../data/media.js";

import { AVAILABLE_SIZES, images } from "../data/storefront.js";
import { whatsappProductUrl } from "../lib/product-sharing.js";

import { money } from "../lib/format.js";
import { BULK_ORDER_MESSAGE, canPurchase } from "../lib/inventory.js";
import { responsiveImageProps } from "../lib/responsive-images.js";
import { FLAT_SHIPPING_FEE, SHIPPING_CHARGE_COPY } from "../lib/shipping.js";
import {
  colorOptionsForProduct,
  galleryForColor,
  orderItemImage,
  photoForColor,
  productSelectionForCart,
} from "../lib/product-variants.js";

import { ProductGrid } from "../components/ProductGrid.jsx";

export function ProductDetail({
  product,
  onAdd,
  onBuyNow,
  navigate,
  goShop,
  productCatalog,
  isWishlisted,
  onToggleWishlist,
}) {
  const sizes =
    Array.isArray(product.sizes) && product.sizes.length ? product.sizes : AVAILABLE_SIZES;
  const colorOptions = colorOptionsForProduct(product.gallery);
  const [size, setSize] = useState(sizes[0]);
  const [color, setColor] = useState(
    () => colorOptions.find((name) => photoForColor(product.gallery, name)) || colorOptions[0] || "",
  );
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState("Details");
  const [personalization, setPersonalization] = useState("");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const gallery = galleryForColor(product.gallery, color);
  const fallbackPhoto = orderItemImage(product, { color }) || images.logo;
  const [active, setActive] = useState(0);
  const [imageExpanded, setImageExpanded] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState(null);
  useEffect(() => {
    if (!imageExpanded) return;
    const closeOnEscape = (event) => event.key === "Escape" && setImageExpanded(false);
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [imageExpanded]);
  useEffect(() => {
    if (!sizeGuideOpen) return;
    const closeOnEscape = (event) => event.key === "Escape" && setSizeGuideOpen(false);
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [sizeGuideOpen]);
  return (
    <main className="detail-page">
      <div className="breadcrumbs">
        <button type="button" onClick={() => navigate("home")}>
          Home
        </button>
        <span>/</span>
        <button type="button" onClick={() => goShop()}>
          Shop
        </button>
        <span>/</span>
        <span className="breadcrumbs-current" aria-current="page">
          {product.name}
        </span>
      </div>
      <div className="detail-layout">
        <div className={"detail-gallery" + (gallery.length > 1 ? "" : " single")}>
          {gallery.length > 1 && (
            <div className="thumbs">
              {gallery.map((src, i) => (
                <button
                  key={`${src.src}-${i}`}
                  className={i === active ? "chosen" : ""}
                  aria-label={
                    isVideo(src)
                      ? `Play product video ${i + 1}`
                      : src.color
                        ? `View ${src.color} image`
                        : `View image ${i + 1}`
                  }
                  aria-pressed={i === active}
                  onClick={() => setActive(i)}
                >
                  <img
                    src={isVideo(src) ? src.poster || fallbackPhoto : src.src}
                    {...responsiveImageProps(
                      isVideo(src) ? src.poster || fallbackPhoto : src.src,
                      "65px",
                    )}
                    alt=""
                  />
                  {isVideo(src) && (
                    <Play className="product-video-badge" size={18} aria-hidden="true" />
                  )}
                </button>
              ))}
            </div>
          )}
          <div className="detail-main-image">
            {isVideo(gallery[active]) ? (
              <video
                key={gallery[active].src}
                src={gallery[active].src}
                poster={gallery[active].poster || fallbackPhoto}
                controls
                playsInline
                preload="none"
                aria-label={`${product.name} video`}
              />
            ) : (
              <button
                className={`detail-image-zoom${zoomOrigin ? " is-zooming" : ""}`}
                type="button"
                onClick={() => setImageExpanded(true)}
                onPointerMove={(event) => {
                  if (event.pointerType !== "mouse") return;
                  const bounds = event.currentTarget.getBoundingClientRect();
                  setZoomOrigin({
                    x: `${((event.clientX - bounds.left) / bounds.width) * 100}%`,
                    y: `${((event.clientY - bounds.top) / bounds.height) * 100}%`,
                  });
                }}
                onPointerLeave={() => setZoomOrigin(null)}
                aria-label="Hover to zoom; click to enlarge product image"
              >
                <img
                  src={gallery[active]?.src || fallbackPhoto}
                  {...responsiveImageProps(
                    gallery[active]?.src || fallbackPhoto,
                    "(max-width: 900px) 90vw, 50vw",
                  )}
                  fetchPriority="high"
                  alt={product.name}
                  style={
                    zoomOrigin ? { transformOrigin: `${zoomOrigin.x} ${zoomOrigin.y}` } : undefined
                  }
                />
              </button>
            )}
          </div>
        </div>
        <div className="detail-info">
          <div className="product-variant-options">
            <div className="size-label-row">
              <div className="option-label">Size</div>
              <button
                type="button"
                className="size-guide-trigger"
                onClick={() => setSizeGuideOpen(true)}
              >
                Size guide &amp; returns
              </button>
            </div>
            <div className="size-options">
              {sizes.map((s) => (
                <button key={s} className={size === s ? "selected" : ""} onClick={() => setSize(s)}>
                  {s}
                </button>
              ))}
            </div>
            {colorOptions.length > 0 && (
              <>
                <div className="option-label color-option-label">
                  Color <strong>{color}</strong>
                </div>
                <div className="color-options">
                  {colorOptions.map((name) => {
                    const colorImage = photoForColor(product.gallery, name);
                    return (
                      <button
                        type="button"
                        key={name}
                        className={color === name ? "selected" : ""}
                        aria-label={`Select ${name}`}
                        aria-pressed={color === name}
                        disabled={!colorImage}
                        onClick={() => {
                          setColor(name);
                          setActive(0);
                        }}
                      >
                        <img
                          src={colorImage || images.logo}
                          {...responsiveImageProps(colorImage || images.logo, "100px")}
                          alt=""
                          loading="lazy"
                        />
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
          <span className="eyebrow">MADE SLOWLY, KEPT FOREVER</span>
          <div className="detail-title-row">
            <h1>{product.name}</h1>
            <button
              className={"wishlist detail-wishlist " + (isWishlisted(product.id) ? "liked" : "")}
              aria-label={isWishlisted(product.id) ? "Remove from wishlist" : "Add to wishlist"}
              onClick={() => onToggleWishlist(product)}
            >
              <Heart size={20} fill={isWishlisted(product.id) ? "currentColor" : "none"} />
            </button>
          </div>
          <p className="product-craft-note">Hand-embroidered with care</p>
          <div className="detail-price">{money(product.price)}</div>
          <p className="detail-description">
            {product.description ||
              "Hand-embroidered with care, stitch by stitch. A little everyday beauty you can wear."}
          </p>
          {product.personalization_enabled && (
            <label className="personal-label">
              Personalization <span>Optional</span>
              <input
                value={personalization}
                onChange={(e) => setPersonalization(e.target.value)}
                placeholder="Add a name or short message"
              />
            </label>
          )}
          <div className="option-label">Quantity</div>
          <div className="quantity">
            <button aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qty - 1))}>
              <Minus size={14} />
            </button>
            <span>{qty}</span>
            <button
              aria-label="Increase quantity"
              onClick={() => {
                if (!canPurchase(product, qty + 1)) {
                  window.alert(BULK_ORDER_MESSAGE);
                  return;
                }
                setQty(qty + 1);
              }}
            >
              <Plus size={14} />
            </button>
          </div>
          <button
            className="btn primary add-large"
            disabled={!canPurchase(product, qty) || Boolean(color && !photoForColor(product.gallery, color))}
            onClick={() =>
              onAdd(
                productSelectionForCart(product, { quantity: qty, size, color, personalization }),
              )
            }
          >
            {canPurchase(product) ? `Add to bag — ${money(product.price * qty)}` : "Out of stock"}
          </button>
          <button
            className="btn secondary buy-large"
            disabled={!canPurchase(product, qty) || Boolean(color && !photoForColor(product.gallery, color))}
            onClick={() =>
              onBuyNow(
                productSelectionForCart(product, { quantity: qty, size, color, personalization }),
              )
            }
          >
            Buy now
          </button>
          <div className="trust-row">
            <span>♡ Handmade with care</span>
            <span>♧ Dispatch in 1–3 business days after payment</span>
            <span>✧ {SHIPPING_CHARGE_COPY}</span>
          </div>
          <a
            className="product-whatsapp-share"
            href={whatsappProductUrl(
              product,
              typeof window === "undefined"
                ? "https://thehandcraftatelier.live"
                : window.location.origin,
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            <img src={images.whatsapp} alt="" />
            Share on WhatsApp
          </a>
          <div className="detail-tabs">
            {["Details", "Shipping", "Care"].map((t) => (
              <button
                key={t}
                className={activeTab === t ? "selected" : ""}
                onClick={() => setActiveTab(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="tab-content">
            {activeTab === "Details"
              ? "Soft, breathable fabric with hand embroidery in cotton thread. Each piece is finished by hand, so small variations make it yours."
              : activeTab === "Shipping"
                ? `Orders are dispatched within 1–3 business days after payment. Transit estimates begin after dispatch: 3–5 business days for metro cities, 5–8 for other cities and towns, and 7–10 for remote areas. Standard delivery is ₹${FLAT_SHIPPING_FEE} per order.`
                : "Gentle hand wash in cold water. Do not wring or bleach. Dry in shade and iron on the reverse side."}
          </div>
        </div>
      </div>
      {sizeGuideOpen && (
        <div
          className="size-guide-backdrop"
          onMouseDown={(event) => event.target === event.currentTarget && setSizeGuideOpen(false)}
        >
          <section
            className="size-guide-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="size-guide-title"
          >
            <button
              type="button"
              className="size-guide-close"
              aria-label="Close size guide"
              onClick={() => setSizeGuideOpen(false)}
            >
              <X size={19} />
            </button>
            <span className="eyebrow">FIT &amp; CARE</span>
            <h2 id="size-guide-title">Size guide</h2>
            <p>Available sizes: {sizes.join(", ")}.</p>
            <p className="size-guide-notice">
              Verified garment measurements in centimetres are not available for this item yet.
              Please contact us for fit help before ordering; we won’t guess at measurements.
            </p>
            <button
              type="button"
              className="size-guide-contact"
              onClick={() => {
                setSizeGuideOpen(false);
                navigate("contact");
              }}
            >
              Contact us for fit help
            </button>
            <h3>How to measure a similar garment</h3>
            <ul>
              <li>Lay the garment flat and smooth without stretching it.</li>
              <li>
                Chest: measure straight across just below the armholes; double this for garment
                circumference.
              </li>
              <li>Shoulder: measure from one shoulder seam to the other.</li>
              <li>Length: measure from the highest shoulder point to the hem.</li>
              <li>Sleeve: measure from the shoulder seam to the cuff.</li>
              {(product.category === "Kids" || product.category === "Co-ord set") && (
                <li>
                  For a matching bottom, measure the waistband and hip straight across while flat,
                  then measure the outside leg from waistband to hem and the inside leg from the
                  crotch seam to hem.
                </li>
              )}
            </ul>
            <h3>Returns &amp; exchanges</h3>
            <p>
              Eligible returns may be requested within 1 day of delivery. The refund policy excludes
              sale or discounted items, customized items, and stitched garments.
            </p>
            <p>
              Size exchanges are available if the item is returned within 24 hours of receipt. A
              video showing the package being handed to the delivery person for return dispatch is
              required. Damaged or defective items can be replaced at no extra cost when reported
              within 24 hours with photos.
            </p>
            <a href="/policies/refund.html" target="_blank" rel="noopener noreferrer">
              Read the full Refund Policy
            </a>
          </section>
        </div>
      )}
      {imageExpanded && !isVideo(gallery[active]) && (
        <div
          className="product-image-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} image`}
          onClick={() => setImageExpanded(false)}
        >
          <button
            type="button"
            className="product-image-lightbox-close"
            aria-label="Close enlarged image"
            onClick={() => setImageExpanded(false)}
          >
            <X size={24} />
          </button>
          <img
            src={gallery[active]?.src || fallbackPhoto}
            alt={product.name}
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
      <section className="section-wrap related">
        <div className="section-heading">
          <div>
            <span className="eyebrow">A FEW MORE LOVELY THINGS</span>
            <h2>You may also like</h2>
          </div>
          <button className="text-link" onClick={() => goShop()}>
            Shop all <ArrowRight size={15} />
          </button>
        </div>
        <ProductGrid
          items={productCatalog.filter((p) => p.id !== product.id).slice(0, 4)}
          onOpen={(p) => navigate("product", p)}
          onAdd={onAdd}
          isWishlisted={isWishlisted}
          onToggleWishlist={onToggleWishlist}
        />
      </section>
    </main>
  );
}
