import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Compass,
  ChevronLeft,
  ChevronRight,
  Star,
  MapPin,
  Flame,
  Tag,
  Clock
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';

const SPOTLIGHT_CRAFTS = [
  {
    id: 'prod_1',
    titleEn: 'Jaipur Hand-Painted Cobalt Blue Pottery Plate',
    titleHi: 'जयपुर हस्तनिर्मित कोबाल्ट ब्लू पॉटरी सजावटी प्लेट',
    categoryEn: 'Blue Pottery',
    categoryHi: 'रॉयल ब्लू पॉटरी',
    regionEn: 'Jaipur, Rajasthan',
    regionHi: 'जयपुर, राजस्थान',
    artisanName: 'Ramprasad Kumawat',
    artisanRoleEn: 'Master Craftsman',
    artisanRoleHi: 'मास्टर शिल्पकार',
    price: 1850,
    originalPrice: 2600,
    savingEn: '29% Direct Saving',
    savingHi: '29% सीधी बचत',
    badgeEn: 'Craft of the Day',
    badgeHi: 'आज का विशेष शिल्प',
    rating: 4.9,
    reviewsCount: 42,
    image: '/images/crafts/photo-1651388318722-adde69b08475.avif',
    materialEn: 'Quartz Clay • Cobalt Glaze',
    materialHi: 'क्वार्ट्ज क्ले • कोबाल्ट ग्लेज़',
    giTag: true,
  },
  {
    id: 'prod_5',
    titleEn: 'Sacred Mithila Madhubani Canvas Painting',
    titleHi: 'पवित्र मिथिला मधुबनी कल्पवृक्ष कैनवास पेंटिंग',
    categoryEn: 'Madhubani Art',
    categoryHi: 'मधुबनी लोक चित्रकला',
    regionEn: 'Madhubani, Bihar',
    regionHi: 'मधुबनी, बिहार',
    artisanName: 'Sunita Devi',
    artisanRoleEn: 'State Awardee',
    artisanRoleHi: 'राज्य पुरस्कार सम्मानित',
    price: 4200,
    originalPrice: 5800,
    savingEn: '28% Direct Saving',
    savingHi: '28% सीधी बचत',
    badgeEn: 'Heritage Spotlight',
    badgeHi: 'धरोहर स्पॉटलाइट',
    rating: 5.0,
    reviewsCount: 56,
    image: '/images/crafts/photo-1692481642832-1952101f74ab.avif',
    materialEn: 'Natural Pigments • Hand-Painted',
    materialHi: 'प्राकृतिक रंग • हाथ से चित्रित',
    giTag: true,
  },
  {
    id: 'prod_10',
    titleEn: 'Artisan Brass Peacock Oil Lamp (Vilakku)',
    titleHi: 'शिल्पकार पीतल मयूर कुथु विलाक्कु दीया',
    categoryEn: 'Brass Art',
    categoryHi: 'पीतल कला',
    regionEn: 'Moradabad, UP',
    regionHi: 'मुरादाबाद, उत्तर प्रदेश',
    artisanName: 'Dhokra Heritage Guild',
    artisanRoleEn: 'Panchdhatu Artisan',
    artisanRoleHi: 'पंचधातु शिल्पकार',
    price: 3200,
    originalPrice: 4500,
    savingEn: '30% Direct Saving',
    savingHi: '30% सीधी बचत',
    badgeEn: 'Artisan Bestseller',
    badgeHi: 'बेस्टसेलर शिल्प',
    rating: 4.8,
    reviewsCount: 34,
    image: '/images/crafts/photo-1699550887507-33dafaaa26ba.avif',
    materialEn: 'Virgin Cast Brass • Antique Finish',
    materialHi: 'शुद्ध पीतल • विंटेज फ़िनिश',
    giTag: true,
  },
  {
    id: 'prod_7',
    titleEn: 'Carved Sheesham Wood Spice Box with Inlay',
    titleHi: 'शीशम की लकड़ी का नकाशीदार तरकशी मसाला बॉक्स',
    categoryEn: 'Wooden Handicrafts',
    categoryHi: 'काष्ठ हस्तशिल्प',
    regionEn: 'Saharanpur, UP',
    regionHi: 'सहारनपुर, उत्तर प्रदेश',
    artisanName: 'Master Tarkashi Guild',
    artisanRoleEn: 'Woodcarving Master',
    artisanRoleHi: 'काष्ठ नक्काशी मास्टर',
    price: 2150,
    originalPrice: 3100,
    savingEn: '31% Direct Saving',
    savingHi: '31% सीधी बचत',
    badgeEn: 'Handmade Luxury',
    badgeHi: 'हस्तनिर्मित लक्ज़री',
    rating: 4.9,
    reviewsCount: 48,
    image: '/images/crafts/premium_photo-1679811677744-c48e8d887fa5.avif',
    materialEn: 'Indian Rosewood • Brass Tarkashi',
    materialHi: 'भारतीय शीशम • पीतल तारकशी',
    giTag: false,
  },
  {
    id: 'prod_2',
    titleEn: 'Royal Turquoise Blue Pottery Storage Jar',
    titleHi: 'शाही फ़िरोज़ा ब्लू पॉटरी सजावटी मर्तबान',
    categoryEn: 'Blue Pottery',
    categoryHi: 'रॉयल ब्लू पॉटरी',
    regionEn: 'Jaipur, Rajasthan',
    regionHi: 'जयपुर, राजस्थान',
    artisanName: 'Kumawat Blue Art',
    artisanRoleEn: 'Third-Gen Potter',
    artisanRoleHi: 'तृतीय-पीढ़ी कुम्हार',
    price: 2450,
    originalPrice: 3500,
    savingEn: '30% Direct Saving',
    savingHi: '30% सीधी बचत',
    badgeEn: 'Limited Creation',
    badgeHi: 'सीमित कृति',
    rating: 4.9,
    reviewsCount: 37,
    image: '/images/crafts/photo-1764218057040-5427eb0f1f5a.avif',
    materialEn: 'Quartz Body • Mineral Glaze',
    materialHi: 'क्वार्ट्ज बेस • खनिज ग्लेज़',
    giTag: true,
  },
];

const HeroSection = () => {
  const { t, isHindi } = useLanguage();
  const [spotlightSlides, setSpotlightSlides] = useState(SPOTLIGHT_CRAFTS);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);

  // Merge admin-featured live products into spotlight carousel
  useEffect(() => {
    let mounted = true;
    const loadFeatured = async () => {
      try {
        const res = await api.get('/products', { featured: 'true', limit: 6 });
        if (mounted && res?.success && Array.isArray(res.products) && res.products.length > 0) {
          const mapped = res.products.map((p) => {
            const mrp = Math.round(p.price * 1.35);
            return {
              id: p._id,
              titleEn: p.title,
              titleHi: p.title,
              categoryEn: p.category,
              categoryHi: p.category,
              regionEn: p.region || 'India',
              regionHi: p.region || 'भारत',
              artisanName: p.artisanId?.name || 'Master Artisan',
              artisanRoleEn: 'Verified Master Artisan',
              artisanRoleHi: 'सत्यापित मुख्य शिल्पकार',
              price: p.price,
              originalPrice: mrp,
              savingEn: '26% Direct Saving',
              savingHi: '26% सीधी बचत',
              badgeEn: 'Admin Spotlight',
              badgeHi: 'विशेष स्पॉटलाइट',
              rating: 4.9,
              reviewsCount: 38,
              image: p.images?.[0]?.url || p.images?.[0] || '/images/crafts/photo-1651388318722-adde69b08475.avif',
              materialEn: p.materials?.slice(0, 2).join(' • ') || 'Authentic Handmade',
              materialHi: p.materials?.slice(0, 2).join(' • ') || 'प्रामाणिक हस्तनिर्मित',
              giTag: true,
            };
          });
          setSpotlightSlides([...mapped, ...SPOTLIGHT_CRAFTS].slice(0, 6));
          setCurrentSlide(0);
        }
      } catch {
        // Retain static spotlight showcase if offline
      }
    };
    loadFeatured();
    return () => {
      mounted = false;
    };
  }, []);

  // 5.5s auto-rotation timer
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % spotlightSlides.length);
    }, 5500);

    return () => clearInterval(timer);
  }, [isPaused, spotlightSlides.length]);

  const handlePrev = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentSlide((prev) => (prev === 0 ? spotlightSlides.length - 1 : prev - 1));
  };

  const handleNext = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentSlide((prev) => (prev + 1) % spotlightSlides.length);
  };

  const handleTouchStart = (e) => {
    setTouchStartX(e.touches[0].clientX);
    setIsPaused(true);
  };

  const handleTouchEnd = (e) => {
    setIsPaused(false);
    if (!touchStartX) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        // Swiped left -> next
        setCurrentSlide((prev) => (prev + 1) % spotlightSlides.length);
      } else {
        // Swiped right -> prev
        setCurrentSlide((prev) => (prev === 0 ? spotlightSlides.length - 1 : prev - 1));
      }
    }
    setTouchStartX(null);
  };

  const currentCraft = spotlightSlides[currentSlide] || SPOTLIGHT_CRAFTS[0];

  return (
    <section className="hero-section">
      <div className="container hero-container">
        {/* Left Column: Hero Copy & CTA */}
        <div className="hero-text-content">
          <div className="hero-badge">
            <Sparkles size={14} color="var(--color-gold)" />
            <span>{t('heroEyebrow')}</span>
          </div>

          <h1 className="hero-title">
            {t('heroTitle1')} <span className="highlight-text">{t('heroTitle2')}</span>
          </h1>

          <p className="hero-description">
            {t('heroDesc')}
          </p>

          <div className="hero-cta-group">
            <Link to="/explore" className="btn btn-primary btn-lg hero-btn">
              <Compass size={18} /> {t('heroBtnExplore')}
            </Link>
            <Link to="/custom-order" className="btn btn-secondary btn-lg hero-btn">
              {t('heroBtnCustom')} <ArrowRight size={18} />
            </Link>
          </div>

          {/* Value Stats Row */}
          <div className="hero-stats-row">
            <div className="hero-stat-item">
              <span className="stat-number">{t('heroStat1Num')}</span>
              <span className="stat-label">{t('heroStat1Label')}</span>
            </div>
            <div className="stat-divider" />
            <div className="hero-stat-item">
              <span className="stat-number">{t('heroStat2Num')}</span>
              <span className="stat-label">{t('heroStat2Label')}</span>
            </div>
            <div className="stat-divider" />
            <div className="hero-stat-item">
              <span className="stat-number">{t('heroStat3Num')}</span>
              <span className="stat-label">{t('heroStat3Label')}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic Auto-Rotating Craft Showcase Ad */}
        <div
          className="hero-spotlight-wrapper"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Top Live Banner Bar */}
          <div className="spotlight-header-bar">
            <div className="spotlight-live-pill">
              <span className="pulse-dot" />
              <Flame size={13} className="flame-icon" />
              <span className="live-pill-text">
                {isHindi ? 'लाइव शिल्प ऑफर • हर 5 सेकंड में अपडेट' : 'LIVE SPOTLIGHT • ROTATES EVERY 5S'}
              </span>
            </div>
            <span className="spotlight-counter">
              {currentSlide + 1} / {SPOTLIGHT_CRAFTS.length}
            </span>
          </div>

          {/* The Clickable Ad Card (Opens Product Page on Tap) */}
          <Link
            to={`/products/${currentCraft.id}`}
            className="hero-spotlight-card"
            title={isHindi ? `${currentCraft.titleHi} का विवरण देखें` : `View ${currentCraft.titleEn}`}
          >
            {/* Visual Container */}
            <div className="spotlight-image-container">
              <img
                key={currentCraft.id}
                src={currentCraft.image}
                alt={isHindi ? currentCraft.titleHi : currentCraft.titleEn}
                className="spotlight-product-img"
              />

              {/* Floating Top Chips */}
              <div className="spotlight-chips-row">
                <span className="chip-badge chip-featured">
                  <Sparkles size={12} />
                  {isHindi ? currentCraft.badgeHi : currentCraft.badgeEn}
                </span>

                {currentCraft.giTag && (
                  <span className="chip-badge chip-gi">
                    <ShieldCheck size={12} />
                    {isHindi ? 'जीआई प्रमाणित' : 'GI Certified'}
                  </span>
                )}
              </div>

              {/* Bottom Price Overlay on Image */}
              <div className="spotlight-image-overlay">
                <div className="overlay-price-group">
                  <div className="price-tag-wrap">
                    <span className="current-price">₹{currentCraft.price.toLocaleString('en-IN')}</span>
                    <span className="original-price">₹{currentCraft.originalPrice.toLocaleString('en-IN')}</span>
                  </div>
                  <span className="discount-pill">
                    <Tag size={11} /> {isHindi ? currentCraft.savingHi : currentCraft.savingEn}
                  </span>
                </div>
              </div>

              {/* Nav Arrows (Subtle overlay controls) */}
              <button
                type="button"
                className="spotlight-nav-btn prev"
                onClick={handlePrev}
                aria-label="Previous Featured Craft"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="spotlight-nav-btn next"
                onClick={handleNext}
                aria-label="Next Featured Craft"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Bottom Details Section */}
            <div className="spotlight-details">
              <div className="spotlight-meta-line">
                <span className="spotlight-region">
                  <MapPin size={13} color="var(--color-primary)" />
                  {isHindi ? currentCraft.regionHi : currentCraft.regionEn}
                </span>
                <span className="spotlight-category">
                  {isHindi ? currentCraft.categoryHi : currentCraft.categoryEn}
                </span>
              </div>

              <h2 className="spotlight-title">
                {isHindi ? currentCraft.titleHi : currentCraft.titleEn}
              </h2>

              <div className="spotlight-artisan-row">
                <div className="artisan-info">
                  <span className="artisan-name">{currentCraft.artisanName}</span>
                  <span className="artisan-role">
                    • {isHindi ? currentCraft.artisanRoleHi : currentCraft.artisanRoleEn}
                  </span>
                </div>

                <div className="spotlight-rating">
                  <Star size={13} fill="#F59E0B" color="#F59E0B" />
                  <span className="rating-score">{currentCraft.rating}</span>
                  <span className="rating-count">({currentCraft.reviewsCount})</span>
                </div>
              </div>

              {/* Action Button Strip */}
              <div className="spotlight-action-row">
                <span className="spotlight-direct-guarantee">
                  <ShieldCheck size={14} color="var(--color-green)" />
                  {isHindi ? '100% बिचौलिया-मुक्त सीधी खरीद' : '100% Zero-Brokerage Direct Craft'}
                </span>
                <span className="spotlight-view-btn">
                  <span>{isHindi ? 'शिल्प देखें' : 'View Craft'}</span>
                  <ArrowRight size={15} className="view-arrow" />
                </span>
              </div>
            </div>

            {/* Auto-Slide Progress Bar */}
            <div className="spotlight-progress-track">
              <div
                key={currentSlide}
                className={`spotlight-progress-fill ${isPaused ? 'paused' : 'running'}`}
              />
            </div>
          </Link>

          {/* Slide Indicator Dots */}
          <div className="spotlight-dots-bar">
            {spotlightSlides.map((craft, idx) => (
              <button
                key={craft.id}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setCurrentSlide(idx);
                }}
                className={`spotlight-dot ${idx === currentSlide ? 'active' : ''}`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .hero-section {
          background-color: var(--color-bg-main);
          padding: var(--space-8) 0 var(--space-12);
          border-bottom: 1px solid var(--color-border);
          position: relative;
          overflow: hidden;
          transition: background-color var(--transition-normal);
        }
        .hero-container {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-8);
          align-items: center;
        }
        @media (min-width: 1024px) {
          .hero-container {
            grid-template-columns: 1.05fr 0.95fr;
            gap: var(--space-10);
            padding-top: var(--space-4);
          }
        }
        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-gold-border);
          color: var(--color-gold-dark);
          padding: 6px 14px;
          border-radius: var(--radius-full);
          font-size: 0.8rem;
          font-weight: 600;
          box-shadow: var(--shadow-sm);
          margin-bottom: var(--space-4);
          transition: background-color var(--transition-normal);
        }
        .hero-title {
          font-family: var(--font-heading);
          font-size: clamp(2.2rem, 3.5vw + 1rem, 3.75rem);
          line-height: 1.12;
          color: var(--color-text-main);
          margin-bottom: var(--space-4);
        }
        .highlight-text {
          color: var(--color-primary);
          font-style: italic;
          position: relative;
        }
        .hero-description {
          font-size: clamp(0.95rem, 1vw + 0.5rem, 1.125rem);
          color: var(--color-text-secondary);
          line-height: 1.65;
          margin-bottom: var(--space-6);
          max-width: 580px;
        }
        .hero-cta-group {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-3);
          margin-bottom: var(--space-8);
        }
        @media (max-width: 480px) {
          .hero-btn {
            width: 100%;
          }
        }
        .hero-stats-row {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          padding-top: var(--space-4);
          border-top: 1px solid var(--color-border);
        }
        .hero-stat-item {
          display: flex;
          flex-direction: column;
        }
        .stat-number {
          font-family: var(--font-heading);
          font-size: 1.45rem;
          font-weight: 700;
          color: var(--color-primary);
          line-height: 1.1;
        }
        .stat-label {
          font-size: 0.75rem;
          color: var(--color-text-muted);
          font-weight: 500;
        }
        .stat-divider {
          width: 1px;
          height: 32px;
          background-color: var(--color-border);
        }

        /* ==========================================================================
           Dynamic Craft Spotlight Ad Card Styles
           - Displayed seamlessly on Desktop and Mobile
           ========================================================================== */
        .hero-spotlight-wrapper {
          display: block;
          position: relative;
          width: 100%;
          max-width: 520px;
          margin: 0 auto;
        }

        .spotlight-header-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
          padding: 0 4px;
        }

        .spotlight-live-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(140, 59, 36, 0.08);
          border: 1px solid rgba(140, 59, 36, 0.2);
          padding: 4px 10px;
          border-radius: var(--radius-full);
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--color-primary);
          letter-spacing: 0.03em;
        }

        [data-theme="dark"] .spotlight-live-pill {
          background: rgba(224, 122, 95, 0.15);
          border-color: rgba(224, 122, 95, 0.3);
          color: #F8B4A5;
        }

        .pulse-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #10B981;
          box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
          animation: pulse 1.8s infinite;
        }

        @keyframes pulse {
          0% {
            transform: scale(0.95);
            box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
          }
          70% {
            transform: scale(1);
            box-shadow: 0 0 0 6px rgba(16, 185, 129, 0);
          }
          100% {
            transform: scale(0.95);
            box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
          }
        }

        .flame-icon {
          color: #F59E0B;
        }

        .live-pill-text {
          font-size: 0.7rem;
        }

        .spotlight-counter {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--color-text-muted);
          background: var(--color-bg-card);
          padding: 3px 8px;
          border-radius: var(--radius-full);
          border: 1px solid var(--color-border);
        }

        /* The Link Card Container */
        .hero-spotlight-card {
          display: block;
          text-decoration: none;
          color: inherit;
          background: var(--color-bg-card);
          border-radius: var(--radius-xl);
          overflow: hidden;
          border: 1.5px solid var(--color-border);
          box-shadow: 0 16px 36px -12px rgba(0, 0, 0, 0.12), 0 4px 12px rgba(0, 0, 0, 0.04);
          transition: transform 0.28s ease, box-shadow 0.28s ease, border-color 0.28s ease;
          position: relative;
        }

        [data-theme="dark"] .hero-spotlight-card {
          border-color: rgba(255, 255, 255, 0.1);
          box-shadow: 0 16px 40px -10px rgba(0, 0, 0, 0.5);
        }

        .hero-spotlight-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 22px 46px -12px rgba(140, 59, 36, 0.2), 0 8px 18px rgba(0, 0, 0, 0.06);
          border-color: var(--color-primary-light);
        }

        /* Image Box */
        .spotlight-image-container {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 10.5;
          overflow: hidden;
          background-color: #1a1614;
        }

        .spotlight-product-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.55s ease, filter 0.55s ease;
          animation: fadeIn 0.45s ease-out;
        }

        .hero-spotlight-card:hover .spotlight-product-img {
          transform: scale(1.04);
        }

        @keyframes fadeIn {
          from {
            opacity: 0.65;
            transform: scale(1.02);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        /* Floating Chips */
        .spotlight-chips-row {
          position: absolute;
          top: 12px;
          left: 12px;
          right: 12px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          z-index: 2;
          pointer-events: none;
        }

        .chip-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 10px;
          border-radius: var(--radius-full);
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.02em;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
          backdrop-filter: blur(8px);
        }

        .chip-featured {
          background: rgba(140, 59, 36, 0.92);
          color: #FFFFFF;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .chip-gi {
          background: rgba(19, 17, 15, 0.85);
          color: #F7EEDC;
          border: 1px solid rgba(212, 160, 23, 0.45);
        }

        /* Price Overlay at bottom of image */
        .spotlight-image-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          background: linear-gradient(to top, rgba(14, 12, 10, 0.92) 0%, rgba(14, 12, 10, 0.55) 60%, transparent 100%);
          padding: 32px 14px 10px;
          z-index: 2;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
        }

        .overlay-price-group {
          display: flex;
          align-items: baseline;
          gap: 8px;
          flex-wrap: wrap;
        }

        .price-tag-wrap {
          display: flex;
          align-items: baseline;
          gap: 6px;
        }

        .current-price {
          font-family: var(--font-heading);
          font-size: 1.55rem;
          font-weight: 700;
          color: #FFFFFF;
          line-height: 1;
        }

        .original-price {
          font-size: 0.82rem;
          text-decoration: line-through;
          color: rgba(255, 255, 255, 0.6);
        }

        .discount-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: #10B981;
          color: #FFFFFF;
          padding: 3px 8px;
          border-radius: var(--radius-sm);
          font-size: 0.68rem;
          font-weight: 700;
          box-shadow: 0 2px 6px rgba(16, 185, 129, 0.3);
        }

        /* Navigation Arrows on image sides */
        .spotlight-nav-btn {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.9);
          border: 1px solid rgba(0, 0, 0, 0.1);
          color: #1a1614;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 4;
          opacity: 0.82;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
          transition: all 0.2s ease;
        }

        [data-theme="dark"] .spotlight-nav-btn {
          background: rgba(30, 26, 23, 0.9);
          color: #FFFFFF;
          border-color: rgba(255, 255, 255, 0.15);
        }

        .spotlight-nav-btn:hover {
          opacity: 1;
          transform: translateY(-50%) scale(1.08);
          background: var(--color-primary);
          color: #FFFFFF;
        }

        .spotlight-nav-btn.prev {
          left: 10px;
        }

        .spotlight-nav-btn.next {
          right: 10px;
        }

        /* Details Section */
        .spotlight-details {
          padding: 14px 16px 14px;
        }

        .spotlight-meta-line {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.75rem;
          color: var(--color-text-muted);
          margin-bottom: 6px;
        }

        .spotlight-region {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-weight: 600;
          color: var(--color-primary);
        }

        .spotlight-category {
          background: var(--color-bg-secondary);
          padding: 2px 8px;
          border-radius: var(--radius-sm);
          font-size: 0.7rem;
          font-weight: 500;
        }

        .spotlight-title {
          font-family: var(--font-heading);
          font-size: 1.18rem;
          font-weight: 700;
          color: var(--color-text-main);
          margin-bottom: 8px;
          line-height: 1.25;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .spotlight-artisan-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 10px;
          margin-bottom: 10px;
          border-bottom: 1px dashed var(--color-border);
          font-size: 0.78rem;
        }

        .artisan-info {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .artisan-name {
          font-weight: 600;
          color: var(--color-text-main);
        }

        .artisan-role {
          color: var(--color-text-muted);
          font-size: 0.74rem;
        }

        .spotlight-rating {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          background: rgba(245, 158, 11, 0.1);
          padding: 2px 6px;
          border-radius: var(--radius-sm);
        }

        .rating-score {
          font-weight: 700;
          color: #B45309;
          font-size: 0.75rem;
        }

        [data-theme="dark"] .rating-score {
          color: #FBBF24;
        }

        .rating-count {
          color: var(--color-text-muted);
          font-size: 0.7rem;
        }

        /* Action Row */
        .spotlight-action-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }

        .spotlight-direct-guarantee {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 0.72rem;
          font-weight: 600;
          color: var(--color-green);
        }

        .spotlight-view-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: var(--color-primary);
          color: #FFFFFF;
          padding: 6px 14px;
          border-radius: var(--radius-full);
          font-size: 0.78rem;
          font-weight: 600;
          transition: background 0.2s ease, transform 0.2s ease;
          box-shadow: var(--shadow-sm);
        }

        .hero-spotlight-card:hover .spotlight-view-btn {
          background: var(--color-primary-hover);
        }

        .hero-spotlight-card:hover .view-arrow {
          transform: translateX(3px);
          transition: transform 0.2s ease;
        }

        /* Progress Bar */
        .spotlight-progress-track {
          width: 100%;
          height: 3px;
          background: var(--color-border-subtle);
          overflow: hidden;
        }

        .spotlight-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--color-gold), var(--color-primary));
          width: 0%;
        }

        .spotlight-progress-fill.running {
          animation: progressTimer 5.5s linear forwards;
        }

        .spotlight-progress-fill.paused {
          animation-play-state: paused;
        }

        @keyframes progressTimer {
          from {
            width: 0%;
          }
          to {
            width: 100%;
          }
        }

        /* Indicator Dots below card */
        .spotlight-dots-bar {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          margin-top: 10px;
        }

        .spotlight-dot {
          height: 7px;
          width: 7px;
          border-radius: var(--radius-full);
          border: none;
          background: var(--color-border);
          cursor: pointer;
          padding: 0;
          transition: all 0.3s ease;
        }

        .spotlight-dot.active {
          width: 26px;
          background: var(--color-primary);
          box-shadow: 0 1px 4px rgba(140, 59, 36, 0.4);
        }

        /* ==========================================================================
           Mobile Specific Enhancements: Clean & Responsive Spotlight Card
           - Div .hero-text-content is hidden on mobile size (< 768px)
           - Only the dynamic rotating ad card is shown on mobile
           ========================================================================== */
        @media (max-width: 1023px) {
          .hero-section {
            padding: var(--space-5) 0 var(--space-8);
          }
          .hero-spotlight-wrapper {
            display: block !important;
            max-width: 100%;
          }
          .hero-description {
            max-width: 100%;
          }
        }

        @media (max-width: 768px) {
          .hero-text-content {
            display: none !important;
          }
          .hero-container {
            grid-template-columns: 1fr;
            gap: 0;
            padding-top: 0;
          }
          .hero-section {
            padding: var(--space-3) 0 var(--space-6);
          }
          .hero-spotlight-wrapper {
            margin-top: 0;
            max-width: 100%;
          }
          .spotlight-image-container {
            aspect-ratio: 16 / 10.5;
          }
          .spotlight-details {
            padding: 12px 14px;
          }
          .current-price {
            font-size: 1.4rem;
          }
          .spotlight-title {
            font-size: 1.05rem;
          }
          .spotlight-action-row {
            flex-direction: row;
          }
          .spotlight-direct-guarantee {
            font-size: 0.68rem;
          }
          .spotlight-view-btn {
            padding: 5px 12px;
            font-size: 0.74rem;
          }
          .spotlight-nav-btn {
            width: 30px;
            height: 30px;
          }
        }
      `}</style>
    </section>
  );
};

export default HeroSection;
