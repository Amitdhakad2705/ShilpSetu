import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';
import {
  UserCog,
  MessageSquare,
  Heart,
  Clock,
  ArrowRight,
  ChevronRight,
  ShieldCheck,
  Store,
  Check,
  Sparkles,
  Phone,
  Users,
  LogOut,
  Shield,
  Pencil,
  Compass,
} from 'lucide-react';

const getTrackingStages = (isHindi) => [
  { id: 'sent', label: isHindi ? '1. भेजी गई' : '1. Sent' },
  { id: 'accepted', label: isHindi ? '2. स्वीकृत' : '2. Accepted' },
  { id: 'crafting', label: isHindi ? '3. निर्माण' : '3. Crafting' },
  { id: 'dispatched', label: isHindi ? '4. डिस्पैच' : '4. Dispatched' },
  { id: 'delivered', label: isHindi ? '5. प्राप्त' : '5. Delivered' },
];

const getStageIndex = (status) => {
  if (status === 'completed' || status === 'delivered') return 4;
  if (status === 'dispatched') return 3;
  if (status === 'crafting' || status === 'in_progress') return 2;
  if (status === 'accepted' || status === 'in_discussion' || status === 'quote_provided') return 1;
  return 0;
};

const CustomerDashboard = () => {
  const { user, logout, isArtisan, isAdmin } = useAuth();
  const { wishlistCount } = useWishlist();
  const { language } = useLanguage();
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

  const roleBadgeLabel = isAdmin
    ? isHindi ? 'एडमिन खाता' : 'Administrator'
    : isArtisan
    ? isHindi ? 'पंजीकृत शिल्पकार' : 'Verified Artisan'
    : isHindi ? 'सत्यापित ग्राहक' : 'Verified Buyer';

  return (
    <div className="customer-account-hub">
      <div className="container account-hub-container">
        {/* 1. Real E-Commerce Style Profile Identity Header */}
        <section className="account-identity-card card">
          <div className="identity-left">
            <div className="account-avatar-ring">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="account-avatar-img" />
              ) : (
                <span>{user?.name?.charAt(0).toUpperCase() || 'C'}</span>
              )}
            </div>
            <div className="identity-meta">
              <div className="identity-badge-row">
                <span className="verified-account-pill">
                  <ShieldCheck size={12} /> {roleBadgeLabel}
                </span>
              </div>
              <h1 className="account-user-name">{user?.name || (isHindi ? 'ग्राहक' : 'Valued Patron')}</h1>
              <p className="account-user-contact">
                {user?.email}
                {user?.phone ? ` • ${user.phone}` : ''}
              </p>
            </div>
          </div>

          <Link to="/profile" className="btn btn-outline btn-sm edit-profile-pill-btn">
            <Pencil size={14} />
            <span>{isHindi ? 'प्रोफ़ाइल संपादित करें' : 'Edit Profile'}</span>
          </Link>
        </section>

        {/* 2. Quick Action 2x2 Grid (Amazon / Flipkart Style) */}
        <section className="account-quick-grid">
          <Link to="/customer/enquiries" className="quick-tile card">
            <div className="tile-icon primary">
              <MessageSquare size={20} />
            </div>
            <div className="tile-text">
              <div className="tile-title-row">
                <span className="tile-title">{isHindi ? 'मेरी पूछताछ' : 'My Enquiries'}</span>
                <span className="tile-count-pill">{enquiries.length}</span>
              </div>
              <span className="tile-sub">{isHindi ? 'ऑर्डर और लाइव स्थिति ट्रैक करें' : 'Track orders & responses'}</span>
            </div>
          </Link>

          <Link to="/wishlist" className="quick-tile card">
            <div className="tile-icon gold">
              <Heart size={20} />
            </div>
            <div className="tile-text">
              <div className="tile-title-row">
                <span className="tile-title">{isHindi ? 'पसंदीदा सूची' : 'Saved Wishlist'}</span>
                <span className="tile-count-pill">{wishlistCount}</span>
              </div>
              <span className="tile-sub">{isHindi ? 'सहेजे गए हस्तनिर्मित शिल्प' : 'Shortlisted craft pieces'}</span>
            </div>
          </Link>

          <Link to="/custom-order" className="quick-tile card">
            <div className="tile-icon green">
              <Sparkles size={20} />
            </div>
            <div className="tile-text">
              <div className="tile-title-row">
                <span className="tile-title">{isHindi ? 'कस्टम ऑर्डर' : 'Custom Order'}</span>
              </div>
              <span className="tile-sub">{isHindi ? 'अपनी पसंद का शिल्प बनवाएं' : 'Commission bespoke work'}</span>
            </div>
          </Link>

          {isArtisan ? (
            <Link to="/artisan/dashboard" className="quick-tile card">
              <div className="tile-icon artisan">
                <Store size={20} />
              </div>
              <div className="tile-text">
                <div className="tile-title-row">
                  <span className="tile-title">{isHindi ? 'कारीगर स्टूडियो' : 'Artisan Studio'}</span>
                </div>
                <span className="tile-sub">{isHindi ? 'अपनी दुकान व उत्पाद संभालें' : 'Manage workshop & crafts'}</span>
              </div>
            </Link>
          ) : (
            <Link to="/explore" className="quick-tile card">
              <div className="tile-icon artisan">
                <Compass size={20} />
              </div>
              <div className="tile-text">
                <div className="tile-title-row">
                  <span className="tile-title">{isHindi ? 'शिल्प खोजें' : 'Explore Crafts'}</span>
                </div>
                <span className="tile-sub">{isHindi ? 'भारत के प्रामाणिक हस्तशिल्प' : 'Browse verified crafts'}</span>
              </div>
            </Link>
          )}
        </section>

        {/* 3. Main Split Grid: Recent Enquiries + Account Settings List */}
        <div className="account-split-layout">
          {/* Left / Top: Recent Enquiries & Live Tracker */}
          <section className="account-section-card card">
            <div className="section-head-flex">
              <div>
                <h2 className="section-heading">
                  {isHindi ? 'हालिया शिल्प पूछताछ व ऑर्डर्स' : 'Recent Enquiries & Orders'}
                </h2>
                <p className="section-sub">
                  {isHindi ? 'शिल्पकार कार्यशाला से सीधी प्रगति' : 'Live progress from verified master craftsmen'}
                </p>
              </div>
              <Link to="/customer/enquiries" className="view-all-link">
                <span>{isHindi ? 'सभी देखें' : 'View All'}</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '28px 0' }}>
                <div className="spinner" style={{ margin: '0 auto 8px' }} />
              </div>
            ) : enquiries.length > 0 ? (
              <div className="recent-enquiries-stack">
                {enquiries.slice(0, 3).map((enq) => {
                  const title =
                    enq.productId?.title ||
                    enq.productTitle ||
                    (isHindi ? 'कस्टम शिल्प ऑर्डर' : 'Custom Craft Commission');
                  const currentStage = getStageIndex(enq.status);

                  return (
                    <div key={enq._id} className="account-enquiry-row">
                      <div className="enq-row-top">
                        <h3 className="enq-row-title">{title}</h3>
                        <span
                          className={`enq-status-pill badge badge-${
                            enq.status === 'accepted' || enq.status === 'completed'
                              ? 'approved'
                              : enq.status === 'new'
                              ? 'pending'
                              : 'gold'
                          }`}
                        >
                          {enq.status.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>

                      <p className="enq-row-msg">"{enq.message}"</p>

                      <div className="compact-stepper-box">
                        <div className="compact-stepper-track">
                          {trackingStages.map((stg, idx) => {
                            const isDone = idx <= currentStage;
                            const isCurrent = idx === currentStage;
                            return (
                              <div
                                key={stg.id}
                                className={`compact-node ${isDone ? 'done' : ''} ${isCurrent ? 'active' : ''}`}
                              >
                                <div className="compact-dot">
                                  {isDone ? <Check size={10} strokeWidth={3} /> : idx + 1}
                                </div>
                                <span className="compact-label">{stg.label}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="enq-row-footer">
                        <span className="enq-date-meta">
                          <Clock size={12} /> {new Date(enq.createdAt).toLocaleDateString()}
                        </span>
                        <Link to="/customer/enquiries" className="track-detail-link">
                          {isHindi ? 'विवरण देखें' : 'Track Details'} <ChevronRight size={14} />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="empty-enq-box">
                <p>{isHindi ? 'आपने अभी तक कोई पूछताछ नहीं की है।' : "You haven't placed any craft enquiries yet."}</p>
                <Link to="/explore" className="btn btn-primary btn-sm">
                  {isHindi ? 'शिल्प खोजें' : 'Explore Crafts'}
                </Link>
              </div>
            )}
          </section>

          {/* Right / Bottom: Account Settings & Support Menu List */}
          <aside className="account-settings-col">
            <div className="account-menu-card card">
              <div className="menu-card-header">
                <h2 className="section-heading">
                  {isHindi ? 'खाता सेटिंग्स' : 'Account Settings'}
                </h2>
              </div>

              <div className="account-menu-list">
                <Link to="/profile" className="account-menu-row">
                  <div className="menu-row-left">
                    <div className="menu-row-icon"><UserCog size={18} /></div>
                    <div>
                      <span className="menu-row-title">{isHindi ? 'प्रोफ़ाइल प्रबंधित करें' : 'Manage Your Profile'}</span>
                      <span className="menu-row-desc">{isHindi ? 'डीपी, नाम, ईमेल, फ़ोन व पासवर्ड' : 'DP, Name, Email, Phone & Password'}</span>
                    </div>
                  </div>
                  <ChevronRight size={18} className="menu-chevron" />
                </Link>

                <Link to="/artisans" className="account-menu-row">
                  <div className="menu-row-left">
                    <div className="menu-row-icon"><Users size={18} /></div>
                    <div>
                      <span className="menu-row-title">{isHindi ? 'मुख्य शिल्पकार खोजें' : 'Verified Master Artisans'}</span>
                      <span className="menu-row-desc">{isHindi ? 'सीधे कारीगर कार्यशालाओं से जुड़ें' : 'Explore authentic craft studios'}</span>
                    </div>
                  </div>
                  <ChevronRight size={18} className="menu-chevron" />
                </Link>

                {isAdmin && (
                  <Link to="/admin/dashboard" className="account-menu-row">
                    <div className="menu-row-left">
                      <div className="menu-row-icon"><Shield size={18} /></div>
                      <div>
                        <span className="menu-row-title">{isHindi ? 'एडमिन कंसोल' : 'Admin Governance Panel'}</span>
                        <span className="menu-row-desc">{isHindi ? 'उपयोगकर्ता व उत्पाद प्रबंधन' : 'Platform moderation & users'}</span>
                      </div>
                    </div>
                    <ChevronRight size={18} className="menu-chevron" />
                  </Link>
                )}

                <Link to="/contact" className="account-menu-row">
                  <div className="menu-row-left">
                    <div className="menu-row-icon"><Phone size={18} /></div>
                    <div>
                      <span className="menu-row-title">{isHindi ? 'सहायता व समर्थन' : 'Help & Support'}</span>
                      <span className="menu-row-desc">{isHindi ? '24x7 कारीगर व ऑर्डर सहायता' : 'FAQs & buyer helpdesk'}</span>
                    </div>
                  </div>
                  <ChevronRight size={18} className="menu-chevron" />
                </Link>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="account-signout-btn card"
            >
              <LogOut size={18} />
              <span>{isHindi ? 'साइन आउट करें' : 'Sign Out'}</span>
            </button>
          </aside>
        </div>
      </div>

      <style>{`
        .customer-account-hub {
          background-color: var(--color-bg-main);
          min-height: 85vh;
          padding: var(--space-5) 0 calc(var(--height-bottom-nav) + var(--safe-bottom) + 40px);
        }
        .account-hub-container {
          display: flex;
          flex-direction: column;
          gap: var(--space-5);
          max-width: 1120px;
        }

        /* 1. Identity Card */
        .account-identity-card {
          background-color: var(--color-bg-card);
          padding: var(--space-5);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: var(--space-4);
          flex-wrap: wrap;
        }
        .identity-left {
          display: flex;
          align-items: center;
          gap: 14px;
          min-width: 0;
          flex: 1;
        }
        .account-avatar-ring {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: var(--color-primary);
          color: #FFFFFF;
          font-family: var(--font-heading);
          font-size: 1.5rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2.5px solid var(--color-gold);
          overflow: hidden;
          flex-shrink: 0;
        }
        .account-avatar-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .identity-meta {
          min-width: 0;
          flex: 1;
        }
        .identity-badge-row {
          margin-bottom: 4px;
        }
        .verified-account-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background-color: var(--color-green-light);
          color: var(--color-green);
          font-size: 0.7rem;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: var(--radius-full);
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }
        .account-user-name {
          font-family: var(--font-heading);
          font-size: clamp(1.3rem, 2.5vw, 1.7rem);
          color: var(--color-text-main);
          line-height: 1.15;
          margin-bottom: 2px;
        }
        .account-user-contact {
          font-size: 0.82rem;
          color: var(--color-text-muted);
          word-break: break-word;
        }
        .edit-profile-pill-btn {
          border-radius: var(--radius-full);
          flex-shrink: 0;
        }

        /* 2. Quick 2x2 Grid */
        .account-quick-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }
        @media (min-width: 900px) {
          .account-quick-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: var(--space-4);
          }
        }
        .quick-tile {
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: 14px;
          display: flex;
          align-items: flex-start;
          gap: 12px;
          text-decoration: none;
          transition: transform 0.15s ease, border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .quick-tile:hover {
          transform: translateY(-2px);
          border-color: var(--color-primary);
          box-shadow: var(--shadow-sm);
        }
        .tile-icon {
          width: 40px;
          height: 40px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .tile-icon.primary { background: var(--color-primary-50); color: var(--color-primary); }
        .tile-icon.gold { background: var(--color-gold-light); color: var(--color-gold-dark); }
        .tile-icon.green { background: var(--color-green-light); color: var(--color-green); }
        .tile-icon.artisan { background: rgba(140, 59, 36, 0.1); color: var(--color-primary-dark); }
        .tile-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
          flex: 1;
        }
        .tile-title-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
        }
        .tile-title {
          font-size: 0.92rem;
          font-weight: 700;
          color: var(--color-text-main);
          line-height: 1.2;
        }
        .tile-count-pill {
          background-color: var(--color-primary);
          color: #FFFFFF;
          font-size: 0.7rem;
          font-weight: 700;
          padding: 1px 7px;
          border-radius: var(--radius-full);
          flex-shrink: 0;
        }
        .tile-sub {
          font-size: 0.74rem;
          color: var(--color-text-muted);
          margin-top: 3px;
          line-height: 1.25;
        }

        /* 3. Split Layout (Orders Left + Settings Right) */
        .account-split-layout {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-5);
          align-items: start;
        }
        @media (min-width: 960px) {
          .account-split-layout {
            grid-template-columns: 1.45fr 1fr;
          }
        }
        .account-section-card {
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          padding: var(--space-5);
          min-width: 0;
        }
        .section-head-flex {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 12px;
          padding-bottom: var(--space-3);
          margin-bottom: var(--space-4);
          border-bottom: 1px solid var(--color-border);
        }
        .section-heading {
          font-family: var(--font-heading);
          font-size: 1.25rem;
          color: var(--color-text-main);
          margin: 0;
        }
        .section-sub {
          font-size: 0.8rem;
          color: var(--color-text-muted);
          margin-top: 2px;
        }
        .view-all-link {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 0.82rem;
          font-weight: 700;
          color: var(--color-primary);
          white-space: nowrap;
        }
        .recent-enquiries-stack {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .account-enquiry-row {
          background-color: var(--color-bg-main);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: 14px;
        }
        .enq-row-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 6px;
        }
        .enq-row-title {
          font-family: var(--font-body);
          font-size: 0.94rem;
          font-weight: 700;
          color: var(--color-text-main);
          line-height: 1.3;
          margin: 0;
        }
        .enq-status-pill {
          white-space: nowrap;
          flex-shrink: 0;
          font-size: 0.68rem !important;
        }
        .enq-row-msg {
          font-size: 0.82rem;
          color: var(--color-text-secondary);
          line-height: 1.45;
          margin-bottom: 10px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .compact-stepper-box {
          background-color: var(--color-bg-secondary);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: 10px 10px;
          overflow-x: auto;
          margin-bottom: 10px;
        }
        .compact-stepper-track {
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: relative;
          min-width: 390px;
        }
        .compact-stepper-track::before {
          content: '';
          position: absolute;
          top: 10px;
          left: 16px;
          right: 16px;
          height: 2px;
          background: var(--color-border);
          z-index: 1;
        }
        .compact-node {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }
        .compact-dot {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background-color: var(--color-bg-card);
          border: 2px solid var(--color-border);
          color: var(--color-text-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.6rem;
          font-weight: 700;
        }
        .compact-node.done .compact-dot {
          background: #16A34A;
          border-color: #16A34A;
          color: #FFFFFF;
        }
        .compact-node.active .compact-dot {
          background: #D97706;
          border-color: #D97706;
          color: #FFFFFF;
          box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.2);
        }
        .compact-label {
          font-size: 0.65rem;
          color: var(--color-text-muted);
          white-space: nowrap;
        }
        .compact-node.done .compact-label { color: #15803D; font-weight: 600; }
        .compact-node.active .compact-label { color: #B45309; font-weight: 700; }
        .enq-row-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.75rem;
        }
        .enq-date-meta {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          color: var(--color-text-muted);
        }
        .track-detail-link {
          display: inline-flex;
          align-items: center;
          gap: 2px;
          color: var(--color-primary);
          font-weight: 700;
          text-decoration: none;
        }
        .empty-enq-box {
          text-align: center;
          padding: 28px 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        /* Account Settings Column */
        .account-settings-col {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        .account-menu-card {
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          overflow: hidden;
        }
        .menu-card-header {
          padding: 16px 18px 12px;
          border-bottom: 1px solid var(--color-border);
        }
        .account-menu-list {
          display: flex;
          flex-direction: column;
        }
        .account-menu-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 14px 18px;
          text-decoration: none;
          border-bottom: 1px solid var(--color-border-subtle);
          transition: background-color var(--transition-fast);
        }
        .account-menu-row:last-child {
          border-bottom: none;
        }
        .account-menu-row:hover {
          background-color: var(--color-bg-secondary);
        }
        .menu-row-left {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }
        .menu-row-icon {
          width: 36px;
          height: 36px;
          border-radius: var(--radius-md);
          background-color: var(--color-bg-secondary);
          color: var(--color-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .menu-row-title {
          display: block;
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--color-text-main);
        }
        .menu-row-desc {
          display: block;
          font-size: 0.74rem;
          color: var(--color-text-muted);
        }
        .menu-chevron {
          color: var(--color-text-muted);
          flex-shrink: 0;
        }
        .account-signout-btn {
          width: 100%;
          background-color: var(--color-bg-card);
          border: 1px solid rgba(211, 47, 47, 0.25);
          border-radius: var(--radius-lg);
          padding: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: #D32F2F;
          font-size: 0.92rem;
          font-weight: 700;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }
        .account-signout-btn:hover {
          background-color: rgba(211, 47, 47, 0.06);
        }
      `}</style>
    </div>
  );
};

export default CustomerDashboard;
