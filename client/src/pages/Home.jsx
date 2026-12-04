import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import CategoryBar from '../components/home/CategoryBar';
import HeroSection from '../components/home/HeroSection';
import CategoryScroll from '../components/home/CategoryScroll';
import FeaturedProducts from '../components/home/FeaturedProducts';
import IndiaCraftMap from '../components/home/IndiaCraftMap';
import ValuePillars from '../components/home/ValuePillars';
import ProductCard from '../components/products/ProductCard';
import api from '../services/api';
import { INITIAL_PRODUCTS, INITIAL_ARTISANS } from '../data/mockData';
import { useLanguage } from '../context/LanguageContext';
import { MapPin, Award, ArrowRight, Store, Users, X, Sparkles, Filter } from 'lucide-react';

const Home = () => {
  const { t, isHindi } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [allProducts, setAllProducts] = useState(INITIAL_PRODUCTS);

  useEffect(() => {
    const fetchAllProducts = async () => {
      try {
        const res = await api.get('/products');
        if (res && res.success && res.products && res.products.length > 0) {
          setAllProducts(res.products);
        }
      } catch {}
    };
    fetchAllProducts();
  }, []);

  const handleSelectCategory = (catParam) => {
    if (catParam === 'All' || selectedCategory === catParam) {
      setSelectedCategory(null);
    } else {
      setSelectedCategory(catParam);
    }
  };

  const filteredProducts = selectedCategory
    ? allProducts.filter((p) => {
        if (!p.category) return false;
        const pCat = p.category.toLowerCase();
        const selCat = selectedCategory.toLowerCase();
        return pCat.includes(selCat) || selCat.includes(pCat);
      })
    : [];

  return (
    <div className="home-page-view">
      {/* 1. Flipkart-Style Heritage Category Navigation Bar */}
      <CategoryBar />

      {/* 2. Hero Section */}
      <HeroSection />

      {/* 3. Heritage Category Grid */}
      <CategoryScroll />

      {/* 4. Featured Masterpiece Products */}
      <FeaturedProducts />

      {/* 4.5 Interactive India Heritage Craft Map */}
      <IndiaCraftMap />

      {/* 5. Value Pillars & Direct Impact */}
      <ValuePillars />

      {/* 6. Master Artisan Spotlight */}
      <section className="artisan-spotlight-section">
        <div className="container">
          <div className="section-head-center">
            <span className="section-eyebrow">{t('livingTraditions')}</span>
            <h2 className="section-title">{t('meetMasterArtisans')}</h2>
            <p className="section-subtext">
              {t('artisanSpotlightDesc')}
            </p>
          </div>

          <div className="artisans-grid">
            {INITIAL_ARTISANS.slice(0, 3).map((artisan) => (
              <div key={artisan._id} className="artisan-card card card-elevated">
                <div className="artisan-card-header">
                  <img
                    src={artisan.avatar}
                    alt={artisan.name}
                    className="artisan-avatar-img"
                    loading="lazy"
                  />
                  <div className="artisan-basic-meta">
                    <h3 className="artisan-display-name">{artisan.displayName}</h3>
                    <p className="artisan-real-name">{artisan.name}</p>
                    <div className="artisan-location-pill">
                      <MapPin size={12} />
                      <span>{artisan.location.city}, {artisan.location.state}</span>
                    </div>
                  </div>
                </div>

                <div className="artisan-card-body">
                  <p className="artisan-short-bio">{artisan.bio}</p>

                  <div className="artisan-craft-tags">
                    {artisan.craftTypes.map((c, i) => (
                      <span key={i} className="craft-tag-pill">{c}</span>
                    ))}
                  </div>

                  <div className="artisan-stats-line">
                    <div className="artisan-exp">
                      <Award size={14} color="var(--color-gold-dark)" />
                      <span>{artisan.experienceYears}+ {t('yearsMastery')}</span>
                    </div>
                    <span className="artisan-works-count">{artisan.productCount} {t('creations')}</span>
                  </div>
                </div>

                <div className="artisan-card-footer">
                  <Link to={`/artisans/${artisan._id}`} className="btn btn-secondary btn-block btn-sm">
                    {t('viewStudio')}
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: 'var(--space-6)' }}>
            <Link to="/artisans" className="btn btn-primary btn-md">
              <Users size={18} /> {t('viewAllArtisans')} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Become an Artisan CTA Banner */}
      <section className="artisan-join-banner">
        <div className="container">
          <div className="join-banner-box">
            <div className="join-banner-text">
              <span className="join-eyebrow">{t('empowermentProgram')}</span>
              <h2 className="join-title">{t('areYouArtisan')}</h2>
              <p className="join-desc">
                {t('joinDesc')}
              </p>
            </div>
            <div className="join-banner-action">
              <Link to="/register?role=artisan" className="btn btn-gold btn-lg">
                <Store size={20} /> {t('registerWorkshop')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .artisan-spotlight-section {
          padding: var(--space-12) 0;
          background-color: var(--color-bg-main);
        }
        .artisans-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-6);
        }
        @media (min-width: 768px) {
          .artisans-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
        .artisan-card {
          background-color: var(--color-bg-card);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
          transition: background-color var(--transition-normal);
        }
        .artisan-card-header {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          padding: var(--space-5);
          border-bottom: 1px solid var(--color-border-subtle);
        }
        .artisan-avatar-img {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid var(--color-gold);
        }
        .artisan-display-name {
          font-family: var(--font-heading);
          font-size: 1.15rem;
          color: var(--color-text-main);
          line-height: 1.2;
        }
        .artisan-real-name {
          font-size: 0.8rem;
          color: var(--color-text-muted);
        }
        .artisan-location-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 0.72rem;
          color: var(--color-primary);
          margin-top: 2px;
        }
        .artisan-card-body {
          padding: var(--space-5);
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .artisan-short-bio {
          font-size: 0.85rem;
          color: var(--color-text-secondary);
          line-height: 1.5;
          margin-bottom: var(--space-4);
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .artisan-craft-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-bottom: var(--space-4);
        }
        .craft-tag-pill {
          background-color: var(--color-bg-secondary);
          color: var(--color-text-main);
          font-size: 0.7rem;
          font-weight: 600;
          padding: 3px 8px;
          border-radius: var(--radius-sm);
        }
        .artisan-stats-line {
          margin-top: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.75rem;
          color: var(--color-text-muted);
          padding-top: var(--space-2);
          border-top: 1px solid var(--color-border-subtle);
        }
        .artisan-exp {
          display: flex;
          align-items: center;
          gap: 4px;
          color: var(--color-text-main);
          font-weight: 500;
        }
        .artisan-card-footer {
          padding: 0 var(--space-5) var(--space-5);
        }
        .artisan-join-banner {
          padding: var(--space-10) 0;
          background: linear-gradient(135deg, var(--color-primary-dark) 0%, var(--color-primary) 100%);
        }
        .join-banner-box {
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
          align-items: flex-start;
          color: #FFFFFF;
        }
        @media (min-width: 768px) {
          .join-banner-box {
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
          }
        }
        .join-eyebrow {
          font-size: 0.75rem;
          text-transform: uppercase;
          color: var(--color-gold-light);
          font-weight: 700;
          letter-spacing: 0.08em;
          display: block;
          margin-bottom: 4px;
        }
        .join-title {
          font-family: var(--font-heading);
          color: #FFFFFF;
          font-size: clamp(1.6rem, 2vw + 1rem, 2.5rem);
          margin-bottom: var(--space-2);
        }
        .join-desc {
          font-size: 0.95rem;
          color: #F8EFEA;
          max-width: 600px;
          line-height: 1.5;
        }

        /* In-Page Live Category Showcase (Directly below CategoryBar) */
        .inpage-category-showcase {
          padding: var(--space-8) 0 var(--space-12);
          background-color: var(--color-bg-secondary);
          border-bottom: 1px solid var(--color-border);
          animation: fadeIn 0.3s ease-out;
          transition: background-color var(--transition-normal);
        }
        .inpage-showcase-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          margin-bottom: var(--space-6);
          padding-bottom: var(--space-4);
          border-bottom: 1px solid var(--color-border);
          gap: 16px;
          flex-wrap: wrap;
        }
        .inpage-title-box {
          display: flex;
          flex-direction: column;
        }
        .inpage-badge-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 4px;
        }
        .inpage-eyebrow {
          font-size: 0.72rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--color-primary);
          font-weight: 700;
        }
        .inpage-count-chip {
          background-color: var(--color-green-light);
          color: var(--color-green);
          border: 1px solid var(--color-green-border);
          font-size: 0.72rem;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 999px;
        }
        .inpage-title {
          font-family: var(--font-heading);
          font-size: clamp(1.6rem, 2.5vw + 0.5rem, 2.4rem);
          color: var(--color-text-main);
          line-height: 1.2;
          margin: 4px 0;
        }
        .inpage-subtitle {
          font-size: 0.85rem;
          color: var(--color-text-muted);
        }
        .btn-clear-inpage {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-border);
          padding: 8px 16px;
          border-radius: var(--radius-full);
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--color-text-main);
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
        }
        .btn-clear-inpage:hover {
          border-color: var(--color-primary);
          color: var(--color-primary);
          background-color: var(--color-bg-tertiary);
        }
        .inpage-product-grid {
          margin-top: var(--space-2);
        }
        .empty-category-card {
          padding: var(--space-8);
          text-align: center;
          background-color: var(--color-bg-card);
          border-radius: var(--radius-lg);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          color: var(--color-text-muted);
          transition: background-color var(--transition-normal);
        }
      `}</style>
    </div>
  );
};

export default Home;
