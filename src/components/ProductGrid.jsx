import React from "react";

import { ProductCard } from "./ProductCard.jsx";

export function ProductGrid({ items, onOpen, onAdd, onBuyNow, isWishlisted, onToggleWishlist }) {
  return (
    <div className="product-grid">
      {items.map((p) => (
        <ProductCard
          key={p.id}
          product={p}
          onOpen={onOpen}
          onAdd={onAdd}
          onBuyNow={onBuyNow}
          isWishlisted={isWishlisted(p.id)}
          onToggleWishlist={onToggleWishlist}
        />
      ))}
    </div>
  );
}
