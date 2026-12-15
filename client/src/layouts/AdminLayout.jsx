import React, { useState, Suspense } from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from '../components/common/NotificationBell';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  CheckSquare,
  MessageSquare,
  LogOut,
  Shield,
  Menu,
  X,
  Compass,
  Tag,
  Mail,
} from 'lucide-react';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="admin-portal-shell">
      {/* Top Navbar */}
      <header className="admin-top-nav">
        <div className="admin-nav-inner container">
          <div className="admin-logo-side">
            <Link to="/" className="admin-brand-link">
              <img src="/logo.svg" alt="ShilpSetu" className="admin-logo-img" />
              <div className="admin-brand-titles">
                <span className="admin-portal-name">ShilpSetu Admin Console</span>
                <span className="admin-portal-sub">Quality &amp; Governance Panel</span>
              </div>
            </Link>
          </div>

          <div className="admin-top-actions">
            <NotificationBell compact />
            <Link to="/explore" className="btn btn-secondary btn-sm admin-public-btn" target="_blank">
              <Compass size={14} /> Public Website
            </Link>
            <button
              type="button"
              className="admin-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              <span>{mobileMenuOpen ? 'Close' : 'Menu'}</span>
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      <div className="container admin-main-body">
        <div className="dashboard-layout">
          {/* Admin Sidebar */}
          <aside className={`admin-sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
            <div className="admin-profile-summary">
              <div className="admin-avatar-sm">
                <Shield size={20} color="#FFFFFF" />
              </div>
              <div>
                <h4 className="admin-user-title">{user?.name || 'Administrator'}</h4>
                <span className="admin-role-badge">Governance Authority</span>
              </div>
            </div>

            <nav className="admin-nav-links">
              <NavLink
                to="/admin/dashboard"
                end
                className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <LayoutDashboard size={18} />
                <span>Overview Analytics</span>
              </NavLink>

              <NavLink
                to="/admin/moderation"
                className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <CheckSquare size={18} />
                <span>Product Moderation</span>
              </NavLink>

              <NavLink
                to="/admin/verification"
                className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <ShieldCheck size={18} />
                <span>Artisan Verification</span>
              </NavLink>

              <NavLink
                to="/admin/users"
                className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Users size={18} />
                <span>Manage Users</span>
              </NavLink>

              <NavLink
                to="/admin/enquiries"
                className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <MessageSquare size={18} />
                <span>Platform Enquiries</span>
              </NavLink>

              <NavLink
                to="/admin/categories"
                className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Tag size={18} />
                <span>Heritage Categories</span>
              </NavLink>

              <NavLink
                to="/admin/messages"
                className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Mail size={18} />
                <span>Support Inbox</span>
              </NavLink>

              <div className="admin-nav-divider" />

              <Link
                to="/explore"
                className="admin-nav-item"
                target="_blank"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Compass size={18} />
                <span>Public Website</span>
              </Link>

              <button
                type="button"
                className="admin-nav-item admin-logout-item"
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

          {/* Main Content Area */}
          <main className="admin-content-main">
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

      <style>{`
        .admin-portal-shell {
          background-color: var(--color-bg-main);
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          padding-bottom: var(--space-12);
        }
        .admin-top-nav {
          background-color: #271E19;
          color: #FFFFFF;
          height: 64px;
          display: flex;
          align-items: center;
          position: sticky;
          top: 0;
          z-index: var(--z-header);
          border-bottom: 3px solid var(--color-primary);
        }
        .admin-nav-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          width: 100%;
        }
        .admin-logo-side {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
          flex: 1;
        }
        .admin-menu-toggle {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(255, 255, 255, 0.12);
          border: 1px solid rgba(255, 255, 255, 0.25);
          border-radius: var(--radius-full);
          padding: 6px 12px;
          color: #FFFFFF;
          font-size: 0.82rem;
          font-weight: 600;
          cursor: pointer;
          flex-shrink: 0;
        }
        @media (min-width: 1024px) {
          .admin-menu-toggle {
            display: none !important;
          }
        }
        .admin-brand-link {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          min-width: 0;
          max-width: 100%;
        }
        .admin-logo-img {
          width: 34px;
          height: 34px;
          flex-shrink: 0;
        }
        .admin-brand-titles {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }
        .admin-portal-name {
          font-family: var(--font-heading);
          font-size: clamp(0.88rem, 2.4vw, 1.25rem);
          font-weight: 700;
          color: #FFFFFF;
          line-height: 1.15;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .admin-portal-sub {
          font-size: clamp(0.5rem, 1.3vw, 0.65rem);
          color: var(--color-gold-light);
          text-transform: uppercase;
          letter-spacing: 0.03em;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .admin-top-actions {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          flex-shrink: 0;
        }
        .admin-public-btn {
          display: none;
        }
        @media (min-width: 1024px) {
          .admin-public-btn {
            display: inline-flex;
          }
        }
        .admin-main-body {
          margin-top: var(--space-6);
          flex: 1;
          min-width: 0;
        }
        .admin-content-main {
          min-width: 0;
          max-width: 100%;
        }
        .admin-sidebar {
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-4);
          display: none;
          transition: background-color var(--transition-normal);
        }
        @media (min-width: 1024px) {
          .admin-sidebar {
            display: block;
          }
        }
        .admin-sidebar.mobile-open {
          display: block;
          position: fixed;
          top: 64px;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: var(--color-bg-card);
          z-index: var(--z-drawer);
          border-radius: 0;
          overflow-y: auto;
        }
        .admin-profile-summary {
          display: flex;
          align-items: center;
          gap: 12px;
          padding-bottom: var(--space-4);
          border-bottom: 1px solid var(--color-border);
          margin-bottom: var(--space-4);
        }
        .admin-avatar-sm {
          width: 40px;
          height: 40px;
          border-radius: var(--radius-md);
          background-color: var(--color-primary);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .admin-user-title {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--color-text-main);
          line-height: 1.2;
        }
        .admin-role-badge {
          font-size: 0.7rem;
          color: var(--color-primary);
          font-weight: 600;
        }
        .admin-nav-links {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .admin-nav-item {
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
        .admin-nav-item:hover {
          background-color: var(--color-bg-secondary);
          color: var(--color-text-main);
        }
        .admin-nav-item.active {
          background-color: var(--color-primary-50);
          color: var(--color-primary);
          font-weight: 700;
        }
        .admin-nav-divider {
          height: 1px;
          background-color: var(--color-border);
          margin: 12px 10px 8px;
        }
        .admin-logout-item {
          width: 100%;
          background: none;
          border: none;
          cursor: pointer;
          color: #D32F2F;
          font-weight: 600;
          text-align: left;
        }
        .admin-logout-item:hover {
          background-color: rgba(211, 47, 47, 0.08);
          color: #B71C1C;
        }
      `}</style>
    </div>
  );
};

export default AdminLayout;
