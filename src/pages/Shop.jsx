import { matchesProductSearch } from "../lib/product-search.js";
import React, { useMemo, useState } from "react";

import { X, SlidersHorizontal } from "lucide-react";

import { images } from "../data/storefront.js";

import { ProductGrid } from "../components/ProductGrid.jsx";

export function Shop({
  onOpen,
  onAdd,
  onBuyNow,
  search,
  category,
  setCategory,
  productCatalog,
  isWishlisted,
  onToggleWishlist,
  onHome,
  loading = false,
  categories = [],
}) {
  const [filterOpen, setFilterOpen] = useState(false);
  const filtered = useMemo(() => {
    return loading
      ? []
      : productCatalog.filter(
          (p) =>
            (category === "All pieces" || p.category === category) &&
            matchesProductSearch(p, search),
        );
  }, [category, search, productCatalog, loading]);
  return (
    <main className="shop-page">
      <section className="shop-banner">
        <img src={images.heroBg} alt="" />
        <div>
          <span className="eyebrow">THOUGHTFULLY HANDMADE</span>
          <h1>Shop All Handcrafted Pieces</h1>
          <p>
            Discover unique embroidery and handcrafted pieces designed to bring beauty to your
            everyday life.
          </p>
        </div>
      </section>
      <div className="breadcrumbs">
        <button type="button" onClick={onHome}>
          Home
        </button>
        <span>/</span>
        <span className="breadcrumbs-current" aria-current="page">
          Shop
        </span>
      </div>
      <div className="shop-layout">
        <aside className={filterOpen ? "filters show" : "filters"}>
          <div className="filter-head">
            <h3>Filter</h3>
            <button
              onClick={() => {
                setCategory("All pieces");
              }}
            >
              Clear all
            </button>
            <button className="filter-close" onClick={() => setFilterOpen(false)}>
              <X size={17} />
            </button>
          </div>
          <div className="filter-group">
            <h4>Category</h4>
            {["All pieces", ...categories].map((name) => (
              <label key={name}>
                <input
                  type="radio"
                  checked={category === name}
                  onChange={() => setCategory(name)}
                />
                {name}
              </label>
            ))}
          </div>
        </aside>
        <section
          className="shop-results"
          style={loading ? { minHeight: "100vh" } : undefined}
          aria-busy={loading}
        >
          <div className="shop-toolbar">
            <button className="filter-trigger" onClick={() => setFilterOpen(true)}>
              <SlidersHorizontal size={16} /> Filter
            </button>
            <span>{filtered.length} thoughtfully made pieces</span>
          </div>
          <ProductGrid
            items={filtered}
            onOpen={onOpen}
            onAdd={onAdd}
            onBuyNow={onBuyNow}
            isWishlisted={isWishlisted}
            onToggleWishlist={onToggleWishlist}
          />
          {loading && <p role="status">Checking current collection…</p>}
          {filtered.length === 0 && !loading && (
            <div className="empty-state">
              No pieces match those filters. Try clearing your filters.
            </div>
          )}
        </section>
      </div>
      <section className="gift-banner">
        <img
          src={images.giftPortrait}
          alt="Five folded black tees with embroidered vines around the collars"
          width="1291"
          height="1600"
          loading="lazy"
        />
        <div className="gift-card">
          <svg className="gift-sprig" viewBox="0 0 144 44" aria-hidden="true">
            {["translate(0 0)", "translate(144 0) scale(-1 1)"].map((transform) => (
              <g key={transform} transform={transform}>
                <path
                  d="M4 30Q30 10 72 35M39 23Q46 23 49 14M72 35V18"
                  fill="none"
                  stroke="#c7cf97"
                  strokeWidth="1.4"
                />
                <path
                  d="M24 22Q12 22 9 12Q20 12 24 22M35 23Q26 35 16 30Q22 22 35 23M58 29Q52 40 39 37Q46 28 58 29M67 33Q56 30 56 18Q66 21 67 33"
                  fill="#b4c58f"
                />
              </g>
            ))}
            {["translate(72 13)", "translate(49 12) scale(.63)", "translate(95 12) scale(.63)"].map(
              (transform) => (
                <g key={transform} transform={transform}>
                  {[0, 72, 144, 216, 288].map((angle) => (
                    <ellipse
                      key={angle}
                      cy="-6"
                      rx="3.7"
                      ry="5.5"
                      fill="#fff8e9"
                      transform={`rotate(${angle})`}
                    />
                  ))}
                  <circle r="3.4" fill="#e3ac54" />
                </g>
              ),
            )}
          </svg>
          <span className="eyebrow">HAND-EMBROIDERED TEES</span>
          <h2>
            The Perfect <em>Gift</em>
          </h2>
          <p>A tiny trail of flowers, stitched by hand along the neckline.</p>
        </div>
        <img
          src={images.giftLandscape}
          alt="Three matching black tees with small white flowers and green stems"
          width="1600"
          height="1116"
          loading="lazy"
        />
      </section>
    </main>
  );
}
