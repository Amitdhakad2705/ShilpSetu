import React, { useState } from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  MessageSquare,
  User,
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
            <button
              type="button"
              className="artisan-menu-toggle visible-mobile"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
            <Link to="/" className="artisan-brand-link">
              <img src="/logo.svg" alt="ShilpSetu" className="artisan-logo-img" />
              <div className="artisan-brand-titles">
                <span className="portal-name">ShilpSetu Artisan Portal</span>
                <span className="portal-sub">Craftsmen Management Studio</span>
              </div>
            </Link>
          </div>

          <div className="artisan-top-actions">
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
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="btn btn-ghost btn-sm"
              title="Logout"
            >
              <LogOut size={16} />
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
                {user?.name?.charAt(0).toUpperCase() || 'A'}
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
            </nav>
          </aside>

          {/* Main Content View */}
          <main className="artisan-content-main">
            <Outlet />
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
          width: 100%;
        }
        .artisan-logo-side {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .artisan-menu-toggle {
          background: none;
          border: none;
          cursor: pointer;
          color: var(--color-text-main);
          display: flex;
        }
        .artisan-brand-link {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
        }
        .artisan-logo-img {
          width: 36px;
          height: 36px;
        }
        .artisan-brand-titles {
          display: flex;
          flex-direction: column;
        }
        .portal-name {
          font-family: var(--font-heading);
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--color-primary);
          line-height: 1.1;
        }
        .portal-sub {
          font-size: 0.65rem;
          color: var(--color-gold-dark);
          text-transform: uppercase;
          font-weight: 600;
        }
        .artisan-top-actions {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }
        .preview-store-btn {
          display: none;
        }
        @media (min-width: 640px) {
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
          bottom: var(--height-bottom-nav);
          background-color: var(--color-bg-card);
          z-index: var(--z-drawer);
          border-radius: 0;
          overflow-y: auto;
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
          display: inline-flex;
          align-items: center;
          gap: 6px;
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
