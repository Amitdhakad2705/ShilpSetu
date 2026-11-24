import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Heart, User, LogOut, ChevronDown, PlusCircle, Shield, Store } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';

const Navbar = () => {
  const { user, isAuthenticated, logout, isArtisan, isAdmin } = useAuth();
  const { wishlistCount } = useWishlist();
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="desktop-navbar-wrapper hidden-mobile">
      <div className="top-announcement-bar">
        <div className="container announcement-inner">
          <span>🌿 Preserving Heritage Indian Craftsmanship • Direct Artisan Support</span>
          <span className="academic-badge">Academic Project • Truba / RGPV 2026–27</span>
        </div>
      </div>

      <nav className="desktop-main-navbar">
        <div className="container nav-content">
          {/* Logo & Brand Identity */}
          <Link to="/" className="brand-logo-container">
            <img src="/logo.svg" alt="ShilpSetu Logo" className="brand-logo-img" />
            <div className="brand-text-block">
              <span className="brand-name">ShilpSetu</span>
              <span className="brand-tagline">Crafted by Tradition</span>
            </div>
          </Link>

          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="desktop-search-form">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search blue pottery, madhubani, brass art..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="desktop-search-input"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="search-clear-btn"
              >
                ×
              </button>
            )}
          </form>

          {/* Desktop Navigation Links */}
          <div className="desktop-nav-links">
            <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
              Home
            </Link>
            <Link to="/explore" className={`nav-link ${isActive('/explore') ? 'active' : ''}`}>
              Explore Crafts
            </Link>
            <Link to="/artisans" className={`nav-link ${isActive('/artisans') ? 'active' : ''}`}>
              Artisans
            </Link>
            <Link to="/custom-order" className={`nav-link ${isActive('/custom-order') ? 'active' : ''}`}>
              Custom Order
            </Link>
            <Link to="/about" className={`nav-link ${isActive('/about') ? 'active' : ''}`}>
              About Us
            </Link>
          </div>

          {/* Action Icons & User Menu */}
          <div className="desktop-nav-actions">
            {/* Wishlist Link */}
            <Link to="/wishlist" className="action-icon-btn" title="View Wishlist">
              <Heart size={22} className={wishlistCount > 0 ? 'heart-filled' : ''} />
              {wishlistCount > 0 && <span className="nav-badge-count">{wishlistCount}</span>}
            </Link>

            {/* User Account / Auth Dropdown */}
            {isAuthenticated ? (
              <div className="user-dropdown-container">
                <button
                  type="button"
                  className="user-profile-trigger"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  onBlur={() => setTimeout(() => setDropdownOpen(false), 200)}
                >
                  <div className="user-avatar-circle">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="user-profile-name">{user.name.split(' ')[0]}</span>
                  <ChevronDown size={15} />
                </button>

                {dropdownOpen && (
                  <div className="user-dropdown-menu">
                    <div className="dropdown-user-header">
                      <p className="dropdown-user-name">{user.name}</p>
                      <p className="dropdown-user-role">
                        {isAdmin ? '🛡️ Administrator' : isArtisan ? '🎨 Registered Artisan' : '👤 Customer'}
                      </p>
                    </div>

                    <div className="dropdown-divider" />

                    {isArtisan && (
                      <>
                        <Link to="/artisan/dashboard" className="dropdown-item">
                          <Store size={16} /> Artisan Dashboard
                        </Link>
                        <Link to="/artisan/add-product" className="dropdown-item">
                          <PlusCircle size={16} /> Add New Craft
                        </Link>
                      </>
                    )}

                    {isAdmin && (
                      <Link to="/admin/dashboard" className="dropdown-item">
                        <Shield size={16} /> Admin Moderation Panel
                      </Link>
                    )}

                    <Link to="/customer/dashboard" className="dropdown-item">
                      <User size={16} /> My Account & Enquiries
                    </Link>

                    <div className="dropdown-divider" />

                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        navigate('/');
                      }}
                      className="dropdown-item dropdown-logout-btn"
                    >
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="auth-buttons-group">
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Register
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
          background-color: #FFFFFF;
          box-shadow: var(--shadow-sm);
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
          background-color: #FFFFFF;
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px rgba(140, 59, 36, 0.1);
          width: 360px;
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
          font-size: 0.8rem;
          font-weight: 700;
        }
        .user-dropdown-menu {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          width: 220px;
          background-color: #FFFFFF;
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
          background-color: #FDF2F0;
          color: #C0392B;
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
