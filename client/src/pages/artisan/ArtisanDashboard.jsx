import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import { INITIAL_PRODUCTS } from '../../data/mockData';
import {
  Package,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  ArrowRight,
  TrendingUp,
  BarChart3,
  Eye,
  Check,
  RefreshCw,
} from 'lucide-react';

const ArtisanDashboard = () => {
  const { user, artisanProfile } = useAuth();
  const { success } = useToast();
  const [stats, setStats] = useState({
    totalProducts: 4,
    approvedProducts: 3,
    pendingProducts: 1,
    rejectedProducts: 0,
    totalEnquiries: 6,
  });
  const [recentProducts, setRecentProducts] = useState([]);
  const [recentEnquiries, setRecentEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeChartMetric, setActiveChartMetric] = useState('enquiries');

  const monthlyAnalytics = [
    { month: 'Oct', enquiries: 18, views: 210 },
    { month: 'Nov', enquiries: 29, views: 340 },
    { month: 'Dec', enquiries: 54, views: 580 },
    { month: 'Jan', enquiries: 42, views: 490 },
    { month: 'Feb', enquiries: 68, views: 720 },
    { month: 'Mar', enquiries: 95, views: 1040 },
  ];

  const maxChartVal = activeChartMetric === 'enquiries' ? 100 : 1200;

  useEffect(() => {
    const fetchArtisanOverview = async () => {
      setLoading(true);
      try {
        const [profileRes, productsRes, enquiriesRes] = await Promise.all([
          api.get('/artisans/me').catch(() => null),
          api.get('/products', { artisanId: user?.id || 'artisan_1' }).catch(() => null),
          api.get('/enquiries/received').catch(() => null),
        ]);

        if (profileRes?.success && profileRes?.stats) {
          setStats((prev) => ({ ...prev, ...profileRes.stats }));
        }

        if (productsRes?.success && productsRes?.products) {
          setRecentProducts(
            productsRes.products.slice(0, 4).map((p) => ({
              ...p,
              availability: p.availability || 'in_stock',
            }))
          );
        } else {
          setRecentProducts(
            INITIAL_PRODUCTS.slice(0, 4).map((p, idx) => ({
              ...p,
              availability: idx % 2 === 0 ? 'in_stock' : 'made_to_order',
            }))
          );
        }

        if (enquiriesRes?.success && enquiriesRes?.enquiries) {
          setRecentEnquiries(enquiriesRes.enquiries.slice(0, 3));
        } else {
          setRecentEnquiries([
            {
              _id: 'enq_rec_1',
              customerName: 'Ananya Verma',
              customerPhone: '+91 9988776655',
              message: 'Namaste Ji, can we order 6 plates with custom family crest for a wedding?',
              status: 'in_discussion',
              createdAt: new Date().toISOString(),
            },
            {
              _id: 'enq_rec_2',
              customerName: 'Vikramaditya Roy',
              customerPhone: '+91 9811223344',
              message: 'Looking for 2 sets of Terracotta vases for hotel lobby decor.',
              status: 'new',
              createdAt: new Date(Date.now() - 86400000).toISOString(),
            },
          ]);
        }
      } catch {
        setRecentProducts(
          INITIAL_PRODUCTS.slice(0, 4).map((p, idx) => ({
            ...p,
            availability: idx % 2 === 0 ? 'in_stock' : 'made_to_order',
          }))
        );
      } finally {
        setLoading(false);
      }
    };

    fetchArtisanOverview();
  }, [user]);

  const handleToggleStock = async (productId, currentStatus) => {
    const nextStatus = currentStatus === 'in_stock' ? 'made_to_order' : 'in_stock';
    setRecentProducts((prev) =>
      prev.map((p) =>
        (p._id || p.id) === productId ? { ...p, availability: nextStatus } : p
      )
    );
    try {
      await api.patch(`/products/${productId}`, { availability: nextStatus }).catch(() => {});
    } catch {}
    success(
      nextStatus === 'in_stock'
        ? 'Craft marked: In Stock & Ready to Ship!'
        : 'Craft marked: Made to Order (Out of Stock)'
    );
  };

  return (
    <div className="artisan-dashboard-view">
      <div className="dashboard-head-banner">
        <div>
          <h1 className="artisan-dash-title">
            Workshop Studio Overview
          </h1>
          <p className="artisan-dash-sub">
            Real-time analytics, craft inventory toggles, and direct buyer communication.
          </p>
        </div>
        <Link to="/artisan/add-product" className="btn btn-primary">
          <PlusCircle size={18} /> Add New Craft
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="artisan-metrics-grid">
        <div className="metric-card card">
          <div className="metric-header">
            <span className="metric-name">Total Creations</span>
            <Package size={20} color="var(--color-primary)" />
          </div>
          <span className="metric-value">{stats.totalProducts}</span>
          <span className="metric-sub">Listed in your workshop</span>
        </div>

        <div className="metric-card card">
          <div className="metric-header">
            <span className="metric-name">Live & Approved</span>
            <CheckCircle2 size={20} color="var(--color-green)" />
          </div>
          <span className="metric-value">{stats.approvedProducts}</span>
          <span className="metric-sub">Visible on public catalogue</span>
        </div>

        <div className="metric-card card">
          <div className="metric-header">
            <span className="metric-name">Pending Review</span>
            <Clock size={20} color="#E67E22" />
          </div>
          <span className="metric-value">{stats.pendingProducts}</span>
          <span className="metric-sub">Awaiting admin moderation</span>
        </div>

        <div className="metric-card card">
          <div className="metric-header">
            <span className="metric-name">Monthly Inquiries</span>
            <MessageSquare size={20} color="var(--color-gold-dark)" />
          </div>
          <span className="metric-value">95</span>
          <span className="metric-sub text-green">↑ 39% vs last month</span>
        </div>
      </div>

      {/* Visual Analytics Chart: Monthly Enquiries & Studio Views */}
      <div className="dashboard-section card analytics-chart-card" style={{ marginTop: '24px' }}>
        <div className="section-head-row">
          <div>
            <div className="chart-title-wrap">
              <BarChart3 size={20} color="var(--color-primary)" />
              <h2 className="section-title-sm">Studio Growth & Inquiry Analytics</h2>
            </div>
            <p className="section-desc-sm">Performance tracking across customer visits and lead conversion</p>
          </div>
          <div className="chart-metric-toggles">
            <button
              type="button"
              className={`metric-toggle-btn ${activeChartMetric === 'enquiries' ? 'active' : ''}`}
              onClick={() => setActiveChartMetric('enquiries')}
            >
              <MessageSquare size={14} /> Direct Enquiries
            </button>
            <button
              type="button"
              className={`metric-toggle-btn ${activeChartMetric === 'views' ? 'active' : ''}`}
              onClick={() => setActiveChartMetric('views')}
            >
              <Eye size={14} /> Studio Page Views
            </button>
          </div>
        </div>

        {/* Visual Bar Chart (Responsive Pure SVG) */}
        <div className="visual-chart-container">
          <div className="chart-growth-stat-bar">
            <span className="growth-badge">🔥 +39.7% Growth</span>
            <span className="stat-highlight-item">
              Avg Response Time: <strong>2.1 Hours</strong>
            </span>
            <span className="stat-highlight-item">
              Deal Conversion: <strong>41.5%</strong>
            </span>
          </div>

          <div className="bar-graph-grid">
            {monthlyAnalytics.map((item, idx) => {
              const val = activeChartMetric === 'enquiries' ? item.enquiries : item.views;
              const barHeightPct = Math.max(10, Math.round((val / maxChartVal) * 100));
              return (
                <div key={idx} className="bar-column">
                  <div className="bar-track">
                    <span className="bar-hover-val">{val}</span>
                    <div
                      className={`bar-fill ${activeChartMetric === 'enquiries' ? 'enq-fill' : 'view-fill'}`}
                      style={{ height: `${barHeightPct}%` }}
                    />
                  </div>
                  <span className="bar-month-label">{item.month}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Enquiries Received with Pipeline Status */}
      <div className="dashboard-section card" style={{ marginTop: '24px' }}>
        <div className="section-head-row">
          <div>
            <h2 className="section-title-sm">Recent Buyer Enquiries & Pipeline</h2>
            <p className="section-desc-sm">Direct customer leads and custom order progress</p>
          </div>
          <Link to="/artisan/enquiries" className="see-all-link">
            <span>View All</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="enquiries-compact-list">
          {recentEnquiries.map((enq) => (
            <div key={enq._id} className="compact-enquiry-card">
              <div className="compact-enq-header">
                <div>
                  <span className="buyer-name">{enq.customerId?.name || enq.customerName || 'Customer'}</span>
                  {enq.customerPhone && (
                    <span className="buyer-phone"> • {enq.customerPhone}</span>
                  )}
                </div>
                <span className={`badge badge-${enq.status === 'accepted' ? 'approved' : enq.status === 'new' ? 'pending' : 'gold'}`}>
                  {enq.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              <p className="compact-enq-message">"{enq.message}"</p>

              {/* Order Pipeline Stepper */}
              <div className="pipeline-stepper-wrap">
                <span className="pipeline-label">Order Pipeline:</span>
                <div className="pipeline-stages">
                  <span className="pipeline-step step-done">1. Inquiry Sent</span>
                  <span className="step-arrow">➔</span>
                  <span className={`pipeline-step ${enq.status !== 'new' ? 'step-done' : 'step-curr'}`}>
                    2. Price Quoted
                  </span>
                  <span className="step-arrow">➔</span>
                  <span className={`pipeline-step ${enq.status === 'accepted' ? 'step-done' : 'step-pending'}`}>
                    3. Handcrafting
                  </span>
                  <span className="step-arrow">➔</span>
                  <span className="pipeline-step step-pending">4. Dispatched</span>
                </div>
              </div>

              <div className="compact-enq-footer">
                <span className="enq-date">{new Date(enq.createdAt).toLocaleDateString()}</span>
                <Link to="/artisan/enquiries" className="btn btn-outline btn-sm">
                  Respond / Send Quote
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Workshop Crafts Table with Live Stock Toggle */}
      <div className="dashboard-section card" style={{ marginTop: '24px' }}>
        <div className="section-head-row">
          <div>
            <h2 className="section-title-sm">My Handcrafted Catalog</h2>
            <p className="section-desc-sm">Live stock management and instant inventory switch</p>
          </div>
          <Link to="/artisan/products" className="see-all-link">
            <span>Manage All Products</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="products-table-wrap">
          <table className="products-table">
            <thead>
              <tr>
                <th>Craft</th>
                <th>Category</th>
                <th>Price</th>
                <th>Moderation</th>
                <th>Live Inventory Toggle</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {recentProducts.map((p) => {
                const isStocked = p.availability === 'in_stock';
                return (
                  <tr key={p._id || p.id}>
                    <td>
                      <div className="table-product-cell">
                        <img
                          src={p.images?.[0]?.url || p.images?.[0] || '/logo.svg'}
                          alt={p.title}
                          className="table-thumb"
                        />
                        <span className="table-product-title">{p.title}</span>
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td className="table-price">₹{p.price.toLocaleString('en-IN')}</td>
                    <td>
                      <span className={`badge badge-${p.moderationStatus === 'approved' ? 'approved' : p.moderationStatus === 'rejected' ? 'rejected' : 'pending'}`}>
                        {(p.moderationStatus || 'approved').toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleToggleStock(p._id || p.id, p.availability)}
                        className={`stock-toggle-pill ${isStocked ? 'stock-in' : 'stock-order'}`}
                        title="Click to toggle Stock Status"
                      >
                        <span className="stock-switch-indicator" />
                        <span className="stock-switch-text">
                          {isStocked ? 'In Stock' : 'Made to Order'}
                        </span>
                      </button>
                    </td>
                    <td>
                      <Link to={`/products/${p._id || p.id}`} className="table-view-link">
                        View
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Clean Cards for Catalog (No Table Cutoff) */}
        <div className="mobile-catalog-cards">
          {recentProducts.map((p) => {
            const isStocked = p.availability === 'in_stock';
            return (
              <div key={`mob_${p._id || p.id}`} className="mobile-catalog-card">
                <div className="mobile-cat-top">
                  <img
                    src={p.images?.[0]?.url || p.images?.[0] || '/logo.svg'}
                    alt={p.title}
                    className="table-thumb"
                  />
                  <div className="mobile-cat-info">
                    <span className="table-product-title">{p.title}</span>
                    <span className="mobile-cat-meta">{p.category} • <strong className="table-price">₹{p.price.toLocaleString('en-IN')}</strong></span>
                  </div>
                </div>
                <div className="mobile-cat-bottom">
                  <div className="mobile-cat-badges">
                    <span className={`badge badge-${p.moderationStatus === 'approved' ? 'approved' : p.moderationStatus === 'rejected' ? 'rejected' : 'pending'}`}>
                      {(p.moderationStatus || 'approved').toUpperCase()}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleStock(p._id || p.id, p.availability)}
                      className={`stock-toggle-pill ${isStocked ? 'stock-in' : 'stock-order'}`}
                    >
                      <span className="stock-switch-indicator" />
                      <span className="stock-switch-text">
                        {isStocked ? 'In Stock' : 'Made to Order'}
                      </span>
                    </button>
                  </div>
                  <Link to={`/products/${p._id || p.id}`} className="table-view-link">
                    View →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        .artisan-dashboard-view {
          display: flex;
          flex-direction: column;
          width: 100%;
          max-width: 100%;
          min-width: 0;
        }
        .dashboard-section {
          background-color: var(--color-bg-card);
          padding: var(--space-4);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          width: 100%;
          max-width: 100%;
          min-width: 0;
          box-sizing: border-box;
        }
        @media (min-width: 640px) {
          .dashboard-section {
            padding: var(--space-6);
          }
        }
        .dashboard-head-banner {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: var(--space-4);
          margin-bottom: var(--space-6);
          flex-wrap: wrap;
        }
        .artisan-dash-title {
          font-family: var(--font-heading);
          font-size: 2rem;
          color: var(--color-text-main);
          line-height: 1.15;
        }
        .artisan-dash-sub {
          font-size: 0.85rem;
          color: var(--color-text-muted);
        }
        .artisan-metrics-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-4);
        }
        @media (min-width: 640px) {
          .artisan-metrics-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (min-width: 1024px) {
          .artisan-metrics-grid {
            grid-template-columns: repeat(4, 1fr);
          }
        }
        .metric-card {
          background-color: var(--color-bg-card);
          padding: var(--space-5);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
          transition: background-color var(--transition-normal);
        }
        .metric-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
        }
        .metric-name {
          font-size: 0.78rem;
          text-transform: uppercase;
          font-weight: 700;
          color: var(--color-text-muted);
          letter-spacing: 0.05em;
        }
        .metric-value {
          font-family: var(--font-heading);
          font-size: 2rem;
          font-weight: 700;
          color: var(--color-text-main);
          line-height: 1.1;
        }
        .metric-sub {
          font-size: 0.75rem;
          color: var(--color-text-muted);
          margin-top: 4px;
        }
        .text-green {
          color: #16A34A !important;
          font-weight: 600;
        }
        .section-head-row {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          padding-bottom: var(--space-3);
          border-bottom: 1px solid var(--color-border);
          margin-bottom: var(--space-4);
          gap: 12px;
          flex-wrap: wrap;
        }
        .chart-title-wrap {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .section-title-sm {
          font-family: var(--font-heading);
          font-size: 1.35rem;
          color: var(--color-text-main);
          margin: 0;
        }
        .section-desc-sm {
          font-size: 0.8rem;
          color: var(--color-text-muted);
          margin-top: 2px;
        }
        .chart-metric-toggles {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }
        .metric-toggle-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border: 1px solid var(--color-border);
          background-color: var(--color-bg-secondary);
          color: var(--color-text-secondary);
          font-size: 0.78rem;
          font-weight: 600;
          padding: 6px 12px;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .metric-toggle-btn.active {
          background: var(--color-primary);
          color: #FFFFFF;
          border-color: var(--color-primary);
        }
        .visual-chart-container {
          display: flex;
          flex-direction: column;
          gap: 14px;
          padding: 8px 0 4px 0;
        }
        .chart-growth-stat-bar {
          display: flex;
          align-items: center;
          gap: 8px 16px;
          font-size: 0.82rem;
          color: var(--color-text-secondary);
          flex-wrap: wrap;
        }
        .growth-badge {
          background: #DCFCE7;
          color: #15803D;
          font-weight: 700;
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 0.78rem;
        }
        .bar-graph-grid {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 8px;
          height: 190px;
          align-items: flex-end;
          padding: 16px 8px 8px 8px;
          border-bottom: 2px solid var(--color-border);
          background: var(--color-bg-secondary);
          border-radius: var(--radius-md);
        }
        .bar-column {
          display: flex;
          flex-direction: column;
          align-items: center;
          height: 100%;
          justify-content: flex-end;
          gap: 6px;
        }
        .bar-track {
          position: relative;
          width: 100%;
          max-width: 42px;
          height: 128px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-end;
          gap: 4px;
        }
        .bar-fill {
          width: 100%;
          border-radius: 6px 6px 0 0;
          transition: height 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .bar-fill.enq-fill {
          background: linear-gradient(180deg, var(--color-primary) 0%, #C2410C 100%);
        }
        .bar-fill.view-fill {
          background: linear-gradient(180deg, #3B82F6 0%, #1D4ED8 100%);
        }
        .bar-hover-val {
          font-size: 0.68rem;
          font-weight: 700;
          color: var(--color-text-main);
          line-height: 1;
        }
        .bar-month-label {
          font-size: 0.72rem;
          color: var(--color-text-muted);
          font-weight: 600;
        }
        .pipeline-stepper-wrap {
          margin: 10px 0 12px 0;
          padding: 8px 12px;
          background-color: var(--color-bg-secondary);
          border-radius: var(--radius-sm);
          border: 1px dashed var(--color-border);
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .pipeline-label {
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--color-text-muted);
        }
        .pipeline-stages {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.72rem;
          flex-wrap: wrap;
        }
        .pipeline-step {
          padding: 2px 6px;
          border-radius: 4px;
        }
        .step-done {
          background: #DCFCE7;
          color: #15803D;
          font-weight: 600;
        }
        .step-curr {
          background: #FEF3C7;
          color: #B45309;
          font-weight: 700;
        }
        .step-pending {
          color: #94A3B8;
        }
        .step-arrow {
          color: #CBD5E1;
          font-size: 0.7rem;
        }
        .stock-toggle-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border: none;
          padding: 5px 10px;
          border-radius: 999px;
          cursor: pointer;
          font-size: 0.75rem;
          font-weight: 600;
          transition: all 0.2s ease;
        }
        .stock-toggle-pill.stock-in {
          background: #DCFCE7;
          color: #15803D;
        }
        .stock-toggle-pill.stock-order {
          background: #FEF3C7;
          color: #B45309;
        }
        .stock-switch-indicator {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }
        .stock-in .stock-switch-indicator {
          background: #16A34A;
          box-shadow: 0 0 0 2px rgba(22, 163, 74, 0.2);
        }
        .stock-order .stock-switch-indicator {
          background: #D97706;
          box-shadow: 0 0 0 2px rgba(217, 119, 6, 0.2);
        }
        .enquiries-compact-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }
        .compact-enquiry-card {
          background: var(--color-bg-main);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: var(--space-4);
        }
        .compact-enq-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 6px;
        }
        .buyer-name {
          font-weight: 700;
          font-size: 0.9rem;
        }
        .buyer-phone {
          font-size: 0.8rem;
          color: var(--color-text-muted);
        }
        .compact-enq-message {
          font-size: 0.85rem;
          color: var(--color-text-secondary);
          margin-bottom: 10px;
        }
        .compact-enq-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .enq-date {
          font-size: 0.72rem;
          color: var(--color-text-muted);
        }
        .products-table-wrap {
          display: none;
          overflow-x: auto;
          max-width: 100%;
        }
        .mobile-catalog-cards {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }
        .mobile-catalog-card {
          background: var(--color-bg-main);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .mobile-cat-top {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .mobile-cat-info {
          display: flex;
          flex-direction: column;
          min-width: 0;
          flex: 1;
        }
        .mobile-cat-meta {
          font-size: 0.78rem;
          color: var(--color-text-muted);
          margin-top: 2px;
        }
        .mobile-cat-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
          padding-top: 8px;
          border-top: 1px solid var(--color-border-subtle);
        }
        .mobile-cat-badges {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        @media (min-width: 769px) {
          .products-table-wrap {
            display: block;
          }
          .mobile-catalog-cards {
            display: none;
          }
        }
        .products-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.85rem;
        }
        .products-table th {
          text-align: left;
          padding: 8px 12px;
          border-bottom: 2px solid var(--color-border);
          color: var(--color-text-muted);
          font-size: 0.75rem;
          text-transform: uppercase;
        }
        .products-table td {
          padding: 10px 12px;
          border-bottom: 1px solid var(--color-border-subtle);
        }
        .table-product-cell {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .table-thumb {
          width: 40px;
          height: 40px;
          border-radius: var(--radius-sm);
          object-fit: cover;
        }
        .table-product-title {
          font-weight: 600;
          color: var(--color-text-main);
        }
        .table-price {
          font-weight: 700;
          color: var(--color-primary);
        }
        .table-view-link {
          color: var(--color-primary);
          font-weight: 600;
        }
      `}</style>
    </div>
  );
};

export default ArtisanDashboard;
