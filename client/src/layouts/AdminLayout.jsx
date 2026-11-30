import React, { useState } from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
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
            <button
              type="button"
              className="admin-menu-toggle visible-mobile"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
            <Link to="/" className="admin-brand-link">
              <img src="/logo.svg" alt="ShilpSetu" className="admin-logo-img" />
              <div className="admin-brand-titles">
                <span className="admin-portal-name">ShilpSetu Admin Console</span>
                <span className="admin-portal-sub">Superuser Quality & Governance Panel</span>
              </div>
            </Link>
          </div>

          <div className="admin-top-actions">
            <Link to="/explore" className="btn btn-secondary btn-sm" target="_blank">
              <Compass size={14} /> Public Website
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
            </nav>
          </aside>

          {/* Main Content Area */}
          <main className="admin-content-main">
            <Outlet />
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
          width: 100%;
        }
        .admin-logo-side {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .admin-menu-toggle {
          background: none;
          border: none;
          color: #FFFFFF;
          cursor: pointer;
        }
        .admin-brand-link {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
        }
        .admin-logo-img {
          width: 36px;
          height: 36px;
        }
        .admin-brand-titles {
          display: flex;
          flex-direction: column;
        }
        .admin-portal-name {
          font-family: var(--font-heading);
          font-size: 1.25rem;
          font-weight: 700;
          color: #FFFFFF;
          line-height: 1.1;
        }
        .admin-portal-sub {
          font-size: 0.65rem;
          color: var(--color-gold-light);
          text-transform: uppercase;
        }
        .admin-top-actions {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }
        .admin-main-body {
          margin-top: var(--space-6);
          flex: 1;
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
      `}</style>
    </div>
  );
};

export default AdminLayout;
