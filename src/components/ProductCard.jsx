import React, { useRef, useState } from "react";

import { Heart, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { colorOptionsForProduct, isVideo } from "../lib/product-variants.js";

import { money } from "../lib/format.js";
import { canPurchase } from "../lib/inventory.js";
import { responsiveImageProps } from "../lib/responsive-images.js";
import { AVAILABLE_SIZES } from "../data/storefront.js";

export function ProductCard({ product, onOpen, onAdd, onBuyNow, isWishlisted, onToggleWishlist }) {
  const gallery = product.gallery || [];
  const colors = colorOptionsForProduct(gallery);
  const pictures = gallery.filter((entry) => entry?.src && !isVideo(entry));
  // Keep the displayed photo and quick-buy selection tied to the same gallery entry.
  const [chosenColor, setChosenColor] = useState("");
  const allPhotos = colors.length
    ? pictures.filter((entry) => entry.color?.trim())
    : [...new Set([product.image, ...pictures.map((entry) => entry.src)].filter(Boolean))]
        .map((src) => ({ src }));
  // After an explicit choice, swiping should only browse that color.
  const photos = chosenColor
    ? allPhotos.filter((entry) => entry.color?.trim() === chosenColor)
    : allPhotos;
  const [activePhoto, setActivePhoto] = useState(0);
  const sizes =
    Array.isArray(product.sizes) && product.sizes.length ? product.sizes : AVAILABLE_SIZES;
  const [size, setSize] = useState(sizes[0] || "");
  const gesture = useRef(null);
  const swiped = useRef(false);
  const index = activePhoto % Math.max(1, photos.length);
  const color = photos[index]?.color?.trim() || "";
  const photo = photos[index]?.src;
  const changePhoto = (direction) =>
    setActivePhoto((current) => (current + direction + photos.length) % photos.length);
  return (
    <article className="product-card">
      <div className="product-image">
        <button
          type="button"
          className="product-photo-open"
          onClick={() => {
            if (swiped.current) {
              swiped.current = false;
              return;
            }
            onOpen(product);
          }}
          aria-label={`View ${product.name}`}
          onKeyDown={(e) => {
            if (e.target !== e.currentTarget) return;
            if (photos.length > 1 && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
              e.preventDefault();
              changePhoto(e.key === "ArrowLeft" ? -1 : 1);
            }
          }}
        >
          <img
            key={photo}
            src={photo}
            {...responsiveImageProps(photo)}
            alt={`${product.name} — photo ${index + 1} of ${photos.length}`}
            draggable={false}
            onPointerDown={(event) => {
              swiped.current = false;
              if (!event.isPrimary || event.button !== 0 || photos.length < 2) return;
              gesture.current = { x: event.clientX, y: event.clientY };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerUp={(event) => {
              if (!gesture.current) return;
              const dx = event.clientX - gesture.current.x;
              const dy = event.clientY - gesture.current.y;
              gesture.current = null;
              if (Math.abs(dx) >= 35 && Math.abs(dx) > Math.abs(dy)) {
                swiped.current = true;
                changePhoto(dx < 0 ? 1 : -1);
              }
            }}
            onPointerCancel={() => {
              gesture.current = null;
            }}
            loading="lazy"
            style={product.pos ? { objectPosition: product.pos } : undefined}
            onError={(e) => {
              e.currentTarget.style.opacity = ".15";
            }}
          />
        </button>
        {photos.length > 1 && (
          <>
            <button
              type="button"
              className="product-photo-arrow previous"
              aria-label={`Previous photo of ${product.name}`}
              onClick={(event) => {
                event.stopPropagation();
                changePhoto(-1);
              }}
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              className="product-photo-arrow next"
              aria-label={`Next photo of ${product.name}`}
              onClick={(event) => {
                event.stopPropagation();
                changePhoto(1);
              }}
            >
              <ChevronRight size={15} />
            </button>
          </>
        )}
        <button
          className={"wishlist " + (isWishlisted ? "liked" : "")}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product);
          }}
        >
          <Heart size={17} fill={isWishlisted ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="product-info">
        <button className="product-name" onClick={() => onOpen(product)}>
          {product.name}
        </button>
        <strong>{money(product.price)}</strong>
        <p className="product-craft-note">Handcrafted with care</p>
        <div className="product-card-options">
          <span className="product-card-option-label">Size</span>
          {sizes.map((value) => (
            <button
              key={value}
              type="button"
              className={`product-card-option-value${size === value ? " selected" : ""}`}
              aria-label={`Size ${value} for ${product.name}`}
              aria-pressed={size === value}
              onClick={() => setSize(value)}
            >
              {value}
            </button>
          ))}
          {colors.length > 0 && <span className="product-card-option-label">Color</span>}
          {colors.map((value) => (
            <button
              key={value}
              type="button"
              className={`product-card-option-value${color === value ? " selected" : ""}`}
              aria-label={`Color ${value} for ${product.name}`}
              aria-pressed={color === value}
              disabled={!allPhotos.some((entry) => entry.color?.trim() === value)}
              onClick={() => {
                setChosenColor(value);
                setActivePhoto(0);
              }}
            >
              {value}
            </button>
          ))}
        </div>
        <div className="product-card-cta">
          <button
            className="quick-add"
            disabled={!canPurchase(product) || (colors.length > 0 && !color)}
            onClick={() => onAdd({ ...product, size, color: color || null })}
          >
            {canPurchase(product) ? "Add to bag" : "Out of stock"} <Plus size={13} />
          </button>
          {onBuyNow && (
            <button
              className="quick-buy"
              disabled={!canPurchase(product) || (colors.length > 0 && !color)}
              onClick={() => onBuyNow({ ...product, size, color: color || null })}
            >
              Buy now
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
