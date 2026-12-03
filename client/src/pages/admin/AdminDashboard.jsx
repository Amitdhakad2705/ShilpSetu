import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { INITIAL_PRODUCTS } from '../../data/mockData';
import {
  Users,
  Package,
  CheckSquare,
  ShieldCheck,
  MessageSquare,
  ArrowRight,
  Sparkles,
  BarChart3,
  TrendingUp,
  Clock,
  Store,
  User,
  RefreshCw,
  Search,
  Calendar,
} from 'lucide-react';

const FALLBACK_CATEGORY_DIST = [
  { category: 'Blue Pottery', count: 3 },
  { category: 'Madhubani Painting', count: 2 },
  { category: 'Handwoven Textiles', count: 2 },
  { category: 'Wooden Handicrafts', count: 2 },
  { category: 'Brass Art', count: 2 },
  { category: 'Terracotta Pottery', count: 1 },
];

const FALLBACK_ENQUIRY_BREAKDOWN = {
  new: 3,
  in_discussion: 2,
  quote_provided: 1,
  accepted: 1,
  completed: 1,
};

const FALLBACK_RECENT_ENQUIRIES = [
  {
    _id: 'rec_enq_1',
    type: 'product_enquiry',
    productId: { title: 'Jaipur Hand-Painted Cobalt Blue Pottery Plate' },
    customerId: { name: 'Ananya Verma' },
    artisanId: { name: 'Ramprasad Kumawat' },
    budget: 12000,
    status: 'in_discussion',
    createdAt: new Date().toISOString(),
  },
  {
    _id: 'rec_enq_2',
    type: 'custom_order',
    productId: null,
    customerId: { name: 'Vikram Joshi' },
    artisanId: { name: 'Devendra Sharma' },
    budget: 25000,
    status: 'new',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    _id: 'rec_enq_3',
    type: 'product_enquiry',
    productId: { title: 'Mithila Natural Pigment Tree of Life Canvas' },
    customerId: { name: 'Meera Nair' },
    artisanId: { name: 'Sunita Devi' },
    budget: 4800,
    status: 'accepted',
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
];

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    users: { total: 18, customers: 14, artisans: 3 },
    products: { total: 12, pending: 2, approved: 10, rejected: 0 },
    artisanVerifications: { pending: 1, approved: 3 },
    enquiries: { total: 8, new: 3 },
  });
  const [categoryDistribution, setCategoryDistribution] = useState(FALLBACK_CATEGORY_DIST);
  const [enquiryBreakdown, setEnquiryBreakdown] = useState(FALLBACK_ENQUIRY_BREAKDOWN);
  const [recentProducts, setRecentProducts] = useState(INITIAL_PRODUCTS.slice(0, 4));
  const [recentEnquiries, setRecentEnquiries] = useState(FALLBACK_RECENT_ENQUIRIES);
  const [dateRange, setDateRange] = useState('all');
  const [activitySearch, setActivitySearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchDashboardAnalytics = async (rangeVal = dateRange) => {
    setLoading(true);
    try {
      const res = await api.get('/admin/dashboard', { range: rangeVal });
      if (res && res.success) {
        if (res.stats) setStats(res.stats);
        if (res.analytics?.categoryDistribution?.length > 0) {
          setCategoryDistribution(res.analytics.categoryDistribution);
        } else if (rangeVal !== 'all') {
          setCategoryDistribution([]);
        }
        if (res.analytics?.enquiryBreakdown) {
          setEnquiryBreakdown(res.analytics.enquiryBreakdown);
        }
        if (res.recentActivity?.recentProducts) {
          setRecentProducts(res.recentActivity.recentProducts);
        }
        if (res.recentActivity?.recentEnquiries) {
          setRecentEnquiries(res.recentActivity.recentEnquiries);
        }
      }
    } catch {
      // Retain clean fallback analytics in demo/offline mode
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardAnalytics(dateRange);
  }, [dateRange]);

  const filteredRecentProducts = recentProducts.filter((prod) => {
    if (!activitySearch.trim()) return true;
    const q = activitySearch.toLowerCase().trim();
    return (
      prod.title?.toLowerCase().includes(q) ||
      prod.artisanId?.name?.toLowerCase().includes(q) ||
      prod.category?.toLowerCase().includes(q)
    );
  });

  const filteredRecentEnquiries = recentEnquiries.filter((enq) => {
    if (!activitySearch.trim()) return true;
    const q = activitySearch.toLowerCase().trim();
    return (
      enq.productId?.title?.toLowerCase().includes(q) ||
      enq.customerId?.name?.toLowerCase().includes(q) ||
      enq.artisanId?.name?.toLowerCase().includes(q)
    );
  });

  const totalProductsCount =
    stats.products.total ||
    stats.products.approved + stats.products.pending + stats.products.rejected ||
    1;
  const approvedPct = Math.round((stats.products.approved / totalProductsCount) * 100);
  const pendingPct = Math.round((stats.products.pending / totalProductsCount) * 100);
  const rejectedPct = Math.max(0, 100 - approvedPct - pendingPct);

  const maxCategoryCount = Math.max(...categoryDistribution.map((c) => c.count), 1);

  const funnelStages = [
    { key: 'new', label: 'New Requests', count: enquiryBreakdown.new || 0, color: '#D97706' },
    {
      key: 'discussion',
      label: 'In Discussion / Quoted',
      count: (enquiryBreakdown.in_discussion || 0) + (enquiryBreakdown.quote_provided || 0),
      color: '#2563EB',
    },
    { key: 'accepted', label: 'Accepted', count: enquiryBreakdown.accepted || 0, color: '#8C3B24' },
    { key: 'completed', label: 'Completed', count: enquiryBreakdown.completed || 0, color: '#16A34A' },
  ];
  const maxFunnelCount = Math.max(...funnelStages.map((s) => s.count), 1);

  return (
    <div className="admin-dashboard-view">
      {/* Header */}
      <div className="admin-welcome-strip">
        <div>
          <span className="admin-badge">Admin Governance Panel</span>
          <h1 className="admin-page-title">Platform Statistics &amp; Moderation</h1>
          <p className="admin-page-sub">
            Monitor traditional artisan onboarding, craft authenticity, category trends, and customer enquiry traffic.
          </p>
        </div>
        <div className="admin-top-controls">
          <div className="date-range-pills" role="group" aria-label="Date range filter">
            <Calendar size={14} color="var(--color-primary)" />
            {[
              { id: 'today', label: 'Today' },
              { id: '7d', label: 'Last 7 Days' },
              { id: 'all', label: 'All Time' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDateRange(opt.id)}
                className={`range-pill-btn ${dateRange === opt.id ? 'active' : ''}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => fetchDashboardAnalytics(dateRange)}
            disabled={loading}
            className="btn btn-secondary btn-sm admin-refresh-btn"
          >
            <RefreshCw size={14} className={loading ? 'spin-icon' : ''} />
            <span>{loading ? 'Refreshing...' : 'Refresh Data'}</span>
          </button>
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
      <div className="admin-queue-action-box card">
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

      {/* STEP 2: Visual Analytics & Charts */}
      <div className="admin-analytics-grid">
        {/* Category Distribution Chart */}
        <section className="admin-panel-card card">
          <div className="panel-card-head">
            <div>
              <div className="panel-title-row">
                <BarChart3 size={18} color="var(--color-primary)" />
                <h2 className="panel-title">Crafts by Heritage Category</h2>
              </div>
              <p className="panel-sub">Distribution of listed creations across Indian craft hubs</p>
            </div>
            <span className="panel-pill">{stats.products.total} Total</span>
          </div>

          <div className="horizontal-bars-list">
            {categoryDistribution.map((item) => {
              const widthPct = Math.max(8, Math.round((item.count / maxCategoryCount) * 100));
              return (
                <div key={item.category} className="hbar-row">
                  <div className="hbar-label-line">
                    <span className="hbar-name">{item.category}</span>
                    <span className="hbar-count">{item.count} crafts</span>
                  </div>
                  <div className="hbar-track">
                    <div className="hbar-fill" style={{ width: `${widthPct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Enquiry Funnel & Moderation Health */}
        <section className="admin-panel-card card">
          <div className="panel-card-head">
            <div>
              <div className="panel-title-row">
                <TrendingUp size={18} color="var(--color-green)" />
                <h2 className="panel-title">Enquiry Funnel &amp; Catalog Health</h2>
              </div>
              <p className="panel-sub">Buyer-to-artisan enquiry stages and approval ratio</p>
            </div>
          </div>

          {/* Moderation Health Segmented Bar */}
          <div className="health-box">
            <div className="health-head-line">
              <span className="health-label">Product Approval Health</span>
              <span className="health-pct">{approvedPct}% Approved</span>
            </div>
            <div className="segmented-health-bar">
              {approvedPct > 0 && (
                <div className="seg-approved" style={{ width: `${approvedPct}%` }} title={`Approved: ${stats.products.approved}`} />
              )}
              {pendingPct > 0 && (
                <div className="seg-pending" style={{ width: `${pendingPct}%` }} title={`Pending: ${stats.products.pending}`} />
              )}
              {rejectedPct > 0 && (
                <div className="seg-rejected" style={{ width: `${rejectedPct}%` }} title={`Rejected: ${stats.products.rejected}`} />
              )}
            </div>
            <div className="health-legend">
              <span><i className="dot approved" /> Approved ({stats.products.approved})</span>
              <span><i className="dot pending" /> Pending ({stats.products.pending})</span>
              <span><i className="dot rejected" /> Rejected ({stats.products.rejected})</span>
            </div>
          </div>

          {/* Enquiry Status Funnel */}
          <div className="funnel-list">
            {funnelStages.map((stage) => {
              const pct = Math.max(6, Math.round((stage.count / maxFunnelCount) * 100));
              return (
                <div key={stage.key} className="funnel-row">
                  <div className="funnel-meta">
                    <span className="funnel-label">{stage.label}</span>
                    <strong className="funnel-count">{stage.count}</strong>
                  </div>
                  <div className="hbar-track">
                    <div
                      className="hbar-fill"
                      style={{ width: `${pct}%`, background: stage.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* STEP 1: Live Recent Activity Feed + Quick Search */}
      <div className="activity-search-bar card">
        <Search size={16} color="var(--color-text-muted)" />
        <input
          type="text"
          value={activitySearch}
          onChange={(e) => setActivitySearch(e.target.value)}
          placeholder="Quick filter recent crafts or enquiries by name, artisan, or buyer..."
          className="activity-quick-input"
        />
      </div>

      <div className="admin-activity-grid">
        {/* Recently Submitted Crafts */}
        <section className="admin-panel-card card">
          <div className="panel-card-head">
            <div>
              <div className="panel-title-row">
                <Package size={18} color="var(--color-primary)" />
                <h2 className="panel-title">Recently Submitted Crafts</h2>
              </div>
              <p className="panel-sub">Latest product uploads across artisan studios</p>
            </div>
            <Link to="/admin/moderation" className="panel-view-link">
              Review All <ArrowRight size={14} />
            </Link>
          </div>

          <div className="activity-feed-list">
            {filteredRecentProducts.length > 0 ? (
              filteredRecentProducts.slice(0, 5).map((prod) => {
                const id = prod._id || prod.id;
                const imgUrl = prod.images?.[0]?.url || prod.images?.[0] || '/logo.svg';
                const status = (prod.moderationStatus || 'approved').toLowerCase();

                return (
                  <div key={id} className="activity-feed-row">
                    <img src={imgUrl} alt={prod.title} className="feed-thumb" />
                    <div className="feed-info">
                      <h4 className="feed-item-title">{prod.title}</h4>
                      <div className="feed-meta-line">
                        <span>{prod.artisanId?.name || 'Master Artisan'}</span>
                        <span>•</span>
                        <strong>₹{Number(prod.price || 0).toLocaleString('en-IN')}</strong>
                      </div>
                    </div>
                    <div className="feed-right-col">
                      <span
                        className={`badge badge-${
                          status === 'approved' ? 'approved' : status === 'rejected' ? 'rejected' : 'pending'
                        } feed-badge`}
                      >
                        {status.toUpperCase()}
                      </span>
                      <Link to="/admin/moderation" className="feed-review-btn">
                        Review →
                      </Link>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="panel-sub">No recent crafts match this filter.</p>
            )}
          </div>
        </section>

        {/* Latest Customer Enquiries */}
        <section className="admin-panel-card card">
          <div className="panel-card-head">
            <div>
              <div className="panel-title-row">
                <MessageSquare size={18} color="var(--color-gold-dark)" />
                <h2 className="panel-title">Latest Customer Enquiries</h2>
              </div>
              <p className="panel-sub">Real-time buyer leads routed to artisans</p>
            </div>
            <Link to="/admin/enquiries" className="panel-view-link">
              View All <ArrowRight size={14} />
            </Link>
          </div>

          <div className="activity-feed-list">
            {filteredRecentEnquiries.length > 0 ? (
              filteredRecentEnquiries.slice(0, 5).map((enq) => {
                const subject = enq.productId?.title || (enq.type === 'custom_order' ? 'Custom Craft Commission' : 'Product Enquiry');
                const status = (enq.status || 'new').toLowerCase();

                return (
                  <div key={enq._id} className="activity-feed-row enquiry-row">
                    <div className="feed-info">
                      <h4 className="feed-item-title">{subject}</h4>
                      <div className="feed-meta-line">
                        <span className="inline-person"><User size={12} /> {enq.customerId?.name || 'Customer'}</span>
                        <span>→</span>
                        <span className="inline-person"><Store size={12} /> {enq.artisanId?.name || 'Artisan'}</span>
                      </div>
                      <div className="feed-meta-sub">
                        <span className="inline-person"><Clock size={11} /> {new Date(enq.createdAt).toLocaleDateString()}</span>
                        {enq.budget && <span>• Budget: ₹{Number(enq.budget).toLocaleString('en-IN')}</span>}
                      </div>
                    </div>
                    <span
                      className={`badge badge-${
                        status === 'accepted' || status === 'completed' ? 'approved' : status === 'new' ? 'pending' : 'gold'
                      } feed-badge`}
                    >
                      {status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                );
              })
            ) : (
              <p className="panel-sub">No recent enquiries match this filter.</p>
            )}
          </div>
        </section>
      </div>

      <style>{`
        .admin-dashboard-view {
          display: flex;
          flex-direction: column;
          gap: var(--space-5);
          min-width: 0;
          max-width: 100%;
        }
        .admin-welcome-strip {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: var(--space-4);
          flex-wrap: wrap;
        }
        .admin-refresh-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .admin-top-controls {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .date-range-pills {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-full);
          padding: 4px 6px 4px 10px;
        }
        .range-pill-btn {
          border: none;
          background: transparent;
          color: var(--color-text-muted);
          font-size: 0.74rem;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: var(--radius-full);
          cursor: pointer;
        }
        .range-pill-btn.active {
          background-color: var(--color-primary);
          color: #FFFFFF;
        }
        .activity-search-bar {
          display: flex;
          align-items: center;
          gap: 10px;
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: 10px 14px;
        }
        .activity-quick-input {
          border: none;
          background: transparent;
          outline: none;
          width: 100%;
          font-size: 0.86rem;
          color: var(--color-text-main);
        }
        .feed-right-col {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 4px;
          flex-shrink: 0;
        }
        .feed-review-btn {
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--color-primary);
          text-decoration: none;
        }
        .spin-icon {
          animation: spin 0.9s linear infinite;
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
          font-size: clamp(1.55rem, 3vw, 2.1rem);
          color: var(--color-text-main);
          line-height: 1.15;
        }
        .admin-page-sub {
          font-size: 0.85rem;
          color: var(--color-text-muted);
          margin-top: 4px;
        }

        /* KPI Cards */
        .admin-kpi-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-4);
        }
        @media (min-width: 640px) {
          .admin-kpi-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (min-width: 1200px) {
          .admin-kpi-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }
        }
        .kpi-box {
          background-color: var(--color-bg-card);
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

        /* Moderation Shortcut Box */
        .admin-queue-action-box {
          background-color: var(--color-bg-card);
          padding: var(--space-5);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
        }
        @media (min-width: 640px) {
          .admin-queue-action-box {
            padding: var(--space-6);
          }
        }
        .queue-action-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 6px;
        }
        .queue-title {
          font-family: var(--font-heading);
          font-size: 1.35rem;
          color: var(--color-text-main);
        }
        .queue-desc {
          font-size: 0.85rem;
          color: var(--color-text-secondary);
          margin-bottom: var(--space-5);
          max-width: 720px;
          line-height: 1.6;
        }
        .action-buttons-wrap {
          display: flex;
          gap: var(--space-3);
          flex-wrap: wrap;
        }

        /* Analytics & Activity 2-Col Grids */
        .admin-analytics-grid,
        .admin-activity-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-5);
        }
        @media (min-width: 960px) {
          .admin-analytics-grid,
          .admin-activity-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        .admin-panel-card {
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          padding: var(--space-5);
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        .panel-card-head {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 10px;
          padding-bottom: 12px;
          border-bottom: 1px solid var(--color-border);
        }
        .panel-title-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .panel-title {
          font-family: var(--font-heading);
          font-size: 1.2rem;
          color: var(--color-text-main);
          margin: 0;
        }
        .panel-sub {
          font-size: 0.78rem;
          color: var(--color-text-muted);
          margin-top: 2px;
        }
        .panel-pill {
          background: var(--color-bg-secondary);
          border: 1px solid var(--color-border);
          color: var(--color-text-secondary);
          font-size: 0.72rem;
          font-weight: 700;
          padding: 3px 10px;
          border-radius: var(--radius-full);
          white-space: nowrap;
        }
        .panel-view-link {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--color-primary);
          white-space: nowrap;
          text-decoration: none;
        }

        /* Horizontal Bar Charts */
        .horizontal-bars-list,
        .funnel-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .hbar-label-line,
        .funnel-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.82rem;
          margin-bottom: 5px;
        }
        .hbar-name,
        .funnel-label {
          font-weight: 600;
          color: var(--color-text-main);
        }
        .hbar-count {
          font-size: 0.76rem;
          color: var(--color-text-muted);
          font-weight: 600;
        }
        .funnel-count {
          font-size: 0.82rem;
          color: var(--color-text-main);
        }
        .hbar-track {
          width: 100%;
          height: 9px;
          background-color: var(--color-bg-secondary);
          border-radius: var(--radius-full);
          overflow: hidden;
        }
        .hbar-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--color-primary) 0%, var(--color-gold) 100%);
          border-radius: var(--radius-full);
          transition: width 0.4s ease;
        }

        /* Segmented Health Bar */
        .health-box {
          background-color: var(--color-bg-main);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: 12px 14px;
        }
        .health-head-line {
          display: flex;
          justify-content: space-between;
          font-size: 0.8rem;
          margin-bottom: 8px;
        }
        .health-label {
          font-weight: 700;
          color: var(--color-text-main);
        }
        .health-pct {
          font-weight: 700;
          color: #16A34A;
        }
        .segmented-health-bar {
          display: flex;
          height: 10px;
          border-radius: var(--radius-full);
          overflow: hidden;
          background: var(--color-bg-secondary);
          gap: 2px;
        }
        .seg-approved { background: #16A34A; }
        .seg-pending { background: #D97706; }
        .seg-rejected { background: #DC2626; }
        .health-legend {
          display: flex;
          gap: 14px;
          flex-wrap: wrap;
          margin-top: 8px;
          font-size: 0.72rem;
          color: var(--color-text-muted);
        }
        .health-legend span {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }
        .health-legend .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          display: inline-block;
        }
        .dot.approved { background: #16A34A; }
        .dot.pending { background: #D97706; }
        .dot.rejected { background: #DC2626; }

        /* Activity Feed Rows */
        .activity-feed-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .activity-feed-row {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 12px;
          background-color: var(--color-bg-main);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
        }
        .feed-thumb {
          width: 44px;
          height: 44px;
          border-radius: var(--radius-sm);
          object-fit: cover;
          flex-shrink: 0;
        }
        .feed-info {
          flex: 1;
          min-width: 0;
        }
        .feed-item-title {
          font-family: var(--font-body);
          font-size: 0.88rem;
          font-weight: 700;
          color: var(--color-text-main);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin: 0 0 2px 0;
        }
        .feed-meta-line {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
          font-size: 0.75rem;
          color: var(--color-text-muted);
        }
        .feed-meta-sub {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.7rem;
          color: var(--color-text-muted);
          margin-top: 2px;
        }
        .inline-person {
          display: inline-flex;
          align-items: center;
          gap: 3px;
        }
        .feed-badge {
          white-space: nowrap;
          flex-shrink: 0;
          font-size: 0.65rem !important;
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
