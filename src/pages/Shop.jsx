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
                <input type="radio" checked={category === name} onChange={() => setCategory(name)} />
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
          src={images.gift}
          alt="Hand-embroidered hoop with a hand holding coral flowers on peach fabric"
          style={{ objectPosition: "50% 58%" }}
          loading="lazy"
        />
        <div>
          <span className="eyebrow">GIVE SOMETHING MEANINGFUL</span>
          <h2>The Perfect Gift</h2>
          <p>Thoughtful. Handmade. Meaningful.</p>
        </div>
      </section>
    </main>
  );
}
