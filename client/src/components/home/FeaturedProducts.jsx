import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../products/ProductCard';
import api from '../../services/api';
import { INITIAL_PRODUCTS } from '../../data/mockData';
import { useLanguage } from '../../context/LanguageContext';
import { Sparkles, ArrowRight } from 'lucide-react';

const CATEGORY_NAMES_MAP = {
  All: { en: 'All', hi: 'सभी' },
  'Blue Pottery': { en: 'Blue Pottery', hi: 'ब्लू पॉटरी' },
  'Madhubani Painting': { en: 'Madhubani Painting', hi: 'मधुबनी कला' },
  'Wooden Handicrafts': { en: 'Wooden Handicrafts', hi: 'काष्ठ शिल्प' },
  'Terracotta Pottery': { en: 'Terracotta Pottery', hi: 'टेराकोटा' },
  'Brass Art': { en: 'Brass Art', hi: 'पीतल शिल्प' },
};

const FeaturedProducts = () => {
  const { t, isHindi } = useLanguage();
  const [products, setProducts] = useState(INITIAL_PRODUCTS.slice(0, 8));
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(false);

  const categories = ['All', 'Blue Pottery', 'Madhubani Painting', 'Wooden Handicrafts', 'Terracotta Pottery', 'Brass Art'];

  useEffect(() => {
    const fetchApprovedProducts = async () => {
      setLoading(true);
      try {
        const params = { limit: 8 };
        if (selectedCategory !== 'All') params.category = selectedCategory;

        const res = await api.get('/products', params);
        if (res && res.success && res.products && res.products.length > 0) {
          setProducts(res.products);
        } else {
          // Fallback filtering on mock data
          const filtered = selectedCategory === 'All'
            ? INITIAL_PRODUCTS.slice(0, 8)
            : INITIAL_PRODUCTS.filter((p) => p.category === selectedCategory);
          setProducts(filtered);
        }
      } catch {
        const filtered = selectedCategory === 'All'
          ? INITIAL_PRODUCTS.slice(0, 8)
          : INITIAL_PRODUCTS.filter((p) => p.category === selectedCategory);
        setProducts(filtered);
      } finally {
        setLoading(false);
      }
    };

    fetchApprovedProducts();
  }, [selectedCategory]);

  return (
    <section className="featured-section">
      <div className="container">
        <div className="section-head-center">
          <div className="eyebrow-badge">
            <Sparkles size={14} /> {t('masterCreations')}
          </div>
          <h2 className="section-title">{t('readyForEnquiry')}</h2>
          <p className="section-subtext">
            {t('featuredSubtitle')}
          </p>

          {/* Filter Pills */}
          <div className="category-filter-tabs">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`tab-pill-btn ${selectedCategory === cat ? 'active' : ''}`}
              >
                {CATEGORY_NAMES_MAP[cat]?.[isHindi ? 'hi' : 'en'] || cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid: 2 columns on mobile, 3 on tablet, 4 on desktop */}
        <div className="product-grid product-grid-4col">
          {products.map((product) => (
            <ProductCard key={product._id || product.id} product={product} />
          ))}
        </div>

        <div className="explore-all-cta">
          <Link to="/explore" className="btn btn-primary btn-lg">
            <span>{t('exploreCatalogue')}</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>

      <style>{`
        .featured-section {
          padding: var(--space-12) 0;
          background-color: var(--color-bg-card);
          transition: background-color var(--transition-normal);
        }
        .section-head-center {
          text-align: center;
          max-width: 680px;
          margin: 0 auto var(--space-8);
        }
        .eyebrow-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--color-primary);
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-bottom: var(--space-2);
        }
        .section-subtext {
          font-size: var(--text-sm);
          color: var(--color-text-muted);
          margin-top: var(--space-2);
          margin-bottom: var(--space-6);
        }
        .category-filter-tabs {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: var(--space-2);
        }
        .tab-pill-btn {
          background-color: var(--color-bg-secondary);
          color: var(--color-text-secondary);
          border: 1px solid var(--color-border);
          padding: 6px 14px;
          border-radius: var(--radius-full);
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        .tab-pill-btn:hover {
          background-color: var(--color-bg-tertiary);
          color: var(--color-text-main);
        }
        .tab-pill-btn.active {
          background-color: var(--color-primary);
          color: #FFFFFF;
          border-color: var(--color-primary);
          box-shadow: 0 2px 6px rgba(140, 59, 36, 0.25);
        }
        .explore-all-cta {
          display: flex;
          justify-content: center;
          margin-top: var(--space-10);
        }
      `}</style>
    </section>
  );
};

export default FeaturedProducts;
