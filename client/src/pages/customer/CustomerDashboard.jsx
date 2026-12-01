import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';
import {
  User,
  UserCog,
  MessageSquare,
  Heart,
  Clock,
  ArrowRight,
  ShieldCheck,
  Mail,
  Phone,
  Store,
  Check,
  Truck,
  Sparkles,
  Compass,
} from 'lucide-react';

const getTrackingStages = (isHindi) => [
  { id: 'sent', label: isHindi ? '1. पूछताछ भेजी' : '1. Enquiry Sent', desc: isHindi ? 'शिल्पकार को प्राप्त' : 'Received by Artisan' },
  { id: 'accepted', label: isHindi ? '2. स्वीकृति' : '2. Artisan Accepted', desc: isHindi ? 'मूल्य व विवरण तय' : 'Price & Specs Agreed' },
  { id: 'crafting', label: isHindi ? '3. निर्माण जारी' : '3. Handcrafting', desc: isHindi ? 'कार्यशाला में' : 'In Workshop Studio' },
  { id: 'dispatched', label: isHindi ? '4. भेजा गया' : '4. Dispatched', desc: isHindi ? 'कूरियर द्वारा' : 'Secure Heritage Courier' },
  { id: 'delivered', label: isHindi ? '5. प्राप्त हुआ' : '5. Delivered', desc: isHindi ? 'सफलतापूर्वक सुपुर्द' : 'Authentic Handover' },
];

const getStageIndex = (status) => {
  if (status === 'completed' || status === 'delivered') return 4;
  if (status === 'dispatched') return 3;
  if (status === 'crafting' || status === 'in_progress') return 2;
  if (status === 'accepted' || status === 'in_discussion') return 1;
  return 0; // new / sent
};

const CustomerDashboard = () => {
  const { user, logout } = useAuth();
  const { wishlistCount } = useWishlist();
  const { language, t } = useLanguage();
  const isHindi = language === 'hi';
  const navigate = useNavigate();

  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const trackingStages = getTrackingStages(isHindi);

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
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="dashboard-avatar-photo" />
              ) : (
                user?.name?.charAt(0).toUpperCase() || 'C'
              )}
            </div>
            <div>
              <span className="welcome-eyebrow">{isHindi ? 'ग्राहक खाता' : 'Customer Account'}</span>
              <h1 className="welcome-name">
                {isHindi ? `नमस्ते, ${user?.name || 'ग्राहक'}!` : `Namaste, ${user?.name || 'Customer'}!`}
              </h1>
              <p className="welcome-email">{user?.email}</p>
            </div>
          </div>

          <div className="welcome-actions">
            <Link to="/profile" className="btn btn-outline btn-sm">
              <UserCog size={15} /> {isHindi ? 'प्रोफ़ाइल संपादित करें' : 'Manage Profile'}
            </Link>
            <Link to="/" className="btn btn-secondary btn-sm">
              <Compass size={15} /> {isHindi ? 'होम पेज' : 'Home'}
            </Link>
            <Link to="/explore" className="btn btn-primary btn-sm">
              {isHindi ? 'शिल्प खोजें' : 'Explore Crafts'}
            </Link>
            {user?.role === 'artisan' ? (
              <Link to="/artisan/dashboard" className="btn btn-secondary btn-sm">
                <Store size={15} /> {isHindi ? 'शिल्पकार स्टूडियो' : 'Artisan Studio'}
              </Link>
            ) : (
              <Link to="/register?role=artisan" className="btn btn-secondary btn-sm">
                <Store size={15} /> {isHindi ? 'शिल्पकार बनें' : 'Become an Artisan'}
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="btn btn-secondary btn-sm"
            >
              {isHindi ? 'साइन आउट' : 'Sign Out'}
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
              <span className="metric-title">{isHindi ? 'सक्रिय पूछताछ' : 'Active Enquiries'}</span>
            </div>
          </div>

          <Link to="/wishlist" className="metric-box card" style={{ textDecoration: 'none' }}>
            <div className="metric-icon-wrap gold">
              <Heart size={22} />
            </div>
            <div>
              <span className="metric-val">{wishlistCount}</span>
              <span className="metric-title">{isHindi ? 'सहेजी गई सूची' : 'Saved Wishlist'}</span>
            </div>
          </Link>

          <div className="metric-box card">
            <div className="metric-icon-wrap green">
              <ShieldCheck size={22} />
            </div>
            <div>
              <span className="metric-val">{isHindi ? 'सत्यापित' : 'Verified'}</span>
              <span className="metric-title">{isHindi ? 'खरीदार प्रोफ़ाइल' : 'Buyer Profile'}</span>
            </div>
          </div>
        </div>

        {/* Recent Enquiries Section */}
        <div className="dashboard-section card">
          <div className="section-head-flex">
            <div>
              <h2 className="dashboard-section-title">
                {isHindi ? 'मेरी हालिया शिल्प पूछताछ' : 'My Recent Craft Enquiries'}
              </h2>
              <p className="dashboard-section-desc">
                {isHindi
                  ? 'शिल्पकारों से स्थिति और उत्तर ट्रैक करें'
                  : 'Track status and responses from master craftsmen'}
              </p>
            </div>
            <Link to="/customer/enquiries" className="see-all-link">
              <span>{isHindi ? 'सभी देखें' : 'View All'}</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          {enquiries.length > 0 ? (
            <div className="enquiries-list">
              {enquiries.slice(0, 4).map((enq) => {
                const title = enq.productId?.title || enq.productTitle || (isHindi ? 'कस्टम शिल्प ऑर्डर' : 'Custom Craft Commission');
                const currentStage = getStageIndex(enq.status);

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

                      {/* Swiggy/Amazon Style 5-Stage Stepper */}
                      <div className="order-stepper-container">
                        <div className="stepper-track-bar">
                          {trackingStages.map((stg, idx) => {
                            const isDone = idx <= currentStage;
                            const isCurrent = idx === currentStage;
                            return (
                              <div
                                key={stg.id}
                                className={`stepper-node ${isDone ? 'done' : ''} ${isCurrent ? 'active' : ''}`}
                              >
                                <div className="node-circle">
                                  {isDone ? <Check size={11} strokeWidth={3} /> : idx + 1}
                                </div>
                                <span className="node-label">{stg.label}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="enquiry-timestamp">
                        <Clock size={12} />
                        <span>
                          {isHindi
                            ? `जमा किया: ${new Date(enq.createdAt).toLocaleDateString()}`
                            : `Submitted on ${new Date(enq.createdAt).toLocaleDateString()}`}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '32px 0' }}>
              <p>{isHindi ? 'आपने अभी तक कोई शिल्प पूछताछ नहीं भेजी है।' : "You haven't submitted any craft enquiries yet."}</p>
              <Link to="/explore" className="btn btn-outline btn-sm" style={{ marginTop: '12px' }}>
                {isHindi ? 'शिल्प ब्राउज़ करें और पूछताछ करें' : 'Browse Crafts & Enquire'}
              </Link>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .customer-dashboard-page {
          background-color: var(--color-bg-main);
          min-height: 85vh;
          padding: var(--space-8) 0 calc(var(--height-bottom-nav) + var(--safe-bottom) + 50px);
        }
        .dashboard-container {
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
        }
        .dashboard-welcome-banner {
          background-color: var(--color-bg-card);
          padding: var(--space-6);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
          justify-content: space-between;
          transition: background-color var(--transition-normal);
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
          overflow: hidden;
          flex-shrink: 0;
        }
        .dashboard-avatar-photo {
          width: 100%;
          height: 100%;
          object-fit: cover;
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
          flex-wrap: wrap;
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
          background-color: var(--color-bg-card);
          padding: var(--space-5);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          display: flex;
          align-items: center;
          gap: var(--space-4);
          transition: background-color var(--transition-normal);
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
          background-color: var(--color-bg-card);
          padding: var(--space-6);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          transition: background-color var(--transition-normal);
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
        /* 5-Stage Stepper Styles */
        .order-stepper-container {
          margin: 10px 0 12px 0;
          background-color: var(--color-bg-secondary);
          padding: 10px 14px;
          border-radius: var(--radius-md);
          border: 1px solid var(--color-border);
          overflow-x: auto;
        }
        .stepper-track-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: relative;
          min-width: 480px;
        }
        .stepper-track-bar::before {
          content: '';
          position: absolute;
          top: 12px;
          left: 15px;
          right: 15px;
          height: 2px;
          background: var(--color-border);
          z-index: 1;
        }
        .stepper-node {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }
        .node-circle {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background-color: var(--color-bg-card);
          border: 2px solid var(--color-border);
          color: var(--color-text-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.65rem;
          font-weight: 700;
          transition: all 0.2s ease;
        }
        .stepper-node.done .node-circle {
          background: #16A34A;
          border-color: #16A34A;
          color: #FFFFFF;
        }
        .stepper-node.active .node-circle {
          background: #D97706;
          border-color: #D97706;
          color: #FFFFFF;
          box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.2);
        }
        .node-label {
          font-size: 0.68rem;
          color: var(--color-text-muted);
          font-weight: 500;
          white-space: nowrap;
        }
        .stepper-node.done .node-label {
          color: #15803D;
          font-weight: 600;
        }
        .stepper-node.active .node-label {
          color: #B45309;
          font-weight: 700;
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
