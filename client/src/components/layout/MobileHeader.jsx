import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  Search,
  X,
  User,
  UserCog,
  Compass,
  Users,
  Sparkles,
  Store,
  ShieldCheck,
  Info,
  Phone,
  Palette,
  ExternalLink,
  MessageCircle,
  Globe,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { INITIAL_PRODUCTS, INITIAL_CATEGORIES } from '../../data/mockData';

const CATEGORY_NAMES_MAP = {
  'Pottery & Ceramics': 'मिट्टी के बर्तन',
  'Textiles & Weaving': 'वस्त्र व हथकरघा',
  'Woodwork': 'काष्ठ शिल्प',
  'Metal Crafts': 'धातु शिल्प',
  'Paintings & Art': 'चित्रकला व कला',
  'Jewelry': 'पारंपरिक आभूषण',
  'Stone Craft': 'प्रस्तर शिल्प',
  'Leather': 'चर्म शिल्प',
  'Home Decor': 'गृह सज्जा',
  'All Crafts': 'सभी शिल्प'
};

const MobileHeader = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { wishlistCount } = useWishlist();
  const { theme, setTheme, isDark } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const isHindi = language === 'hi';
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const searchContainerRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  const accountPath = user?.role === 'admin'
    ? '/admin/dashboard'
    : user?.role === 'artisan'
    ? '/artisan/dashboard'
    : '/customer/dashboard';

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setSuggestionsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  const cleanQ = query.trim().toLowerCase();
  const matchingCategories = cleanQ.length >= 2
    ? INITIAL_CATEGORIES.filter((c) => c.name.toLowerCase().includes(cleanQ)).slice(0, 3)
    : [];
  const matchingProducts = cleanQ.length >= 2
    ? INITIAL_PRODUCTS.filter(
        (p) =>
          p.title.toLowerCase().includes(cleanQ) ||
          p.category.toLowerCase().includes(cleanQ) ||
          p.region.toLowerCase().includes(cleanQ)
      ).slice(0, 4)
    : [];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      setSuggestionsOpen(false);
      navigate(`/explore?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <>
      <header className="mobile-header-wrapper visible-mobile">
        {/* Brand Bar: Logo on Left, Chic Modern Menu on Right */}
        <div className="mobile-header-bar">
          <Link to="/" className="mobile-brand" onClick={closeDrawer}>
            <img src="/logo.svg" alt="ShilpSetu Logo" className="mobile-logo-img" />
            <div className="mobile-brand-info">
              <span className="mobile-brand-title">ShilpSetu</span>
              <span className="mobile-brand-sub">{isHindi ? 'भारत में हस्तनिर्मित' : 'Handmade in India'}</span>
            </div>
          </Link>

          {/* Modern Luxury Capsule Menu Button on Right */}
          <button
            type="button"
            className="mobile-modern-menu-btn"
            onClick={() => setDrawerOpen(true)}
            aria-label={isHindi ? 'नेविगेशन मेनू खोलें' : 'Open Navigation Menu'}
            title={isHindi ? 'विरासत मेनू खोलें' : 'Open Heritage Menu'}
          >
            <span className="menu-capsule-text">{isHindi ? 'मेनू' : 'Menu'}</span>
            <div className="staggered-bars-icon" aria-hidden="true">
              <span className="bar bar-top" />
              <span className="bar bar-mid" />
              <span className="bar bar-bot" />
            </div>
          </button>
        </div>

        {/* Permanently Open Search Bar (Hidden on Login/Register page) */}
        {!isAuthPage && (
          <div className="mobile-search-bar-strip" ref={searchContainerRef}>
            <form onSubmit={handleSearchSubmit} className="mobile-search-open-form">
              <Search size={17} className="search-icon-mobile-open" />
              <input
                type="text"
                placeholder={t('searchPlaceholder')}
                value={query}
                onFocus={() => setSuggestionsOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSuggestionsOpen(true);
                }}
                className="mobile-search-open-input"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSuggestionsOpen(false);
                  }}
                  className="mobile-search-clear-btn"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </form>

            {/* Live Mobile Auto-Suggestions */}
            {suggestionsOpen && cleanQ.length >= 2 && (
              <div className="mobile-search-suggestions">
                {matchingCategories.length > 0 && (
                  <div className="mobile-sug-section">
                    <span className="mobile-sug-title">{isHindi ? 'श्रेणियां' : 'Categories'}</span>
                    <div className="mobile-sug-chips">
                      {matchingCategories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          className="mobile-cat-chip"
                          onClick={() => {
                            setSuggestionsOpen(false);
                            setQuery('');
                            navigate(`/explore?category=${encodeURIComponent(cat.name)}`);
                          }}
                        >
                          {isHindi ? (CATEGORY_NAMES_MAP[cat.name] || cat.name) : cat.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {matchingProducts.length > 0 && (
                  <div className="mobile-sug-section">
                    <span className="mobile-sug-title">{isHindi ? 'मिलते-जुलते शिल्प' : 'Matching Crafts'}</span>
                    <div className="mobile-sug-list">
                      {matchingProducts.map((p) => {
                        const img = p.images?.[0]?.url || p.images?.[0] || '/logo.svg';
                        return (
                          <div
                            key={p._id || p.id}
                            className="mobile-sug-row"
                            onClick={() => {
                              setSuggestionsOpen(false);
                              setQuery('');
                              navigate(`/products/${p._id || p.id}`);
                            }}
                          >
                            <img src={img} alt={p.title} className="mobile-sug-img" />
                            <div className="mobile-sug-info">
                              <span className="mobile-sug-name">{p.title}</span>
                              <span className="mobile-sug-meta">{p.region} • ₹{p.price.toLocaleString('en-IN')}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  className="mobile-view-all-btn"
                  onClick={() => {
                    setSuggestionsOpen(false);
                    navigate(`/explore?q=${encodeURIComponent(query.trim())}`);
                  }}
                >
                  {isHindi ? `"${query}" के लिए सभी शिल्प खोजें →` : `Search all crafts for "${query}" →`}
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer Backdrop */}
      {drawerOpen && (
        <div
          className="mobile-drawer-overlay"
          onClick={closeDrawer}
          aria-hidden="true"
        />
      )}

      {/* Slide-over Navigation Drawer */}
      <aside
        className={`mobile-nav-drawer ${drawerOpen ? 'open' : ''}`}
        aria-label="Mobile Navigation Menu"
      >
        {/* Drawer Header */}
        <div className="drawer-header">
          <Link to="/" className="drawer-brand" onClick={closeDrawer}>
            <img src="/logo.svg" alt="ShilpSetu" className="drawer-logo-img" />
            <div>
              <span className="drawer-brand-title">ShilpSetu</span>
              <span className="drawer-brand-sub">{isHindi ? 'भारत की शिल्प विरासत' : 'Craft Heritage of India'}</span>
            </div>
          </Link>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={closeDrawer}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* User Card / Auth Status */}
        <div className="drawer-user-section">
          {isAuthenticated ? (
            <div className="drawer-user-card">
              <div className="drawer-user-avatar">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="drawer-avatar-photo" />
                ) : (
                  user.name.charAt(0).toUpperCase()
                )}
              </div>
              <div className="drawer-user-info">
                <span className="drawer-user-name">{user.name}</span>
                <span className="drawer-user-badge">{user.role.toUpperCase()}</span>
              </div>
              <Link
                to={user.role === 'artisan' ? '/artisan/profile' : '/profile'}
                className="drawer-edit-dp-btn"
                onClick={closeDrawer}
                title={t('manageProfile')}
              >
                <UserCog size={15} />
              </Link>
            </div>
          ) : (
            <div className="drawer-guest-card">
              <p className="drawer-guest-text">
                {isHindi
                  ? 'नमस्ते! शिल्पकारों से सीधे प्रामाणिक हस्तनिर्मित कृतियों की खोज करें।'
                  : 'Namaste! Discover genuine handmade crafts directly from master artisans.'}
              </p>
              <div className="drawer-guest-btn-row">
                <Link
                  to={location.pathname === '/login' || location.pathname === '/register' ? '/login' : `/login?redirect=${encodeURIComponent(location.pathname + location.search)}`}
                  className="btn btn-primary btn-sm"
                  onClick={closeDrawer}
                >
                  {isHindi ? 'लॉग इन' : 'Log In'}
                </Link>
                <Link
                  to={location.pathname === '/login' || location.pathname === '/register' ? '/register' : `/register?redirect=${encodeURIComponent(location.pathname + location.search)}`}
                  className="btn btn-outline btn-sm"
                  onClick={closeDrawer}
                >
                  {t('register')}
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Quick Language & Theme Controls (Mobile Drawer) */}
        <div className="drawer-preferences-box">
          <div className="drawer-pref-row">
            <span className="pref-label">
              <Globe size={15} />
              <span>{t('language')}</span>
            </span>
            <div className="pref-pill-group">
              <button
                type="button"
                className={`pref-pill ${language === 'en' ? 'active' : ''}`}
                onClick={() => setLanguage('en')}
              >
                English
              </button>
              <button
                type="button"
                className={`pref-pill ${language === 'hi' ? 'active' : ''}`}
                onClick={() => setLanguage('hi')}
              >
                हिन्दी
              </button>
            </div>
          </div>

          <div className="drawer-pref-row">
            <span className="pref-label">
              {isDark ? <Moon size={15} /> : <Sun size={15} />}
              <span>{t('theme')}</span>
            </span>
            <div className="pref-pill-group">
              <button
                type="button"
                className={`pref-pill ${!isDark ? 'active' : ''}`}
                onClick={() => setTheme('light')}
              >
                <Sun size={12} /> {t('light')}
              </button>
              <button
                type="button"
                className={`pref-pill ${isDark ? 'active' : ''}`}
                onClick={() => setTheme('dark')}
              >
                <Moon size={12} /> {t('dark')}
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Navigation Links (Heritage Concierge - Zero Duplication with Bottom Nav) */}
        <div className="drawer-links-container">
          <div className="drawer-section-heading">
            {isHindi ? 'शिल्पकार संपर्क व स्टूडियो' : 'ARTISAN COMMISSIONS & DIRECT STUDIOS'}
          </div>

          {/* Master Artisans Directory */}
          <Link to="/artisans" className="drawer-link-item drawer-link-featured" onClick={closeDrawer}>
            <Users size={18} className="drawer-icon" />
            <div className="drawer-link-text-wrap">
              <span>{t('artisans')}</span>
              <span className="drawer-pill-badge">{isHindi ? '100+ स्टूडियो' : '100+ Studios'}</span>
            </div>
          </Link>

          {/* Bespoke Custom Commission */}
          <Link to="/custom-order" className="drawer-link-item" onClick={closeDrawer}>
            <Sparkles size={18} className="drawer-icon" />
            <div className="drawer-link-text-wrap">
              <span>{t('customOrder')}</span>
              <span className="drawer-pill-badge gold">{isHindi ? 'सीधा कोट' : 'Direct Quote'}</span>
            </div>
          </Link>

          {isAuthenticated && (
            <Link
              to={user.role === 'artisan' ? '/artisan/profile' : '/profile'}
              className="drawer-link-item"
              onClick={closeDrawer}
            >
              <UserCog size={18} className="drawer-icon" />
              <span>{t('manageProfile')}</span>
            </Link>
          )}

          {/* Become an Artisan CTA */}
          {isAuthenticated && user.role === 'artisan' ? (
            <Link to="/artisan/dashboard" className="drawer-link-item drawer-highlight-cta" onClick={closeDrawer}>
              <Palette size={18} className="drawer-icon" />
              <span>{t('artisanStudio')}</span>
            </Link>
          ) : (
            <Link to="/register?role=artisan" className="drawer-link-item drawer-highlight-cta" onClick={closeDrawer}>
              <Store size={18} className="drawer-icon" />
              <div className="drawer-link-text-wrap">
                <span>{t('becomeArtisan')}</span>
                <span className="drawer-pill-badge green">{isHindi ? 'निःशुल्क जुड़ें' : 'Join Free'}</span>
              </div>
            </Link>
          )}

          {isAuthenticated && user.role === 'admin' && (
            <Link to="/admin/dashboard" className="drawer-link-item" onClick={closeDrawer}>
              <ShieldCheck size={18} className="drawer-icon" />
              <span>{isHindi ? 'प्लेटफ़ॉर्म एडमिन मॉडरेशन' : 'Platform Admin Moderation'}</span>
            </Link>
          )}

          <div className="drawer-divider" />
          <div className="drawer-section-heading">
            {isHindi ? 'प्रामाणिकता व जीआई मानक' : 'AUTHENTICITY & HERITAGE STANDARDS'}
          </div>

          <Link to="/about" className="drawer-link-item" onClick={closeDrawer}>
            <ShieldCheck size={18} className="drawer-icon" />
            <span>{t('giTagStandards')}</span>
          </Link>

          <Link to="/about" className="drawer-link-item" onClick={closeDrawer}>
            <Info size={18} className="drawer-icon" />
            <span>{t('about')}</span>
          </Link>

          <a
            href="https://wa.me/919414012345?text=Namaste!%20I%20need%20help%20with%20ShilpSetu."
            target="_blank"
            rel="noopener noreferrer"
            className="drawer-link-item"
            onClick={closeDrawer}
          >
            <MessageCircle size={18} className="drawer-icon" color="#25D366" />
            <span>{t('whatsappChat')}</span>
          </a>

          <Link to="/contact" className="drawer-link-item" onClick={closeDrawer}>
            <Phone size={18} className="drawer-icon" />
            <span>{t('support')}</span>
          </Link>

          {isAuthenticated && (
            <>
              <div className="drawer-divider" />
              <button
                type="button"
                className="drawer-link-item drawer-logout-btn"
                onClick={() => {
                  logout();
                  closeDrawer();
                }}
              >
                <span>{t('signOut')}</span>
              </button>
            </>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="drawer-footer">
          <p className="drawer-footer-title">ShilpSetu • शिल्पसेतु</p>
          <p className="drawer-footer-academic">B.Tech CSE Capstone • Truba / RGPV 2026–27</p>
        </div>
      </aside>

      <style>{`
        .mobile-header-wrapper {
          position: sticky;
          top: 0;
          z-index: var(--z-header);
          background-color: var(--color-bg-card);
          border-bottom: 1px solid var(--color-border);
          box-shadow: 0 1px 3px rgba(39, 30, 25, 0.04);
          transition: background-color var(--transition-normal);
        }
        .mobile-header-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8px 14px;
          background-color: var(--color-bg-card);
          transition: background-color var(--transition-normal);
        }
        .mobile-brand {
          display: flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
        }
        .mobile-logo-img {
          width: 32px;
          height: 32px;
        }
        .mobile-brand-info {
          display: flex;
          flex-direction: column;
        }
        .mobile-brand-title {
          font-family: var(--font-heading);
          font-size: 1.3rem;
          font-weight: 700;
          color: var(--color-primary);
          line-height: 1;
        }
        .mobile-brand-sub {
          font-size: 0.58rem;
          color: var(--color-gold-dark);
          text-transform: uppercase;
          font-weight: 600;
          letter-spacing: 0.04em;
        }
        .mobile-header-right-actions {
          display: flex;
          align-items: center;
          gap: 7px;
        }
        .mobile-header-auth-capsule {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background: var(--color-bg-secondary);
          border: 1.5px solid var(--color-border);
          padding: 5px 10px;
          border-radius: 999px;
          text-decoration: none;
          color: var(--color-text-main);
          font-size: 0.75rem;
          font-weight: 600;
          transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
        }
        .mobile-header-auth-capsule:active {
          transform: scale(0.93);
        }
        .mobile-header-auth-capsule.logged-in {
          background: var(--color-primary-50);
          border-color: rgba(140, 59, 36, 0.3);
          color: var(--color-primary);
        }
        [data-theme="dark"] .mobile-header-auth-capsule.logged-in {
          background: rgba(224, 122, 95, 0.15);
          border-color: rgba(224, 122, 95, 0.3);
          color: #F8B4A5;
        }
        .mobile-header-user-icon-wrap {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: var(--color-primary);
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .mobile-header-auth-label {
          font-family: var(--font-body);
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.02em;
        }
        /* Modern Luxury Capsule Menu Button */
        .mobile-modern-menu-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: var(--color-bg-secondary);
          border: 1.5px solid var(--color-border);
          padding: 6px 12px;
          border-radius: 999px;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: 0 1px 4px rgba(140, 59, 36, 0.08);
        }
        .mobile-modern-menu-btn:active {
          transform: scale(0.93);
          background: var(--color-bg-tertiary);
        }
        .menu-capsule-text {
          font-family: var(--font-body);
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--color-primary);
          letter-spacing: 0.03em;
        }
        .staggered-bars-icon {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 3px;
          width: 16px;
        }
        .staggered-bars-icon .bar {
          display: block;
          height: 2px;
          background-color: var(--color-primary);
          border-radius: 999px;
        }
        .staggered-bars-icon .bar-top {
          width: 16px;
        }
        .staggered-bars-icon .bar-mid {
          width: 10px;
        }
        .staggered-bars-icon .bar-bot {
          width: 14px;
        }
        .mobile-search-bar-strip {
          padding: 8px 14px 10px;
          background-color: var(--color-bg-card);
          border-bottom: 1px solid var(--color-border);
          position: relative;
          transition: background-color var(--transition-normal);
        }
        .mobile-search-open-form {
          position: relative;
          display: flex;
          align-items: center;
          width: 100%;
        }
        .search-icon-mobile-open {
          position: absolute;
          left: 14px;
          color: var(--color-text-muted);
          pointer-events: none;
        }
        .mobile-search-open-input {
          width: 100%;
          padding: 9px 36px 9px 38px;
          border-radius: var(--radius-full);
          border: 1.5px solid var(--color-border);
          background-color: var(--color-bg-main);
          font-size: 0.85rem;
          outline: none;
          color: var(--color-text-main);
          transition: all 0.2s ease;
        }
        .mobile-search-open-input:focus {
          background-color: var(--color-bg-card);
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px rgba(140, 59, 36, 0.12);
        }
        .mobile-search-clear-btn {
          position: absolute;
          right: 12px;
          background: none;
          border: none;
          color: var(--color-text-muted);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2px;
        }
        .drawer-pill-badge.gold {
          background: var(--color-gold-light);
          color: var(--color-gold-dark);
        }
        .drawer-pill-badge.green {
          background: var(--color-green-light);
          color: var(--color-green);
        }
        /* Mobile Search Suggestions Dropdown */
        .mobile-search-suggestions {
          position: absolute;
          top: calc(100% + 2px);
          left: 10px;
          right: 10px;
          background: var(--color-bg-card);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          box-shadow: var(--shadow-lg);
          padding: 12px 14px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          max-height: 65vh;
          overflow-y: auto;
          z-index: 1001;
          animation: fadeIn 0.2s ease-out;
        }
        .mobile-sug-section {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .mobile-sug-title {
          font-size: 0.68rem;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--color-text-muted);
          letter-spacing: 0.05em;
        }
        .mobile-sug-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .mobile-cat-chip {
          background: #F1F5F9;
          border: 1px solid #E2E8F0;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 0.75rem;
          color: var(--color-text-main);
          cursor: pointer;
        }
        .mobile-cat-chip:active {
          background: var(--color-primary);
          color: #FFFFFF;
        }
        .mobile-sug-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .mobile-sug-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 6px 4px;
          border-bottom: 1px solid var(--color-border-subtle);
          cursor: pointer;
        }
        .mobile-sug-img {
          width: 36px;
          height: 36px;
          border-radius: var(--radius-sm);
          object-fit: cover;
          flex-shrink: 0;
        }
        .mobile-sug-info {
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .mobile-sug-name {
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--color-text-main);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .mobile-sug-meta {
          font-size: 0.7rem;
          color: var(--color-primary);
          font-weight: 600;
        }
        .mobile-view-all-btn {
          background: none;
          border: none;
          color: var(--color-primary);
          font-weight: 600;
          font-size: 0.8rem;
          text-align: center;
          padding-top: 6px;
          cursor: pointer;
        }

        /* Slide-over Drawer & Backdrop */
        .mobile-drawer-overlay {
          position: fixed;
          inset: 0;
          background-color: rgba(30, 20, 15, 0.55);
          backdrop-filter: blur(2px);
          z-index: 999;
          animation: fadeInOverlay 0.2s ease-out;
        }
        @keyframes fadeInOverlay {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .mobile-nav-drawer {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: 84%;
          max-width: 320px;
          background-color: var(--color-bg-card);
          z-index: 1000;
          box-shadow: -4px 0 24px rgba(0, 0, 0, 0.35);
          display: flex;
          flex-direction: column;
          transform: translateX(100%);
          transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1), background-color var(--transition-normal);
          box-sizing: border-box;
        }
        .mobile-nav-drawer.open {
          transform: translateX(0);
        }

        .drawer-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px;
          border-bottom: 1px solid var(--color-border);
          background-color: var(--color-bg-main);
          transition: background-color var(--transition-normal);
        }
        .drawer-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
        }
        .drawer-logo-img {
          width: 32px;
          height: 32px;
        }
        .drawer-brand-title {
          font-family: var(--font-heading);
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--color-primary);
          display: block;
          line-height: 1.1;
        }
        .drawer-brand-sub {
          font-size: 0.65rem;
          color: var(--color-gold-dark);
          text-transform: uppercase;
          font-weight: 600;
          letter-spacing: 0.04em;
        }
        .drawer-close-btn {
          background: none;
          border: none;
          color: var(--color-text-muted);
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          cursor: pointer;
        }

        .drawer-user-section {
          padding: 14px 16px;
          background-color: var(--color-bg-secondary);
          border-bottom: 1px solid var(--color-border);
          transition: background-color var(--transition-normal);
        }

        /* Drawer Preferences Box (Language & Theme) */
        .drawer-preferences-box {
          padding: 12px 16px;
          background-color: var(--color-bg-tertiary);
          border-bottom: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .drawer-pref-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .pref-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--color-text-secondary);
        }
        .pref-pill-group {
          display: inline-flex;
          align-items: center;
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-full);
          padding: 2px;
          gap: 2px;
        }
        .pref-pill {
          background: none;
          border: none;
          padding: 3px 10px;
          border-radius: var(--radius-full);
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--color-text-muted);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          transition: all var(--transition-fast);
        }
        .pref-pill:hover {
          color: var(--color-text-main);
        }
        .pref-pill.active {
          background-color: var(--color-primary);
          color: #FFFFFF;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
        }
        .drawer-user-card {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .drawer-user-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background-color: var(--color-primary);
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1rem;
          overflow: hidden;
          flex-shrink: 0;
        }
        .drawer-avatar-photo {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .drawer-edit-dp-btn {
          margin-left: auto;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-border);
          color: var(--color-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .drawer-user-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .drawer-user-name {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--color-text-main);
        }
        .drawer-user-badge {
          font-size: 0.65rem;
          font-weight: 700;
          color: var(--color-primary);
          background-color: rgba(140, 59, 36, 0.12);
          padding: 1px 6px;
          border-radius: var(--radius-full);
          align-self: flex-start;
        }
        .drawer-guest-text {
          font-size: 0.8rem;
          color: var(--color-text-muted);
          margin-bottom: 10px;
          line-height: 1.35;
        }
        .drawer-guest-btn-row {
          display: flex;
          gap: 8px;
        }

        .drawer-links-container {
          flex: 1;
          overflow-y: auto;
          padding: 12px 0;
        }
        .drawer-section-heading {
          font-size: 0.6875rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: var(--color-text-light);
          padding: 8px 18px 4px;
        }
        .drawer-link-item {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 11px 18px;
          color: var(--color-text-main);
          text-decoration: none;
          font-size: 0.9rem;
          font-weight: 500;
          transition: background-color var(--transition-fast);
        }
        .drawer-link-item:hover,
        .drawer-link-item:active {
          background-color: var(--color-bg-secondary);
          color: var(--color-primary);
        }
        .drawer-icon {
          color: var(--color-primary);
          flex-shrink: 0;
        }
        .drawer-link-featured {
          background-color: rgba(196, 151, 70, 0.08);
          font-weight: 600;
        }
        .drawer-link-text-wrap {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex: 1;
        }
        .drawer-pill-badge {
          font-size: 0.625rem;
          font-weight: 700;
          background-color: var(--color-gold-dark);
          color: #FFFFFF;
          padding: 2px 7px;
          border-radius: var(--radius-full);
          text-transform: uppercase;
        }
        .drawer-badge-count {
          margin-left: auto;
          background-color: var(--color-primary);
          color: #FFFFFF;
          font-size: 0.65rem;
          font-weight: 700;
          min-width: 18px;
          height: 18px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .drawer-highlight-cta {
          color: var(--color-primary);
          font-weight: 600;
        }
        .drawer-muted-link {
          color: var(--color-text-muted);
          font-size: 0.85rem;
        }
        .drawer-logout-btn {
          width: 100%;
          background: none;
          border: none;
          cursor: pointer;
          color: #D32F2F;
          font-weight: 600;
        }
        .drawer-divider {
          height: 1px;
          background-color: var(--color-border-subtle);
          margin: 8px 18px;
        }

        .drawer-footer {
          padding: 14px 18px;
          background-color: var(--color-bg-main);
          border-top: 1px solid var(--color-border);
        }
        .drawer-footer-title {
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--color-primary);
          margin-bottom: 2px;
        }
        .drawer-footer-academic {
          font-size: 0.6875rem;
          color: var(--color-text-muted);
        }
      `}</style>
    </>
  );
};

export default MobileHeader;
