import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Heart, User, UserCog, LogOut, ChevronDown, PlusCircle, Shield, Store, Sparkles, Globe, Sun, Moon, ShieldCheck, Phone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import NotificationBell from '../common/NotificationBell';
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

const Navbar = () => {
  const { user, isAuthenticated, logout, isArtisan, isAdmin } = useAuth();
  const { wishlistCount } = useWishlist();
  const { theme, setTheme, isDark } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const isHindi = language === 'hi';
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const searchContainerRef = useRef(null);
  const moreMenuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setSuggestionsOpen(false);
      }
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  const handleLogout = async () => {
    setDropdownOpen(false);
    await logout();
    navigate('/');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSuggestionsOpen(false);
      navigate(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const cleanQ = searchQuery.trim().toLowerCase();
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

  const isActive = (path) => location.pathname === path;
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <header className="desktop-navbar-wrapper hidden-mobile">
      {/* <div className="top-announcement-bar">
        <div className="container announcement-inner">
          <span>🌿 Preserving Heritage Indian Craftsmanship • Direct Artisan Support</span>
          <span className="academic-badge">Academic Project • Truba / RGPV 2026–27</span>
        </div>
      </div> */}

      <nav className="desktop-main-navbar">
        <div className="container nav-content">
          {/* Logo & Brand Identity */}
          <Link to="/" className="brand-logo-container">
            <img src="/logo.svg" alt="ShilpSetu Logo" className="brand-logo-img" />
            <div className="brand-text-block">
              <span className="brand-name">ShilpSetu</span>
              <span className="brand-tagline">{t('brandTagline')}</span>
            </div>
          </Link>

          {/* Search Bar with Live Auto-Suggestions (Hidden on Login/Register page) */}
          {!isAuthPage && (
            <div className="desktop-search-container" ref={searchContainerRef}>
              <form onSubmit={handleSearchSubmit} className="desktop-search-form">
                <Search size={18} className="search-icon" />
                <input
                  type="text"
                  placeholder={t('searchPlaceholder')}
                  value={searchQuery}
                  onFocus={() => setSuggestionsOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSuggestionsOpen(true);
                  }}
                  className="desktop-search-input"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSuggestionsOpen(false);
                    }}
                    className="search-clear-btn"
                  >
                    ×
                  </button>
                )}
              </form>

              {/* Live Auto-Suggestions Dropdown */}
              {suggestionsOpen && cleanQ.length >= 2 && (
                <div className="search-suggestions-dropdown">
                  {matchingCategories.length > 0 && (
                    <div className="suggestion-section">
                      <span className="suggestion-section-title">
                        {isHindi ? 'लोकप्रिय श्रेणियां' : 'Popular Categories'}
                      </span>
                      <div className="suggestion-chips-row">
                        {matchingCategories.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            className="category-suggestion-chip"
                            onClick={() => {
                              setSuggestionsOpen(false);
                              setSearchQuery('');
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
                    <div className="suggestion-section">
                      <span className="suggestion-section-title">
                        {isHindi ? 'मिलते-जुलते शिल्प' : 'Matching Crafts'}
                      </span>
                      <div className="suggestion-products-list">
                        {matchingProducts.map((p) => {
                          const img = p.images?.[0]?.url || p.images?.[0] || '/logo.svg';
                          return (
                            <div
                              key={p._id || p.id}
                              className="suggestion-product-row"
                              onClick={() => {
                                setSuggestionsOpen(false);
                                setSearchQuery('');
                                navigate(`/products/${p._id || p.id}`);
                              }}
                            >
                              <img src={img} alt={p.title} className="suggestion-img" />
                              <div className="suggestion-prod-info">
                                <span className="suggestion-prod-title">{p.title}</span>
                                <span className="suggestion-prod-meta">{p.region} • ₹{p.price.toLocaleString('en-IN')}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {matchingCategories.length === 0 && matchingProducts.length === 0 ? (
                    <div className="no-suggestion-msg">
                      {isHindi ? `"${searchQuery}" से मेल खाता कोई शिल्प नहीं मिला` : `No crafts matching "${searchQuery}"`}
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="view-all-results-btn"
                      onClick={() => {
                        setSuggestionsOpen(false);
                        navigate(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
                      }}
                    >
                      {isHindi ? `"${searchQuery}" के सभी परिणाम देखें →` : `View all matching results for "${searchQuery}" →`}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Desktop Navigation Links */}
          <div className="desktop-nav-links">
            <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
              {t('home')}
            </Link>
            <Link to="/explore" className={`nav-link ${isActive('/explore') ? 'active' : ''}`}>
              {t('explore')}
            </Link>
            <Link to="/artisans" className={`nav-link ${isActive('/artisans') ? 'active' : ''}`}>
              {t('artisans')}
            </Link>
            <Link to="/custom-order" className={`nav-link ${isActive('/custom-order') ? 'active' : ''}`}>
              {t('customOrder')}
            </Link>
            <Link to="/about" className={`nav-link ${isActive('/about') ? 'active' : ''}`}>
              {t('about')}
            </Link>

            {/* Desktop "More ⌄" Dropdown */}
            <div className="desktop-more-menu-wrap" ref={moreMenuRef}>
              <button
                type="button"
                onClick={() => setMoreMenuOpen(!moreMenuOpen)}
                className={`nav-link nav-more-btn ${moreMenuOpen ? 'active' : ''}`}
                aria-expanded={moreMenuOpen}
              >
                <span>{t('more')}</span>
                <ChevronDown size={14} className={`more-chevron ${moreMenuOpen ? 'rotated' : ''}`} />
              </button>

              {moreMenuOpen && (
                <div className="desktop-more-dropdown">
                  {/* Become Artisan / Artisan Studio */}
                  {isArtisan ? (
                    <Link
                      to="/artisan/dashboard"
                      className="more-dropdown-item highlight-artisan"
                      onClick={() => setMoreMenuOpen(false)}
                    >
                      <div className="item-icon-box gold">
                        <Store size={16} />
                      </div>
                      <div className="item-text-col">
                        <span className="item-title">{t('artisanStudio')}</span>
                        <span className="item-desc">
                          {isHindi ? 'उत्पाद व ऑर्डर प्रबंधित करें' : 'Manage products & orders'}
                        </span>
                      </div>
                    </Link>
                  ) : (
                    <Link
                      to="/register?role=artisan"
                      className="more-dropdown-item highlight-artisan"
                      onClick={() => setMoreMenuOpen(false)}
                    >
                      <div className="item-icon-box gold">
                        <Store size={16} />
                      </div>
                      <div className="item-text-col">
                        <span className="item-title">{t('becomeArtisan')}</span>
                        <span className="item-desc">
                          {isHindi ? 'सीधे खरीदारों को बेचें • 0% कमीशन' : 'Sell directly to global buyers'}
                        </span>
                      </div>
                    </Link>
                  )}

                  <div className="more-dropdown-divider" />

                  {/* Language Selection Row */}
                  <div className="more-control-row">
                    <div className="control-label-side">
                      <Globe size={15} />
                      <span>{t('language')}</span>
                    </div>
                    <div className="toggle-pill-group">
                      <button
                        type="button"
                        className={`pill-btn ${language === 'en' ? 'active' : ''}`}
                        onClick={() => setLanguage('en')}
                      >
                        English
                      </button>
                      <button
                        type="button"
                        className={`pill-btn ${language === 'hi' ? 'active' : ''}`}
                        onClick={() => setLanguage('hi')}
                      >
                        हिन्दी
                      </button>
                    </div>
                  </div>

                  {/* Theme Selection Row */}
                  <div className="more-control-row">
                    <div className="control-label-side">
                      {isDark ? <Moon size={15} /> : <Sun size={15} />}
                      <span>{t('theme')}</span>
                    </div>
                    <div className="toggle-pill-group">
                      <button
                        type="button"
                        className={`pill-btn ${!isDark ? 'active' : ''}`}
                        onClick={() => setTheme('light')}
                      >
                        <Sun size={13} /> {t('light')}
                      </button>
                      <button
                        type="button"
                        className={`pill-btn ${isDark ? 'active' : ''}`}
                        onClick={() => setTheme('dark')}
                      >
                        <Moon size={13} /> {t('dark')}
                      </button>
                    </div>
                  </div>

                  <div className="more-dropdown-divider" />

                  {/* GI Tag Standards & Support */}
                  <Link
                    to="/about"
                    className="more-dropdown-item"
                    onClick={() => setMoreMenuOpen(false)}
                  >
                    <div className="item-icon-box">
                      <ShieldCheck size={16} />
                    </div>
                    <div className="item-text-col">
                      <span className="item-title">{t('giTagStandards')}</span>
                      <span className="item-desc">
                        {isHindi ? '100% प्रमाणित भारतीय विरासत' : '100% Certified Indian Heritage'}
                      </span>
                    </div>
                  </Link>

                  <Link
                    to="/contact"
                    className="more-dropdown-item"
                    onClick={() => setMoreMenuOpen(false)}
                  >
                    <div className="item-icon-box">
                      <Phone size={16} />
                    </div>
                    <div className="item-text-col">
                      <span className="item-title">{t('support')}</span>
                      <span className="item-desc">
                        {isHindi ? 'शिल्पकार सहायता व अक्सर पूछे जाने वाले प्रश्न' : 'Artisan Helpdesk & FAQs'}
                      </span>
                    </div>
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Action Icons & User Menu */}
          <div className="desktop-nav-actions">
            <NotificationBell />
            {/* Wishlist Link */}
            <Link to="/wishlist" className="action-icon-btn" title={isHindi ? 'पसंदीदा सूची' : 'View Wishlist'}>
              <Heart size={22} className={wishlistCount > 0 ? 'heart-filled' : ''} />
              {wishlistCount > 0 && <span className="nav-badge-count">{wishlistCount}</span>}
            </Link>

            {/* User Account / Auth Dropdown */}
            {isAuthenticated ? (
              <div className="user-dropdown-container" ref={dropdownRef}>
                <button
                  type="button"
                  className="user-profile-trigger"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  aria-expanded={dropdownOpen}
                  title={isHindi ? 'खाता मेनू खोलें' : 'Open Account Menu'}
                >
                  <div className="user-avatar-circle">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="user-avatar-photo" />
                    ) : (
                      <User size={15} />
                    )}
                  </div>
                  <div className="user-text-wrap">
                    <span className="user-account-badge">{isHindi ? 'खाता' : 'Account'}</span>
                    <span className="user-profile-name">{user.name.split(' ')[0]}</span>
                  </div>
                  <ChevronDown size={14} className="user-chevron" />
                </button>

                {dropdownOpen && (
                  <div className="user-dropdown-menu">
                    <div className="dropdown-user-header">
                      <p className="dropdown-user-name">{user.name}</p>
                      <p className="dropdown-user-role">
                        {isAdmin ? (isHindi ? '🛡️ एडमिनिस्ट्रेटर' : '🛡️ Administrator') : isArtisan ? (isHindi ? '🎨 पंजीकृत शिल्पकार' : '🎨 Registered Artisan') : (isHindi ? '👤 ग्राहक' : '👤 Customer')}
                      </p>
                    </div>

                    <div className="dropdown-divider" />

                    {isArtisan && (
                      <>
                        <Link
                          to="/artisan/dashboard"
                          className="dropdown-item"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <Store size={16} /> {isHindi ? 'शिल्पकार डैशबोर्ड' : 'Artisan Dashboard'}
                        </Link>
                        <Link
                          to="/artisan/add-product"
                          className="dropdown-item"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <PlusCircle size={16} /> {isHindi ? 'नया शिल्प जोड़ें' : 'Add New Craft'}
                        </Link>
                      </>
                    )}

                    {isAdmin && (
                      <Link
                        to="/admin/dashboard"
                        className="dropdown-item"
                        onClick={() => setDropdownOpen(false)}
                      >
                        <Shield size={16} /> {isHindi ? 'एडमिन मॉडरेशन पैनल' : 'Admin Moderation Panel'}
                      </Link>
                    )}

                    <Link
                      to="/customer/dashboard"
                      className="dropdown-item"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <User size={16} /> {isHindi ? 'मेरा खाता व पूछताछ' : 'My Account & Enquiries'}
                    </Link>

                    <Link
                      to="/profile"
                      className="dropdown-item"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <UserCog size={16} /> {t('manageProfile')}
                    </Link>

                    {!isArtisan && !isAdmin && (
                      <Link
                        to="/register?role=artisan"
                        className="dropdown-item dropdown-artisan-upgrade"
                        onClick={() => setDropdownOpen(false)}
                      >
                        <Store size={16} /> {isHindi ? 'कारीगर बनें (निःशुल्क)' : 'Become an Artisan (कारीगर बनें)'}
                      </Link>
                    )}

                    <div className="dropdown-divider" />

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="dropdown-item dropdown-logout-btn"
                    >
                      <LogOut size={16} /> {isHindi ? 'लॉग आउट' : 'Logout'}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="auth-buttons-group">
                <Link
                  to={location.pathname === '/login' || location.pathname === '/register' ? '/login' : `/login?redirect=${encodeURIComponent(location.pathname + location.search)}`}
                  className="btn btn-primary btn-sm nav-signin-btn"
                >
                  <User size={15} /> {t('signIn')}
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      <style>{`
        .desktop-navbar-wrapper {
          position: sticky;
          top: 0;
          z-index: var(--z-header);
          background-color: var(--color-bg-card);
          box-shadow: var(--shadow-sm);
          transition: background-color var(--transition-normal);
        }
        .top-announcement-bar {
          background-color: var(--color-primary-dark);
          color: #F8F3ED;
          font-size: 0.75rem;
          padding: 6px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        .announcement-inner {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .academic-badge {
          background-color: rgba(196, 151, 70, 0.25);
          color: var(--color-gold-light);
          padding: 2px 8px;
          border-radius: var(--radius-full);
          font-weight: 500;
        }
        .desktop-main-navbar {
          height: var(--height-header-desktop);
          display: flex;
          align-items: center;
          border-bottom: 1px solid var(--color-border);
        }
        .nav-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: var(--space-4);
          width: 100%;
        }
        .brand-logo-container {
          display: flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
        }
        .brand-logo-img {
          width: 44px;
          height: 44px;
        }
        .brand-text-block {
          display: flex;
          flex-direction: column;
        }
        .brand-name {
          font-family: var(--font-heading);
          font-size: 1.6rem;
          font-weight: 700;
          color: var(--color-primary);
          line-height: 1;
        }
        .brand-tagline {
          font-size: 0.6875rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--color-gold-dark);
          font-weight: 600;
        }
        .desktop-search-container {
          position: relative;
        }
        .desktop-search-form {
          position: relative;
          display: flex;
          align-items: center;
          width: 320px;
        }
        .search-icon {
          position: absolute;
          left: 12px;
          color: var(--color-text-muted);
          pointer-events: none;
        }
        .desktop-search-input {
          width: 100%;
          padding: 8px 32px 8px 36px;
          border-radius: var(--radius-full);
          border: 1px solid var(--color-border);
          background-color: var(--color-bg-main);
          font-size: var(--text-sm);
          outline: none;
          transition: all var(--transition-fast);
        }
        .desktop-search-input:focus {
          background-color: var(--color-bg-card);
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px rgba(140, 59, 36, 0.15);
        }
        .search-clear-btn {
          position: absolute;
          right: 12px;
          background: none;
          border: none;
          font-size: 16px;
          cursor: pointer;
          color: var(--color-text-muted);
        }
        /* Search Auto Suggestions Dropdown */
        .search-suggestions-dropdown {
          position: absolute;
          top: calc(100% + 8px);
          left: 0;
          width: 380px;
          background: var(--color-bg-card);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          box-shadow: var(--shadow-lg);
          padding: 12px;
          z-index: 1000;
          display: flex;
          flex-direction: column;
          gap: 12px;
          animation: fadeIn 0.15s ease-out;
        }
        .suggestion-section {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .suggestion-section-title {
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--color-text-muted);
          letter-spacing: 0.05em;
        }
        .suggestion-chips-row {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .category-suggestion-chip {
          background: #F1F5F9;
          border: 1px solid #E2E8F0;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 0.75rem;
          font-weight: 500;
          color: var(--color-text-main);
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .category-suggestion-chip:hover {
          background: var(--color-primary);
          color: #FFFFFF;
          border-color: var(--color-primary);
        }
        .suggestion-products-list {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .suggestion-product-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 6px 8px;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: background-color 0.15s ease;
        }
        .suggestion-product-row:hover {
          background-color: #F8FAFC;
        }
        .suggestion-img {
          width: 36px;
          height: 36px;
          border-radius: var(--radius-sm);
          object-fit: cover;
          flex-shrink: 0;
        }
        .suggestion-prod-info {
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .suggestion-prod-title {
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--color-text-main);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .suggestion-prod-meta {
          font-size: 0.7rem;
          color: var(--color-primary);
          font-weight: 600;
        }
        .no-suggestion-msg {
          font-size: 0.8rem;
          color: var(--color-text-muted);
          text-align: center;
          padding: 10px 0;
        }
        .view-all-results-btn {
          background: none;
          border: none;
          border-top: 1px solid var(--color-border-subtle);
          padding-top: 8px;
          font-size: 0.78rem;
          font-weight: 600;
          color: var(--color-primary);
          text-align: center;
          cursor: pointer;
        }
        .view-all-results-btn:hover {
          text-decoration: underline;
        }
        .desktop-nav-links {
          display: flex;
          align-items: center;
          gap: var(--space-5);
        }
        .nav-link {
          font-size: var(--text-sm);
          font-weight: 500;
          color: var(--color-text-secondary);
          transition: color var(--transition-fast);
          position: relative;
          padding: 6px 0;
        }
        .nav-link:hover, .nav-link.active {
          color: var(--color-primary);
          font-weight: 600;
        }
        .nav-link.active::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          right: 0;
          height: 2px;
          background-color: var(--color-primary);
          border-radius: 2px;
        }
        .desktop-nav-actions {
          display: flex;
          align-items: center;
          gap: var(--space-4);
        }
        .action-icon-btn {
          position: relative;
          color: var(--color-text-secondary);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: color var(--transition-fast);
        }
        .action-icon-btn:hover {
          color: var(--color-primary);
        }
        .heart-filled {
          fill: var(--color-primary);
          color: var(--color-primary);
        }
        .nav-badge-count {
          position: absolute;
          top: -6px;
          right: -8px;
          background-color: var(--color-primary);
          color: #FFFFFF;
          font-size: 0.65rem;
          font-weight: 700;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .user-dropdown-container {
          position: relative;
        }
        .user-profile-trigger {
          display: flex;
          align-items: center;
          gap: 8px;
          background: var(--color-bg-secondary);
          border: 1px solid var(--color-border);
          padding: 4px 12px 4px 6px;
          border-radius: var(--radius-full);
          cursor: pointer;
          color: var(--color-text-main);
          font-weight: 600;
          font-size: var(--text-sm);
          transition: all var(--transition-fast);
        }
        .user-profile-trigger:hover {
          border-color: var(--color-primary);
          background: var(--color-bg-card);
        }
        .user-avatar-circle {
          width: 28px;
          height: 28px;
          background-color: var(--color-primary);
          color: #FFFFFF;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          overflow: hidden;
        }
        .user-avatar-photo {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .user-text-wrap {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          line-height: 1.15;
          text-align: left;
        }
        .user-account-badge {
          font-size: 0.65rem;
          color: var(--color-primary);
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .user-profile-name {
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--color-text-main);
          max-width: 90px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .user-chevron {
          color: var(--color-text-muted);
        }
        .user-dropdown-menu {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          width: 230px;
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-lg);
          padding: 8px 0;
          z-index: 1000;
          animation: fadeIn 0.15s ease;
        }
        .dropdown-user-header {
          padding: 8px 16px;
        }
        .dropdown-user-name {
          font-weight: 600;
          color: var(--color-text-main);
          font-size: 0.9rem;
        }
        .dropdown-user-role {
          font-size: 0.75rem;
          color: var(--color-text-muted);
          margin-top: 2px;
        }
        .dropdown-divider {
          height: 1px;
          background-color: var(--color-border);
          margin: 6px 0;
        }
        .dropdown-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 16px;
          font-size: 0.85rem;
          color: var(--color-text-secondary);
          text-decoration: none;
          transition: background-color var(--transition-fast);
          width: 100%;
          background: none;
          border: none;
          text-align: left;
          cursor: pointer;
        }
        .dropdown-item:hover {
          background-color: var(--color-bg-secondary);
          color: var(--color-primary);
        }
        .dropdown-logout-btn {
          color: #C0392B;
        }
        .dropdown-logout-btn:hover {
          background-color: var(--color-primary-50);
          color: #C0392B;
        }

        /* Desktop More Menu Dropdown Styles */
        .desktop-more-menu-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }
        .nav-more-btn {
          background: none;
          border: none;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-family: inherit;
        }
        .more-chevron {
          transition: transform 0.2s ease;
        }
        .more-chevron.rotated {
          transform: rotate(180deg);
        }
        .desktop-more-dropdown {
          position: absolute;
          top: calc(100% + 14px);
          right: -20px;
          width: 300px;
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-lg);
          padding: 8px;
          z-index: 1000;
          animation: fadeIn 0.15s ease-out;
        }
        .more-dropdown-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 10px;
          border-radius: var(--radius-md);
          text-decoration: none;
          color: var(--color-text-main);
          transition: all var(--transition-fast);
        }
        .more-dropdown-item:hover {
          background-color: var(--color-bg-secondary);
        }
        .more-dropdown-item.highlight-artisan {
          background: linear-gradient(135deg, var(--color-primary-50) 0%, var(--color-gold-light) 100%);
          border: 1px solid var(--color-gold-border);
          margin-bottom: 6px;
        }
        .more-dropdown-item.highlight-artisan:hover {
          transform: translateY(-1px);
          opacity: 0.95;
        }
        .item-icon-box {
          width: 32px;
          height: 32px;
          border-radius: var(--radius-md);
          background-color: var(--color-bg-secondary);
          color: var(--color-text-secondary);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .item-icon-box.gold {
          background-color: var(--color-primary);
          color: #FFFFFF;
        }
        .item-text-col {
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .item-title {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--color-text-main);
          line-height: 1.25;
        }
        .item-desc {
          font-size: 0.72rem;
          color: var(--color-text-muted);
          line-height: 1.2;
          margin-top: 2px;
        }
        .more-dropdown-divider {
          height: 1px;
          background-color: var(--color-border);
          margin: 6px 8px;
        }
        .more-control-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8px 10px;
        }
        .control-label-side {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--color-text-secondary);
        }
        .toggle-pill-group {
          display: inline-flex;
          align-items: center;
          background-color: var(--color-bg-secondary);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-full);
          padding: 2px;
          gap: 2px;
        }
        .pill-btn {
          background: none;
          border: none;
          padding: 4px 10px;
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
        .pill-btn:hover {
          color: var(--color-text-main);
        }
        .pill-btn.active {
          background-color: var(--color-primary);
          color: #FFFFFF;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
        }
        .auth-buttons-group {
          display: flex;
          align-items: center;
          gap: var(--space-2);
        }
      `}</style>
    </header>
  );
};

export default Navbar;
