import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Compass, Heart, MessageSquare, User } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

const MobileBottomNav = () => {
  const { pathname } = useLocation();
  const { wishlistCount } = useWishlist();
  const { isAuthenticated, isAdmin } = useAuth();
  const { t } = useLanguage();

  // Storefront bottom nav opens Customer Account for buyers & artisans
  // (artisans can jump to Artisan Studio from Customer Account or the top Menu drawer).
  const accountPath = !isAuthenticated
    ? '/login'
    : isAdmin
    ? '/admin/dashboard'
    : '/customer/dashboard';

  const accountLabel = !isAuthenticated
    ? t('login')
    : t('account');

  const isHomeActive = pathname === '/';
  const isExploreActive =
    pathname === '/explore' ||
    pathname.startsWith('/products') ||
    pathname.startsWith('/artisans');
  const isEnquiriesActive = isAuthenticated && pathname === '/customer/enquiries';
  const isWishlistActive = pathname === '/wishlist';
  const isAccountActive = isAuthenticated
    ? pathname.startsWith('/customer/dashboard') ||
      pathname === '/profile' ||
      pathname.startsWith('/artisan') ||
      pathname.startsWith('/admin')
    : pathname === '/login' || pathname === '/register';

  return (
    <nav className="mobile-bottom-nav visible-mobile" aria-label="Customer Mobile Bottom Navigation">
      <NavLink
        to="/"
        className={`bottom-nav-item ${isHomeActive ? 'active' : ''}`}
      >
        <Home size={20} />
        <span>{t('home')}</span>
      </NavLink>

      <NavLink
        to="/explore"
        className={`bottom-nav-item ${isExploreActive ? 'active' : ''}`}
      >
        <Compass size={20} />
        <span>{t('explore')}</span>
      </NavLink>

      <NavLink
        to={isAuthenticated ? '/customer/enquiries' : '/login'}
        className={`bottom-nav-item ${isEnquiriesActive ? 'active' : ''}`}
      >
        <MessageSquare size={20} />
        <span>{t('orders')}</span>
      </NavLink>

      <NavLink
        to="/wishlist"
        className={`bottom-nav-item ${isWishlistActive ? 'active' : ''}`}
      >
        <div style={{ position: 'relative' }}>
          <Heart size={20} />
          {wishlistCount > 0 && (
            <span className="bottom-nav-badge">{wishlistCount}</span>
          )}
        </div>
        <span>{t('wishlist')}</span>
      </NavLink>

      <NavLink
        to={accountPath}
        className={`bottom-nav-item ${isAccountActive ? 'active' : ''}`}
      >
        <User size={20} />
        <span>{accountLabel}</span>
      </NavLink>

      <style>{`
        .mobile-bottom-nav {
          display: none !important;
        }
        @media (max-width: 768px) {
          .mobile-bottom-nav {
            display: grid !important;
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            width: 100%;
            height: calc(var(--height-bottom-nav) + var(--safe-bottom));
            padding-bottom: var(--safe-bottom);
            background-color: var(--color-bg-card);
            border-top: 1px solid var(--color-border);
            grid-template-columns: repeat(5, 1fr) !important;
            align-items: center;
            z-index: var(--z-bottom-nav);
            box-sizing: border-box;
            box-shadow: var(--shadow-bottom-nav);
          }
        }
        @media (min-width: 769px) {
          .mobile-bottom-nav {
            display: none !important;
            visibility: hidden !important;
            pointer-events: none !important;
            height: 0 !important;
            overflow: hidden !important;
          }
        }
        .bottom-nav-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 3px;
          text-decoration: none;
          color: #64748B;
          font-size: 0.7rem;
          font-weight: 500;
          transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
          padding: 6px 2px;
          position: relative;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
        }
        .bottom-nav-item span {
          font-size: 0.68rem;
          line-height: 1.1;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 100%;
        }
        .bottom-nav-item:active {
          transform: scale(0.9);
        }
        .bottom-nav-item.active {
          color: var(--color-primary) !important;
          font-weight: 700 !important;
        }
        .bottom-nav-item.active svg {
          stroke-width: 2.3;
          transform: translateY(-1px);
        }
        .bottom-nav-badge {
          position: absolute;
          top: -4px;
          right: -8px;
          background-color: var(--color-primary);
          color: #FFFFFF;
          font-size: 0.55rem;
          font-weight: 700;
          min-width: 15px;
          height: 15px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 1px 3px rgba(140, 59, 36, 0.3);
        }
      `}</style>
    </nav>
  );
};

export default MobileBottomNav;
