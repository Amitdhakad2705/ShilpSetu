import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Heart, User, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';

const MobileHeader = () => {
  const { user, isAuthenticated } = useAuth();
  const { wishlistCount } = useWishlist();
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/explore?q=${encodeURIComponent(query.trim())}`);
      setShowSearch(false);
    }
  };

  return (
    <div className="mobile-header-wrapper visible-mobile">
      <div className="mobile-header-bar">
        {/* Logo and Brand */}
        <Link to="/" className="mobile-brand">
          <img src="/logo.svg" alt="ShilpSetu Logo" className="mobile-logo-img" />
          <div className="mobile-brand-info">
            <span className="mobile-brand-title">ShilpSetu</span>
            <span className="mobile-brand-sub">Handmade in India</span>
          </div>
        </Link>

        {/* Quick Action Icons */}
        <div className="mobile-header-actions">
          <button
            type="button"
            className="mobile-action-btn"
            onClick={() => setShowSearch(!showSearch)}
            aria-label="Toggle Search"
          >
            <Search size={20} />
          </button>

          <Link to="/wishlist" className="mobile-action-btn" aria-label="Wishlist">
            <Heart size={20} />
            {wishlistCount > 0 && <span className="mobile-badge-dot">{wishlistCount}</span>}
          </Link>

          <Link
            to={isAuthenticated ? '/customer/dashboard' : '/login'}
            className="mobile-avatar-btn"
            aria-label="Account"
          >
            {isAuthenticated ? (
              <span className="mobile-avatar-initial">{user.name.charAt(0).toUpperCase()}</span>
            ) : (
              <User size={18} />
            )}
          </Link>
        </div>
      </div>

      {/* Expandable Mobile Search Bar */}
      {showSearch && (
        <form onSubmit={handleSearchSubmit} className="mobile-search-expandable">
          <Search size={18} className="search-icon-mobile" />
          <input
            type="text"
            placeholder="Search crafts, pottery, paintings..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="mobile-search-input"
          />
          <button
            type="button"
            onClick={() => setShowSearch(false)}
            className="mobile-search-close"
          >
            <X size={18} />
          </button>
        </form>
      )}

      <style>{`
        .mobile-header-wrapper {
          position: sticky;
          top: 0;
          z-index: var(--z-header);
          background-color: #FFFFFF;
          border-bottom: 1px solid var(--color-border);
          box-shadow: 0 1px 3px rgba(39, 30, 25, 0.04);
        }
        .mobile-header-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: var(--height-header-mobile);
          padding: 0 var(--space-4);
        }
        .mobile-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
        }
        .mobile-logo-img {
          width: 36px;
          height: 36px;
        }
        .mobile-brand-info {
          display: flex;
          flex-direction: column;
        }
        .mobile-brand-title {
          font-family: var(--font-heading);
          font-size: 1.4rem;
          font-weight: 700;
          color: var(--color-primary);
          line-height: 1;
        }
        .mobile-brand-sub {
          font-size: 0.625rem;
          color: var(--color-gold-dark);
          text-transform: uppercase;
          font-weight: 600;
          letter-spacing: 0.05em;
        }
        .mobile-header-actions {
          display: flex;
          align-items: center;
          gap: var(--space-2);
        }
        .mobile-action-btn {
          position: relative;
          background: none;
          border: none;
          color: var(--color-text-main);
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        .mobile-badge-dot {
          position: absolute;
          top: 4px;
          right: 4px;
          background-color: var(--color-primary);
          color: #FFFFFF;
          font-size: 0.6rem;
          font-weight: 700;
          min-width: 16px;
          height: 16px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .mobile-avatar-btn {
          width: 34px;
          height: 34px;
          background-color: var(--color-bg-secondary);
          border: 1px solid var(--color-border);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--color-text-main);
          text-decoration: none;
          margin-left: 2px;
        }
        .mobile-avatar-initial {
          color: var(--color-primary);
          font-weight: 700;
          font-size: 0.85rem;
        }
        .mobile-search-expandable {
          display: flex;
          align-items: center;
          padding: 8px 16px;
          background-color: var(--color-bg-main);
          border-top: 1px solid var(--color-border-subtle);
          position: relative;
        }
        .search-icon-mobile {
          position: absolute;
          left: 28px;
          color: var(--color-text-muted);
          pointer-events: none;
        }
        .mobile-search-input {
          width: 100%;
          padding: 8px 36px 8px 36px;
          border-radius: var(--radius-full);
          border: 1px solid var(--color-border);
          background-color: #FFFFFF;
          font-size: 0.875rem;
          outline: none;
        }
        .mobile-search-close {
          position: absolute;
          right: 28px;
          background: none;
          border: none;
          color: var(--color-text-muted);
          cursor: pointer;
          display: flex;
        }
      `}</style>
    </div>
  );
};

export default MobileHeader;
