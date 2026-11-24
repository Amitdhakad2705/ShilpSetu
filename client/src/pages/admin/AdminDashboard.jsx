import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Users,
  Package,
  CheckSquare,
  ShieldCheck,
  MessageSquare,
  ArrowRight,
  Sparkles,
  AlertCircle,
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    users: { total: 18, customers: 14, artisans: 3 },
    products: { total: 12, pending: 2, approved: 10, rejected: 0 },
    artisanVerifications: { pending: 1, approved: 3 },
    enquiries: { total: 8, new: 3 },
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardAnalytics = async () => {
      setLoading(true);
      try {
        const res = await api.get('/admin/dashboard');
        if (res && res.success && res.stats) {
          setStats(res.stats);
        }
      } catch {
        // Fallback demo statistics
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardAnalytics();
  }, []);

  return (
    <div className="admin-dashboard-view">
      <div className="admin-welcome-strip">
        <div>
          <span className="admin-badge">Admin Governance Panel</span>
          <h1 className="admin-page-title">Platform Statistics & Moderation</h1>
          <p className="admin-page-sub">
            Monitor traditional artisan onboarding, product authenticity, and customer enquiry traffic.
          </p>
        </div>
      </div>

      {/* Analytics KPI Grid */}
      <div className="admin-kpi-grid">
        <Link to="/admin/moderation" className="kpi-box card primary">
          <div className="kpi-header">
            <span className="kpi-name">Pending Products</span>
            <CheckSquare size={20} color="var(--color-primary)" />
          </div>
          <span className="kpi-value">{stats.products.pending}</span>
          <span className="kpi-sub">Awaiting moderation review →</span>
        </Link>

        <Link to="/admin/verification" className="kpi-box card gold">
          <div className="kpi-header">
            <span className="kpi-name">Pending Artisans</span>
            <ShieldCheck size={20} color="var(--color-gold-dark)" />
          </div>
          <span className="kpi-value">{stats.artisanVerifications.pending}</span>
          <span className="kpi-sub">Verification requests pending →</span>
        </Link>

        <Link to="/admin/users" className="kpi-box card green">
          <div className="kpi-header">
            <span className="kpi-name">Total Registered Users</span>
            <Users size={20} color="var(--color-green)" />
          </div>
          <span className="kpi-value">{stats.users.total}</span>
          <span className="kpi-sub">{stats.users.artisans} Artisans • {stats.users.customers} Buyers</span>
        </Link>

        <Link to="/admin/enquiries" className="kpi-box card default">
          <div className="kpi-header">
            <span className="kpi-name">Total Enquiries</span>
            <MessageSquare size={20} color="var(--color-text-main)" />
          </div>
          <span className="kpi-value">{stats.enquiries.total}</span>
          <span className="kpi-sub">{stats.enquiries.new} New requests</span>
        </Link>
      </div>

      {/* Moderation Actions Shortcut Card */}
      <div className="admin-queue-action-box card" style={{ marginTop: '24px' }}>
        <div className="queue-action-header">
          <Sparkles size={20} color="var(--color-gold-dark)" />
          <h2 className="queue-title">Required Moderation Actions</h2>
        </div>
        <p className="queue-desc">
          Quality assurance safeguards traditional authenticity. Prioritize reviewing newly submitted handmade pottery, paintings, and artisan workshop credentials.
        </p>

        <div className="action-buttons-wrap">
          <Link to="/admin/moderation" className="btn btn-primary">
            <CheckSquare size={16} /> Open Product Moderation Queue ({stats.products.pending})
          </Link>
          <Link to="/admin/verification" className="btn btn-secondary">
            <ShieldCheck size={16} /> Review Artisan Applications ({stats.artisanVerifications.pending})
          </Link>
        </div>
      </div>

      <style>{`
        .admin-dashboard-view {
          display: flex;
          flex-direction: column;
        }
        .admin-welcome-strip {
          margin-bottom: var(--space-6);
        }
        .admin-badge {
          font-size: 0.72rem;
          text-transform: uppercase;
          color: var(--color-primary);
          font-weight: 700;
          letter-spacing: 0.08em;
          display: block;
          margin-bottom: 4px;
        }
        .admin-page-title {
          font-family: var(--font-heading);
          font-size: 2.1rem;
          color: var(--color-text-main);
          line-height: 1.15;
        }
        .admin-page-sub {
          font-size: 0.85rem;
          color: var(--color-text-muted);
        }
        .admin-kpi-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-4);
        }
        @media (min-width: 640px) {
          .admin-kpi-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (min-width: 1200px) {
          .admin-kpi-grid {
            grid-template-columns: repeat(4, 1fr);
          }
        }
        .kpi-box {
          background: #FFFFFF;
          padding: var(--space-5);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          text-decoration: none;
          display: flex;
          flex-direction: column;
          transition: transform var(--transition-fast), box-shadow var(--transition-fast);
        }
        .kpi-box:hover {
          transform: translateY(-3px);
          box-shadow: var(--shadow-md);
        }
        .kpi-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
        }
        .kpi-name {
          font-size: 0.75rem;
          text-transform: uppercase;
          font-weight: 700;
          color: var(--color-text-muted);
          letter-spacing: 0.05em;
        }
        .kpi-value {
          font-family: var(--font-heading);
          font-size: 2.25rem;
          font-weight: 700;
          color: var(--color-text-main);
          line-height: 1.1;
        }
        .kpi-sub {
          font-size: 0.75rem;
          color: var(--color-primary);
          font-weight: 600;
          margin-top: 6px;
        }
        .admin-queue-action-box {
          background: #FFFFFF;
          padding: var(--space-6);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
        }
        .queue-action-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 6px;
        }
        .queue-title {
          font-family: var(--font-heading);
          font-size: 1.4rem;
          color: var(--color-text-main);
        }
        .queue-desc {
          font-size: 0.85rem;
          color: var(--color-text-secondary);
          margin-bottom: var(--space-5);
          max-width: 700px;
          line-height: 1.6;
        }
        .action-buttons-wrap {
          display: flex;
          gap: var(--space-3);
          flex-wrap: wrap;
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
