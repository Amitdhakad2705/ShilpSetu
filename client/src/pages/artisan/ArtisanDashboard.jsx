import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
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
} from 'lucide-react';

const ArtisanDashboard = () => {
  const { user, artisanProfile } = useAuth();
  const [stats, setStats] = useState({
    totalProducts: 4,
    approvedProducts: 3,
    pendingProducts: 1,
    rejectedProducts: 0,
    totalEnquiries: 2,
  });
  const [recentProducts, setRecentProducts] = useState([]);
  const [recentEnquiries, setRecentEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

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
          setRecentProducts(productsRes.products.slice(0, 4));
        } else {
          setRecentProducts(INITIAL_PRODUCTS.slice(0, 3));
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
          ]);
        }
      } catch {
        setRecentProducts(INITIAL_PRODUCTS.slice(0, 3));
      } finally {
        setLoading(false);
      }
    };

    fetchArtisanOverview();
  }, [user]);

  return (
    <div className="artisan-dashboard-view">
      <div className="dashboard-head-banner">
        <div>
          <h1 className="artisan-dash-title">
            Workshop Studio Overview
          </h1>
          <p className="artisan-dash-sub">
            Manage your creations, track moderation status, and communicate directly with buyers.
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
            <span className="metric-name">Direct Enquiries</span>
            <MessageSquare size={20} color="var(--color-gold-dark)" />
          </div>
          <span className="metric-value">{recentEnquiries.length}</span>
          <span className="metric-sub">Buyer requests received</span>
        </div>
      </div>

      {/* Recent Enquiries Received */}
      <div className="dashboard-section card" style={{ marginTop: '24px' }}>
        <div className="section-head-row">
          <div>
            <h2 className="section-title-sm">Recent Buyer Enquiries</h2>
            <p className="section-desc-sm">Direct requests requiring your response or quote</p>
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
              <div className="compact-enq-footer">
                <span className="enq-date">{new Date(enq.createdAt).toLocaleDateString()}</span>
                <Link to="/artisan/enquiries" className="btn btn-outline btn-sm">
                  Respond to Enquiry
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Workshop Crafts Table Preview */}
      <div className="dashboard-section card" style={{ marginTop: '24px' }}>
        <div className="section-head-row">
          <div>
            <h2 className="section-title-sm">My Handcrafted Catalog</h2>
            <p className="section-desc-sm">Recently updated creations and their live status</p>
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
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {recentProducts.map((p) => (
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
                      {p.moderationStatus.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    <Link to={`/products/${p._id || p.id}`} className="table-view-link">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .artisan-dashboard-view {
          display: flex;
          flex-direction: column;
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
          background: #FFFFFF;
          padding: var(--space-5);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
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
        .section-head-row {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          padding-bottom: var(--space-3);
          border-bottom: 1px solid var(--color-border);
          margin-bottom: var(--space-4);
        }
        .section-title-sm {
          font-family: var(--font-heading);
          font-size: 1.35rem;
        }
        .section-desc-sm {
          font-size: 0.8rem;
          color: var(--color-text-muted);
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
          overflow-x: auto;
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
