import React, { useState, Suspense } from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from '../components/common/NotificationBell';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  MessageSquare,
  User,
  UserCog,
  LogOut,
  Store,
  Menu,
  X,
  ExternalLink,
  AlertCircle,
  ShieldAlert,
  Compass,
} from 'lucide-react';

const ArtisanLayout = () => {
  const { user, artisanProfile, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const isPendingVerification = artisanProfile?.verificationStatus === 'pending';

  return (
    <div className="artisan-portal-shell">
      {/* Top Navbar */}
      <header className="artisan-top-nav">
        <div className="artisan-nav-inner container">
          <div className="artisan-logo-side">
            <Link to="/" className="artisan-brand-link">
              <img src="/logo.svg" alt="ShilpSetu" className="artisan-logo-img" />
              <div className="artisan-brand-titles">
                <span className="portal-name">ShilpSetu Artisan Portal</span>
                <span className="portal-sub">Craftsmen Management Studio</span>
              </div>
            </Link>
          </div>

          <div className="artisan-top-actions">
            <NotificationBell compact />
            <Link
              to="/customer/dashboard"
              className="btn btn-outline btn-sm switch-customer-top-btn"
              title="Go to your customer account and wishlist"
            >
              <User size={15} />
              <span>Customer Account</span>
            </Link>

            <Link
              to={`/artisans/${artisanProfile?._id || user?.id || 'artisan_1'}`}
              className="btn btn-secondary btn-sm preview-store-btn"
              target="_blank"
            >
              <span>View Storefront</span>
              <ExternalLink size={14} />
            </Link>

            <button
              type="button"
              className="artisan-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              <span>{mobileMenuOpen ? 'Close' : 'Menu'}</span>
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* Verification Notice Banner if pending */}
      {isPendingVerification && (
        <div className="verification-alert-banner">
          <div className="container banner-alert-flex">
            <ShieldAlert size={18} />
            <span>
              Your workshop verification is currently under review by ShilpSetu administrators. You can add and draft crafts, which will be published upon approval.
            </span>
          </div>
        </div>
      )}

      <div className="container artisan-main-body">
        <div className="dashboard-layout">
          {/* Desktop & Collapsible Mobile Sidebar */}
          <aside className={`artisan-sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
            <div className="artisan-profile-summary">
              <div className="artisan-avatar-sm">
                {(user?.avatar || artisanProfile?.profileImage?.url) ? (
                  <img
                    src={user?.avatar || artisanProfile?.profileImage?.url}
                    alt={user?.name || 'Artisan'}
                    className="artisan-avatar-photo"
                  />
                ) : (
                  user?.name?.charAt(0).toUpperCase() || 'A'
                )}
              </div>
              <div>
                <h4 className="artisan-studio-title">
                  {artisanProfile?.displayName || user?.name}
                </h4>
                <span className="artisan-role-badge">
                  {artisanProfile?.verificationStatus === 'approved' ? '✓ Verified Studio' : '⏳ Pending Review'}
                </span>
              </div>
            </div>

            <nav className="artisan-nav-links">
              <NavLink
                to="/artisan/dashboard"
                end
                className={({ isActive }) => `artisan-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <LayoutDashboard size={18} />
                <span>Overview</span>
              </NavLink>

              <NavLink
                to="/artisan/products"
                className={({ isActive }) => `artisan-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Package size={18} />
                <span>My Products</span>
              </NavLink>

              <NavLink
                to="/artisan/add-product"
                className={({ isActive }) => `artisan-nav-item highlight ${isActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <PlusCircle size={18} />
                <span>Add Product</span>
              </NavLink>

              <NavLink
                to="/artisan/enquiries"
                className={({ isActive }) => `artisan-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <MessageSquare size={18} />
                <span>Received Enquiries</span>
              </NavLink>

              <NavLink
                to={`/artisans/${artisanProfile?._id || user?.id || 'artisan_1'}`}
                className="artisan-nav-item"
                target="_blank"
              >
                <Store size={18} />
                <span>Storefront</span>
              </NavLink>

              <NavLink
                to="/artisan/profile"
                className={({ isActive }) => `artisan-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <UserCog size={18} />
                <span>Manage Your Profile</span>
              </NavLink>

              <div className="artisan-nav-divider" />
              <div className="artisan-nav-subhead">CUSTOMER VIEW</div>

              <NavLink
                to="/customer/dashboard"
                className="artisan-nav-item"
                onClick={() => setMobileMenuOpen(false)}
              >
                <User size={18} />
                <span>My Customer Account</span>
              </NavLink>

              <NavLink
                to="/"
                className="artisan-nav-item"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Compass size={18} />
                <span>Explore Marketplace</span>
              </NavLink>

              <div className="artisan-nav-divider" />

              <button
                type="button"
                className="artisan-nav-item artisan-logout-item"
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                  navigate('/');
                }}
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </nav>
          </aside>

          {/* Main Content View */}
          <main className="artisan-content-main">
            <Suspense
              fallback={
                <div style={{ textAlign: 'center', padding: '60px 0' }}>
                  <div className="spinner" style={{ margin: '0 auto 12px' }} />
                </div>
              }
            >
              <Outlet />
            </Suspense>
          </main>
        </div>
      </div>

      {/* Mobile Bottom Fixed Navigation for Artisan */}
      <nav className="mobile-artisan-bottom-nav visible-mobile">
        <NavLink to="/artisan/dashboard" end className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={18} />
          <span>Overview</span>
        </NavLink>
        <NavLink to="/artisan/products" className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}>
          <Package size={18} />
          <span>Products</span>
        </NavLink>
        <NavLink to="/artisan/add-product" className={({ isActive }) => `bottom-tab add-tab ${isActive ? 'active' : ''}`}>
          <div className="plus-circle-icon">
            <PlusCircle size={22} color="#FFFFFF" />
          </div>
          <span>Add Craft</span>
        </NavLink>
        <NavLink to="/artisan/enquiries" className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}>
          <MessageSquare size={18} />
          <span>Enquiries</span>
        </NavLink>
        <NavLink to="/customer/dashboard" className="bottom-tab">
          <User size={18} />
          <span>Buyer View</span>
        </NavLink>
      </nav>

      <style>{`
        .artisan-portal-shell {
          background-color: var(--color-bg-main);
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          padding-bottom: calc(var(--height-bottom-nav) + var(--safe-bottom) + 10px);
        }
        @media (min-width: 1024px) {
          .artisan-portal-shell {
            padding-bottom: var(--space-12);
          }
        }
        .artisan-top-nav {
          background-color: var(--color-bg-card);
          border-bottom: 1px solid var(--color-border);
          height: 64px;
          display: flex;
          align-items: center;
          position: sticky;
          top: 0;
          z-index: var(--z-header);
          transition: background-color var(--transition-normal);
        }
        .artisan-nav-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          width: 100%;
        }
        .artisan-logo-side {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
          flex: 1;
        }
        .artisan-menu-toggle {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background-color: var(--color-bg-secondary);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-full);
          padding: 6px 12px;
          cursor: pointer;
          color: var(--color-text-main);
          font-size: 0.82rem;
          font-weight: 600;
          flex-shrink: 0;
          transition: background-color var(--transition-fast);
        }
        .artisan-menu-toggle:hover {
          border-color: var(--color-primary);
          color: var(--color-primary);
        }
        @media (min-width: 1024px) {
          .artisan-menu-toggle {
            display: none !important;
          }
        }
        .artisan-brand-link {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          min-width: 0;
          max-width: 100%;
        }
        .artisan-logo-img {
          width: 34px;
          height: 34px;
          flex-shrink: 0;
        }
        .artisan-brand-titles {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }
        .portal-name {
          font-family: var(--font-heading);
          font-size: clamp(0.88rem, 2.4vw, 1.25rem);
          font-weight: 700;
          color: var(--color-primary);
          line-height: 1.15;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .portal-sub {
          font-size: clamp(0.5rem, 1.3vw, 0.65rem);
          color: var(--color-gold-dark);
          text-transform: uppercase;
          font-weight: 600;
          letter-spacing: 0.03em;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .artisan-top-actions {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          flex-shrink: 0;
        }
        .switch-customer-top-btn,
        .preview-store-btn {
          display: none;
        }
        @media (min-width: 1024px) {
          .switch-customer-top-btn,
          .preview-store-btn {
            display: inline-flex;
          }
        }
        .verification-alert-banner {
          background-color: var(--status-pending-bg);
          border-bottom: 1px solid var(--status-pending-border);
          color: var(--status-pending-text);
          padding: 8px 0;
          font-size: 0.825rem;
        }
        .banner-alert-flex {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .artisan-main-body {
          margin-top: var(--space-6);
          flex: 1;
          min-width: 0;
        }
        .artisan-content-main {
          min-width: 0;
          max-width: 100%;
        }
        .artisan-sidebar {
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-4);
          display: none;
          transition: background-color var(--transition-normal);
        }
        @media (min-width: 1024px) {
          .artisan-sidebar {
            display: block;
          }
        }
        .artisan-sidebar.mobile-open {
          display: block;
          position: fixed;
          top: 64px;
          left: 0;
          right: 0;
          bottom: calc(var(--height-bottom-nav) + var(--safe-bottom));
          background-color: var(--color-bg-card);
          z-index: var(--z-drawer);
          border-radius: 0;
          overflow-y: auto;
        }
        @media (min-width: 769px) and (max-width: 1023px) {
          .artisan-sidebar.mobile-open {
            bottom: 0;
          }
        }
        .artisan-profile-summary {
          display: flex;
          align-items: center;
          gap: 12px;
          padding-bottom: var(--space-4);
          border-bottom: 1px solid var(--color-border);
          margin-bottom: var(--space-4);
        }
        .artisan-avatar-sm {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background-color: var(--color-primary);
          color: #FFFFFF;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.1rem;
          overflow: hidden;
          flex-shrink: 0;
        }
        .artisan-avatar-photo {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .artisan-studio-title {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--color-text-main);
          line-height: 1.2;
        }
        .artisan-role-badge {
          font-size: 0.7rem;
          color: var(--color-green);
          font-weight: 600;
        }
        .artisan-nav-links {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .artisan-nav-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          border-radius: var(--radius-md);
          font-size: 0.875rem;
          color: var(--color-text-secondary);
          text-decoration: none;
          font-weight: 500;
          transition: all var(--transition-fast);
        }
        .artisan-nav-item:hover {
          background-color: var(--color-bg-secondary);
          color: var(--color-text-main);
        }
        .artisan-nav-item.active {
          background-color: var(--color-primary-50);
          color: var(--color-primary);
          font-weight: 700;
        }
        .artisan-nav-item.highlight {
          color: var(--color-primary);
          font-weight: 600;
        }
        .artisan-nav-divider {
          height: 1px;
          background-color: var(--color-border);
          margin: 14px 10px 8px;
        }
        .artisan-nav-subhead {
          font-size: 0.65rem;
          font-weight: 700;
          color: var(--color-text-light);
          padding: 4px 12px;
          letter-spacing: 0.06em;
        }
        .switch-customer-top-btn {
          align-items: center;
          gap: 6px;
        }
        .artisan-logout-item {
          width: 100%;
          background: none;
          border: none;
          cursor: pointer;
          color: #D32F2F;
          font-weight: 600;
          text-align: left;
        }
        .artisan-logout-item:hover {
          background-color: rgba(211, 47, 47, 0.08);
          color: #B71C1C;
        }
        .mobile-artisan-bottom-nav {
          display: none !important;
        }
        @media (max-width: 1023px) {
          .mobile-artisan-bottom-nav {
            display: grid !important;
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            height: calc(var(--height-bottom-nav) + var(--safe-bottom));
            padding-bottom: var(--safe-bottom);
            background-color: var(--color-bg-card);
            border-top: 1px solid var(--color-border);
            grid-template-columns: repeat(5, 1fr) !important;
            align-items: center;
            z-index: var(--z-bottom-nav);
            box-shadow: var(--shadow-bottom-nav);
            transition: background-color var(--transition-normal);
          }
        }
        @media (min-width: 1024px) {
          .mobile-artisan-bottom-nav {
            display: none !important;
            visibility: hidden !important;
            pointer-events: none !important;
            height: 0 !important;
          }
        }
        .bottom-tab {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2px;
          font-size: 0.7rem;
          color: var(--color-text-muted);
          text-decoration: none;
          height: 100%;
        }
        .bottom-tab.active {
          color: var(--color-primary);
          font-weight: 700;
        }
        .add-tab .plus-circle-icon {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: var(--color-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: -8px;
          box-shadow: 0 2px 8px rgba(140, 59, 36, 0.4);
        }
      `}</style>
    </div>
  );
};

export default ArtisanLayout;
