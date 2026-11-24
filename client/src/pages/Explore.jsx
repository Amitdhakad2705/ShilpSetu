import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/products/ProductCard';
import api from '../services/api';
import { INITIAL_PRODUCTS, INITIAL_CATEGORIES } from '../data/mockData';
import { Filter, SlidersHorizontal, Search, X, RotateCcw, AlertCircle } from 'lucide-react';

const Explore = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const initialQuery = searchParams.get('q') || '';

  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [loading, setLoading] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchKeyword, setSearchKeyword] = useState(initialQuery);
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [maxPrice, setMaxPrice] = useState(10000);
  const [customOnly, setCustomOnly] = useState(false);
  const [sortBy, setSortBy] = useState('newest');

  const regions = ['All', 'Rajasthan', 'Bihar', 'Uttar Pradesh', 'Odisha', 'Chhattisgarh'];

  // Sync state with URL params
  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat) setSelectedCategory(cat);
    const q = searchParams.get('q');
    if (q) setSearchKeyword(q);
  }, [searchParams]);

  // Fetch or filter products
  useEffect(() => {
    const fetchFilteredProducts = async () => {
      setLoading(true);
      try {
        const queryParams = {
          category: selectedCategory !== 'All' ? selectedCategory : undefined,
          q: searchKeyword.trim() || undefined,
          region: selectedRegion !== 'All' ? selectedRegion : undefined,
          maxPrice: maxPrice < 10000 ? maxPrice : undefined,
          customisable: customOnly ? 'true' : undefined,
          sort: sortBy,
        };

        const res = await api.get('/products', queryParams);
        if (res && res.success && res.products) {
          setProducts(res.products);
        } else {
          fallbackFilter();
        }
      } catch {
        fallbackFilter();
      } finally {
        setLoading(false);
      }
    };

    const fallbackFilter = () => {
      let result = [...INITIAL_PRODUCTS];

      if (selectedCategory !== 'All') {
        result = result.filter((p) => p.category === selectedCategory);
      }
      if (searchKeyword.trim()) {
        const term = searchKeyword.toLowerCase().trim();
        result = result.filter(
          (p) =>
            p.title.toLowerCase().includes(term) ||
            p.description.toLowerCase().includes(term) ||
            p.region.toLowerCase().includes(term) ||
            p.category.toLowerCase().includes(term)
        );
      }
      if (selectedRegion !== 'All') {
        result = result.filter((p) =>
          p.region.toLowerCase().includes(selectedRegion.toLowerCase())
        );
      }
      if (maxPrice < 10000) {
        result = result.filter((p) => p.price <= maxPrice);
      }
      if (customOnly) {
        result = result.filter((p) => p.customisable);
      }
      if (sortBy === 'price-asc') {
        result.sort((a, b) => a.price - b.price);
      } else if (sortBy === 'price-desc') {
        result.sort((a, b) => b.price - a.price);
      }

      setProducts(result);
    };

    fetchFilteredProducts();
  }, [selectedCategory, searchKeyword, selectedRegion, maxPrice, customOnly, sortBy]);

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSearchKeyword('');
    setSelectedRegion('All');
    setMaxPrice(10000);
    setCustomOnly(false);
    setSortBy('newest');
    setSearchParams({});
  };

  return (
    <div className="explore-page-wrap">
      {/* Page Header */}
      <div className="explore-header-strip">
        <div className="container">
          <h1 className="explore-main-title">Handcrafted Treasures of India</h1>
          <p className="explore-subtitle">
            Explore authentic GI-tagged masterpieces directly from traditional artisan workshops.
          </p>

          {/* Search bar inside Explore */}
          <div className="explore-search-bar-wrap">
            <Search size={18} className="search-icon-inside" />
            <input
              type="text"
              placeholder="Search by craft name, material, artisan, or town..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="explore-search-input"
            />
            {searchKeyword && (
              <button
                type="button"
                onClick={() => setSearchKeyword('')}
                className="clear-search-btn"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="container catalog-body-container">
        {/* Mobile Filter Trigger Button & Active Filters Pill Row */}
        <div className="mobile-filter-bar visible-mobile">
          <button
            type="button"
            className="btn btn-secondary btn-sm mobile-filter-btn"
            onClick={() => setMobileFilterOpen(true)}
          >
            <SlidersHorizontal size={16} />
            <span>Filters & Sort</span>
          </button>
          <span className="results-count-text">{products.length} crafts found</span>
        </div>

        {/* Desktop Layout: Sidebar + Product Grid */}
        <div className="catalog-layout">
          {/* Desktop Filter Sidebar */}
          <aside className="sidebar-filter hidden-mobile">
            <div className="filter-header-flex">
              <div className="flex-row-center gap-2">
                <SlidersHorizontal size={18} color="var(--color-primary)" />
                <h3 className="filter-title">Filters</h3>
              </div>
              <button
                type="button"
                onClick={handleResetFilters}
                className="reset-filter-btn"
                title="Reset all filters"
              >
                <RotateCcw size={14} /> Reset
              </button>
            </div>

            {/* Category Filter */}
            <div className="filter-section">
              <label className="filter-group-label">Craft Category</label>
              <div className="filter-radio-group">
                <label className="filter-radio-label">
                  <input
                    type="radio"
                    name="category"
                    checked={selectedCategory === 'All'}
                    onChange={() => setSelectedCategory('All')}
                  />
                  <span>All Categories</span>
                </label>
                {INITIAL_CATEGORIES.map((cat) => (
                  <label key={cat.id} className="filter-radio-label">
                    <input
                      type="radio"
                      name="category"
                      checked={selectedCategory === cat.name}
                      onChange={() => setSelectedCategory(cat.name)}
                    />
                    <span>{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Region Filter */}
            <div className="filter-section">
              <label className="filter-group-label">Craft Origin</label>
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="form-select filter-select"
              >
                {regions.map((reg) => (
                  <option key={reg} value={reg}>{reg}</option>
                ))}
              </select>
            </div>

            {/* Price Range Slider */}
            <div className="filter-section">
              <div className="price-label-row">
                <label className="filter-group-label">Max Price</label>
                <span className="price-val-tag">₹{maxPrice.toLocaleString('en-IN')}</span>
              </div>
              <input
                type="range"
                min="500"
                max="10000"
                step="250"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="price-slider"
              />
              <div className="range-bounds">
                <span>₹500</span>
                <span>₹10,000+</span>
              </div>
            </div>

            {/* Customisable toggle */}
            <div className="filter-section">
              <label className="checkbox-toggle-label">
                <input
                  type="checkbox"
                  checked={customOnly}
                  onChange={(e) => setCustomOnly(e.target.checked)}
                />
                <span className="toggle-text">Customisable Crafts Only</span>
              </label>
            </div>
          </aside>

          {/* Product Grid Area */}
          <main className="catalog-products-area">
            {/* Sort & Count Header */}
            <div className="catalog-sort-header hidden-mobile">
              <span className="results-count-text">
                Showing <strong>{products.length}</strong> handcrafted creations
              </span>

              <div className="sort-select-wrapper">
                <span className="sort-by-label">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="form-select sort-select"
                >
                  <option value="newest">Featured & Newest</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Product Grid or Empty State */}
            {loading ? (
              <div className="product-grid">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="card skeleton-card">
                    <div className="skeleton" style={{ aspectRatio: '1/1' }} />
                    <div style={{ padding: '16px' }}>
                      <div className="skeleton" style={{ height: '14px', width: '50%', marginBottom: '8px' }} />
                      <div className="skeleton" style={{ height: '18px', width: '90%', marginBottom: '12px' }} />
                      <div className="skeleton" style={{ height: '24px', width: '40%' }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length > 0 ? (
              <div className="product-grid">
                {products.map((product) => (
                  <ProductCard key={product._id || product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <AlertCircle size={32} />
                </div>
                <h3 className="empty-state-title">No Crafts Found</h3>
                <p className="empty-state-text">
                  We couldn't find any approved crafts matching your active filters. Try adjusting price or selecting "All Categories".
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="btn btn-primary btn-sm"
                >
                  <RotateCcw size={16} /> Reset All Filters
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filters Bottom Sheet Drawer */}
      {mobileFilterOpen && (
        <>
          <div
            className="mobile-drawer-backdrop"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="mobile-bottom-sheet">
            <div className="sheet-handle" />
            <div className="sheet-header">
              <h3 className="sheet-title">Filter Crafts</h3>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="sheet-close-btn"
              >
                <X size={20} />
              </button>
            </div>

            <div className="sheet-body">
              {/* Sort by */}
              <div className="sheet-filter-group">
                <label className="filter-group-label">Sort Order</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="form-select"
                >
                  <option value="newest">Featured & Newest</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>

              {/* Category */}
              <div className="sheet-filter-group">
                <label className="filter-group-label">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="form-select"
                >
                  <option value="All">All Categories</option>
                  {INITIAL_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* Region */}
              <div className="sheet-filter-group">
                <label className="filter-group-label">Craft Region</label>
                <select
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  className="form-select"
                >
                  {regions.map((reg) => (
                    <option key={reg} value={reg}>{reg}</option>
                  ))}
                </select>
              </div>

              {/* Price range */}
              <div className="sheet-filter-group">
                <div className="price-label-row">
                  <label className="filter-group-label">Max Price</label>
                  <span className="price-val-tag">₹{maxPrice.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min="500"
                  max="10000"
                  step="250"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="price-slider"
                />
              </div>

              {/* Custom only */}
              <div className="sheet-filter-group">
                <label className="checkbox-toggle-label">
                  <input
                    type="checkbox"
                    checked={customOnly}
                    onChange={(e) => setCustomOnly(e.target.checked)}
                  />
                  <span>Customisable Crafts Only</span>
                </label>
              </div>
            </div>

            <div className="sheet-footer">
              <button
                type="button"
                onClick={handleResetFilters}
                className="btn btn-secondary"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="btn btn-primary"
                style={{ flex: 1 }}
              >
                Apply ({products.length} Items)
              </button>
            </div>
          </div>
        </>
      )}

      <style>{`
        .explore-page-wrap {
          background-color: var(--color-bg-main);
          min-height: 80vh;
          padding-bottom: var(--space-12);
        }
        .explore-header-strip {
          background: linear-gradient(180deg, #F9F5EE 0%, #F5ECE0 100%);
          padding: var(--space-8) 0 var(--space-6);
          border-bottom: 1px solid var(--color-border);
          text-align: center;
        }
        .explore-main-title {
          font-family: var(--font-heading);
          font-size: clamp(1.8rem, 3vw + 0.5rem, 2.75rem);
          color: var(--color-text-main);
          margin-bottom: var(--space-2);
        }
        .explore-subtitle {
          font-size: var(--text-sm);
          color: var(--color-text-muted);
          max-width: 580px;
          margin: 0 auto var(--space-6);
        }
        .explore-search-bar-wrap {
          position: relative;
          max-width: 520px;
          margin: 0 auto;
        }
        .search-icon-inside {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-text-muted);
        }
        .explore-search-input {
          width: 100%;
          padding: 12px 42px 12px 46px;
          border-radius: var(--radius-full);
          border: 1px solid var(--color-border);
          background-color: #FFFFFF;
          font-size: var(--text-sm);
          box-shadow: var(--shadow-sm);
          outline: none;
        }
        .explore-search-input:focus {
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px rgba(140, 59, 36, 0.12);
        }
        .clear-search-btn {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: var(--color-text-muted);
          cursor: pointer;
        }
        .catalog-body-container {
          padding-top: var(--space-6);
        }
        .mobile-filter-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-4);
        }
        .mobile-filter-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .results-count-text {
          font-size: var(--text-sm);
          color: var(--color-text-muted);
        }
        .filter-header-flex {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: var(--space-3);
          border-bottom: 1px solid var(--color-border);
          margin-bottom: var(--space-4);
        }
        .filter-title {
          font-family: var(--font-heading);
          font-size: 1.25rem;
          color: var(--color-text-main);
        }
        .reset-filter-btn {
          background: none;
          border: none;
          color: var(--color-primary);
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .filter-section {
          margin-bottom: var(--space-5);
        }
        .filter-group-label {
          font-size: 0.8rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--color-text-secondary);
          margin-bottom: var(--space-2);
          display: block;
        }
        .filter-radio-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .filter-radio-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.85rem;
          color: var(--color-text-secondary);
          cursor: pointer;
        }
        .price-label-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-1);
        }
        .price-val-tag {
          font-size: 0.85rem;
          font-weight: 700;
          color: var(--color-primary);
        }
        .price-slider {
          width: 100%;
          accent-color: var(--color-primary);
          cursor: pointer;
        }
        .range-bounds {
          display: flex;
          justify-content: space-between;
          font-size: 0.7rem;
          color: var(--color-text-muted);
          margin-top: 2px;
        }
        .checkbox-toggle-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.85rem;
          font-weight: 500;
          color: var(--color-text-main);
          cursor: pointer;
        }
        .catalog-sort-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-6);
          padding-bottom: var(--space-3);
          border-bottom: 1px solid var(--color-border);
        }
        .sort-select-wrapper {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .sort-by-label {
          font-size: var(--text-sm);
          color: var(--color-text-muted);
        }
        .sort-select {
          width: auto;
          padding: 6px 12px;
          font-size: var(--text-sm);
        }
        .sheet-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-4);
          padding-bottom: var(--space-2);
          border-bottom: 1px solid var(--color-border);
        }
        .sheet-title {
          font-family: var(--font-heading);
          font-size: 1.35rem;
        }
        .sheet-close-btn {
          background: none;
          border: none;
          cursor: pointer;
        }
        .sheet-body {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
          margin-bottom: var(--space-6);
        }
        .sheet-footer {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }
      `}</style>
    </div>
  );
};

export default Explore;
