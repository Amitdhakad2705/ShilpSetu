import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import api from '../../services/api';
import { User, MessageSquare, Heart, Clock, ArrowRight, ShieldCheck, Mail, Phone } from 'lucide-react';

const CustomerDashboard = () => {
  const { user, logout } = useAuth();
  const { wishlistCount } = useWishlist();
  const navigate = useNavigate();

  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEnquiries = async () => {
      setLoading(true);
      try {
        const res = await api.get('/enquiries/mine');
        if (res && res.success && res.enquiries) {
          setEnquiries(res.enquiries);
        } else {
          fallbackLoad();
        }
      } catch {
        fallbackLoad();
      } finally {
        setLoading(false);
      }
    };

    const fallbackLoad = () => {
      const demo = JSON.parse(localStorage.getItem('shilpsetu_demo_enquiries') || '[]');
      if (demo.length > 0) {
        setEnquiries(demo);
      } else {
        setEnquiries([
          {
            _id: 'enq_1',
            type: 'product_enquiry',
            productTitle: 'Jaipur Hand-Painted Cobalt Blue Pottery Plate',
            message: 'Inquiring about a set of 6 plates for dinnerware with custom rear monogram.',
            status: 'in_discussion',
            createdAt: new Date().toISOString(),
          },
        ]);
      }
    };

    fetchEnquiries();
  }, []);

  return (
    <div className="customer-dashboard-page">
      <div className="container dashboard-container">
        {/* Welcome Header */}
        <div className="dashboard-welcome-banner card">
          <div className="welcome-avatar-block">
            <div className="avatar-circle">
              {user?.name?.charAt(0).toUpperCase() || 'C'}
            </div>
            <div>
              <span className="welcome-eyebrow">Customer Account</span>
              <h1 className="welcome-name">Namaste, {user?.name || 'Customer'}!</h1>
              <p className="welcome-email">{user?.email}</p>
            </div>
          </div>

          <div className="welcome-actions">
            <Link to="/explore" className="btn btn-primary btn-sm">
              Explore Crafts
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="btn btn-secondary btn-sm"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Metric Cards Row */}
        <div className="metrics-cards-row">
          <div className="metric-box card">
            <div className="metric-icon-wrap primary">
              <MessageSquare size={22} />
            </div>
            <div>
              <span className="metric-val">{enquiries.length}</span>
              <span className="metric-title">Active Enquiries</span>
            </div>
          </div>

          <Link to="/wishlist" className="metric-box card" style={{ textDecoration: 'none' }}>
            <div className="metric-icon-wrap gold">
              <Heart size={22} />
            </div>
            <div>
              <span className="metric-val">{wishlistCount}</span>
              <span className="metric-title">Saved Wishlist</span>
            </div>
          </Link>

          <div className="metric-box card">
            <div className="metric-icon-wrap green">
              <ShieldCheck size={22} />
            </div>
            <div>
              <span className="metric-val">Verified</span>
              <span className="metric-title">Buyer Profile</span>
            </div>
          </div>
        </div>

        {/* Recent Enquiries Section */}
        <div className="dashboard-section card">
          <div className="section-head-flex">
            <div>
              <h2 className="dashboard-section-title">My Recent Craft Enquiries</h2>
              <p className="dashboard-section-desc">Track status and responses from master craftsmen</p>
            </div>
            <Link to="/customer/enquiries" className="see-all-link">
              <span>View All</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          {enquiries.length > 0 ? (
            <div className="enquiries-list">
              {enquiries.slice(0, 4).map((enq) => {
                const title = enq.productId?.title || enq.productTitle || 'Custom Craft Commission';
                return (
                  <div key={enq._id} className="enquiry-card-item">
                    <div className="enquiry-item-main">
                      <div className="enquiry-title-status">
                        <h4 className="enquiry-craft-title">{title}</h4>
                        <span className={`badge badge-${enq.status === 'accepted' ? 'approved' : enq.status === 'new' ? 'pending' : 'gold'}`}>
                          {enq.status.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>
                      <p className="enquiry-message-preview">"{enq.message}"</p>
                      <div className="enquiry-timestamp">
                        <Clock size={12} />
                        <span>Submitted on {new Date(enq.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '32px 0' }}>
              <p>You haven't submitted any craft enquiries yet.</p>
              <Link to="/explore" className="btn btn-outline btn-sm" style={{ marginTop: '12px' }}>
                Browse Crafts & Enquire
              </Link>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .customer-dashboard-page {
          background-color: var(--color-bg-main);
          min-height: 80vh;
          padding: var(--space-8) 0 var(--space-16);
        }
        .dashboard-container {
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
        }
        .dashboard-welcome-banner {
          background: #FFFFFF;
          padding: var(--space-6);
          border-radius: var(--radius-xl);
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
          justify-content: space-between;
        }
        @media (min-width: 640px) {
          .dashboard-welcome-banner {
            flex-direction: row;
            align-items: center;
          }
        }
        .welcome-avatar-block {
          display: flex;
          align-items: center;
          gap: var(--space-4);
        }
        .avatar-circle {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background: var(--color-primary);
          color: #FFFFFF;
          font-size: 1.5rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .welcome-eyebrow {
          font-size: 0.72rem;
          text-transform: uppercase;
          color: var(--color-gold-dark);
          font-weight: 700;
          letter-spacing: 0.05em;
        }
        .welcome-name {
          font-family: var(--font-heading);
          font-size: 1.75rem;
          line-height: 1.15;
        }
        .welcome-email {
          font-size: 0.85rem;
          color: var(--color-text-muted);
        }
        .welcome-actions {
          display: flex;
          gap: var(--space-2);
        }
        .metrics-cards-row {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-4);
        }
        @media (min-width: 640px) {
          .metrics-cards-row {
            grid-template-columns: repeat(3, 1fr);
          }
        }
        .metric-box {
          background: #FFFFFF;
          padding: var(--space-5);
          border-radius: var(--radius-lg);
          display: flex;
          align-items: center;
          gap: var(--space-4);
        }
        .metric-icon-wrap {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .metric-icon-wrap.primary {
          background: var(--color-primary-50);
          color: var(--color-primary);
        }
        .metric-icon-wrap.gold {
          background: var(--color-gold-light);
          color: var(--color-gold-dark);
        }
        .metric-icon-wrap.green {
          background: var(--color-green-light);
          color: var(--color-green);
        }
        .metric-val {
          font-family: var(--font-heading);
          font-size: 1.6rem;
          font-weight: 700;
          line-height: 1;
          display: block;
        }
        .metric-title {
          font-size: 0.8rem;
          color: var(--color-text-muted);
        }
        .dashboard-section {
          background: #FFFFFF;
          padding: var(--space-6);
          border-radius: var(--radius-xl);
        }
        .section-head-flex {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          margin-bottom: var(--space-4);
          padding-bottom: var(--space-3);
          border-bottom: 1px solid var(--color-border);
        }
        .dashboard-section-title {
          font-family: var(--font-heading);
          font-size: 1.4rem;
        }
        .dashboard-section-desc {
          font-size: 0.825rem;
          color: var(--color-text-muted);
        }
        .enquiries-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }
        .enquiry-card-item {
          padding: var(--space-4);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          background: var(--color-bg-main);
        }
        .enquiry-title-status {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 6px;
        }
        .enquiry-craft-title {
          font-size: 0.95rem;
          font-weight: 600;
          color: var(--color-text-main);
        }
        .enquiry-message-preview {
          font-size: 0.85rem;
          color: var(--color-text-secondary);
          line-height: 1.5;
          margin-bottom: 8px;
        }
        .enquiry-timestamp {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 0.72rem;
          color: var(--color-text-muted);
        }
      `}</style>
    </div>
  );
};

export default CustomerDashboard;
