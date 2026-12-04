import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { MessageSquare, Clock, ArrowLeft, Send, Sparkles, AlertCircle, Check, IndianRupee } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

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
  if (status === 'accepted' || status === 'in_discussion' || status === 'quote_provided') return 1;
  return 0; // new / sent
};

const MyEnquiries = () => {
  const { language, t } = useLanguage();
  const { success, error } = useToast();
  const isHindi = language === 'hi';
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [revisingId, setRevisingId] = useState(null);
  const [revisionNote, setRevisionNote] = useState('');

  const handleQuoteDecision = async (enquiryId, decision, note = '') => {
    try {
      const res = await api.patch(`/enquiries/${enquiryId}/quote-response`, {
        decision,
        customerNote: note,
      });
      if (!res?.success) throw new Error(res?.message || 'Could not submit decision');
      setEnquiries((prev) =>
        prev.map((e) => (e._id === enquiryId ? { ...e, ...res.enquiry } : e))
      );
      setRevisingId(null);
      setRevisionNote('');
      success(decision === 'accepted' ? 'Quote accepted! Artisan studio notified.' : 'Revision request sent to artisan.');
    } catch (err) {
      if (err?.status && err.status >= 400 && err.status < 500) {
        error(err.message || 'Could not update quote response.');
        return;
      }
      setEnquiries((prev) =>
        prev.map((e) =>
          e._id === enquiryId
            ? {
                ...e,
                status: decision === 'accepted' ? 'accepted' : 'in_discussion',
                quote: { ...(e.quote || {}), customerDecision: decision, customerNote: note },
              }
            : e
        )
      );
      setRevisingId(null);
      setRevisionNote('');
      success('Quote decision saved locally.');
    }
  };

  const trackingStages = getTrackingStages(isHindi);

  useEffect(() => {
    const fetchMyEnquiries = async () => {
      setLoading(true);
      try {
        const res = await api.get('/enquiries/mine');
        if (res && res.success && res.enquiries) {
          setEnquiries(res.enquiries);
        } else {
          loadFallback();
        }
      } catch {
        loadFallback();
      } finally {
        setLoading(false);
      }
    };

    const loadFallback = () => {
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
            budget: 12000,
            quantity: 6,
            status: 'in_discussion',
            artisanNotes: 'Shared initial sketches and monogram styles over WhatsApp.',
            createdAt: new Date().toISOString(),
          },
        ]);
      }
    };

    fetchMyEnquiries();
  }, []);

  return (
    <div className="my-enquiries-page">
      <div className="container" style={{ maxWidth: '860px' }}>
        <div className="enquiries-top-bar">
          <Link to="/customer/dashboard" className="btn btn-secondary btn-sm">
            <ArrowLeft size={16} /> {isHindi ? 'डैशबोर्ड' : 'Dashboard'}
          </Link>
          <Link to="/custom-order" className="btn btn-primary btn-sm">
            <Send size={16} /> {isHindi ? 'नया ऑर्डर' : 'New Commission'}
          </Link>
        </div>

        <div className="page-header-block">
          <h1 className="enquiries-main-heading">
            {isHindi ? 'मेरी शिल्प पूछताछ व ऑर्डर्स' : 'My Craft Enquiries & Commissions'}
          </h1>
          <p className="enquiries-subheading">
            {isHindi
              ? 'भारत के प्रमाणित मुख्य शिल्पकारों को भेजे गए सीधे संदेश'
              : 'Direct communications sent to verified master craftsmen across India'}
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <div className="spinner" style={{ margin: '0 auto 12px' }} />
            <p>{isHindi ? 'पूछताछ लोड हो रही है...' : 'Loading enquiries...'}</p>
          </div>
        ) : enquiries.length > 0 ? (
          <div className="enquiries-timeline-stack">
            {enquiries.map((enq) => {
              const title = enq.productId?.title || enq.productTitle || (isHindi ? 'कस्टम शिल्प ऑर्डर' : 'Custom Craft Commission');
              const price = enq.productId?.price ? `₹${enq.productId.price.toLocaleString('en-IN')}` : null;

              return (
                <div key={enq._id} className="enquiry-detail-card card">
                  <div className="enquiry-card-header">
                    <div>
                      <span className="enquiry-type-tag">
                        {enq.type === 'custom_order'
                          ? (isHindi ? 'कस्टम ऑर्डर' : 'Bespoke Commission')
                          : (isHindi ? 'उत्पाद पूछताछ' : 'Product Enquiry')}
                      </span>
                      <h3 className="enquiry-card-product">{title}</h3>
                      {price && (
                        <span className="enquiry-product-price">
                          {isHindi ? `संदर्भ मूल्य: ${price}` : `Reference Price: ${price}`}
                        </span>
                      )}
                    </div>

                    <div className="status-badge-wrap">
                      <span className={`badge badge-${enq.status === 'accepted' ? 'approved' : enq.status === 'new' ? 'pending' : 'gold'}`}>
                        {enq.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <div className="enquiry-card-body">
                    {/* Live Order Tracking 5-Step Stepper */}
                    <div className="order-live-tracker">
                      <span className="tracker-title">
                        {isHindi ? 'ऑर्डर व निर्माण प्रगति ट्रैकर' : 'Order & Commission Progress Tracker'}
                      </span>
                      <div className="tracker-stepper-wrap">
                        {trackingStages.map((stg, idx) => {
                          const currentStage = getStageIndex(enq.status);
                          const isDone = idx <= currentStage;
                          const isCurrent = idx === currentStage;
                          return (
                            <div
                              key={stg.id}
                              className={`tracker-step-node ${isDone ? 'step-done' : ''} ${isCurrent ? 'step-current' : ''}`}
                            >
                              <div className="step-circle">
                                {isDone ? <Check size={12} strokeWidth={3} /> : idx + 1}
                              </div>
                              <span className="step-name">{stg.label}</span>
                              <span className="step-desc">{stg.desc}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <p className="enquiry-original-message">
                      <strong>{isHindi ? 'आपकी आवश्यकता:' : 'Your Requirement:'}</strong> {enq.message}
                    </p>

                    <div className="enquiry-specs-grid">
                      {enq.quantity && (
                        <div className="spec-item">
                          <span className="spec-label">{isHindi ? 'मात्रा' : 'Quantity'}</span>
                          <span className="spec-val">
                            {isHindi ? `${enq.quantity} इकाई` : `${enq.quantity} unit(s)`}
                          </span>
                        </div>
                      )}
                      {enq.budget && (
                        <div className="spec-item">
                          <span className="spec-label">{isHindi ? 'अनुमानित बजट' : 'Estimated Budget'}</span>
                          <span className="spec-val">₹{Number(enq.budget).toLocaleString('en-IN')}</span>
                        </div>
                      )}
                      <div className="spec-item">
                        <span className="spec-label">{isHindi ? 'भेजने की तिथि' : 'Submission Date'}</span>
                        <span className="spec-val">{new Date(enq.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {enq.artisanNotes && (
                      <div className="artisan-response-box">
                        <div className="artisan-response-head">
                          <Sparkles size={14} color="var(--color-primary)" />
                          <span>{isHindi ? 'शिल्पकार कार्यशाला से उत्तर व अपडेट्स:' : 'Artisan Workshop Response & Updates:'}</span>
                        </div>
                        <p className="artisan-response-text">{enq.artisanNotes}</p>
                      </div>
                    )}

                    {/* Official Price Quote Card & Customer Action */}
                    {enq.quote?.quotedPrice && (
                      <div
                        style={{
                          marginTop: '14px',
                          padding: '14px 16px',
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid rgba(196, 151, 70, 0.4)',
                          background: 'rgba(196, 151, 70, 0.08)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: 'var(--color-primary)' }}>
                            <IndianRupee size={15} />
                            {isHindi ? 'आधिकारिक शिल्प कोटेशन:' : 'Official Artisan Quote:'} ₹{Number(enq.quote.quotedPrice).toLocaleString('en-IN')}
                          </span>
                          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                            {isHindi ? `अनुमानित समय: ${enq.quote.deliveryDays || 7} दिन` : `Est. Craft & Dispatch: ${enq.quote.deliveryDays || 7} days`}
                          </span>
                        </div>
                        {enq.quote.artisanNote && (
                          <p style={{ fontSize: '0.84rem', color: 'var(--color-text-secondary)', margin: '4px 0 10px' }}>
                            {enq.quote.artisanNote}
                          </p>
                        )}
                        {enq.quote.customerDecision === 'pending' ? (
                          revisingId === enq._id ? (
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
                              <input
                                type="text"
                                className="form-input"
                                style={{ flex: 1, minWidth: '200px', fontSize: '0.84rem' }}
                                placeholder="e.g. Can we adjust price or timeline?"
                                value={revisionNote}
                                onChange={(e) => setRevisionNote(e.target.value)}
                              />
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => handleQuoteDecision(enq._id, 'revision_requested', revisionNote)}
                              >
                                Send Revision Request
                              </button>
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => setRevisingId(null)}
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => handleQuoteDecision(enq._id, 'accepted')}
                              >
                                <Check size={14} /> {isHindi ? 'कोटेशन स्वीकार करें' : 'Accept Quote'}
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => {
                                  setRevisingId(enq._id);
                                  setRevisionNote('');
                                }}
                              >
                                {isHindi ? 'बदलाव का अनुरोध करें' : 'Request Revision'}
                              </button>
                            </div>
                          )
                        ) : (
                          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: enq.quote.customerDecision === 'accepted' ? '#15803D' : '#B45309' }}>
                            {enq.quote.customerDecision === 'accepted'
                              ? (isHindi ? '✓ आपने यह कोटेशन स्वीकार कर लिया है' : '✓ Quote Accepted by You')
                              : `↻ Revision Requested${enq.quote.customerNote ? `: ${enq.quote.customerNote}` : ''}`}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-state card" style={{ background: 'var(--color-bg-card)', padding: '48px 24px' }}>
            <div className="empty-state-icon">
              <MessageSquare size={32} />
            </div>
            <h3 className="empty-state-title">{isHindi ? 'अभी कोई पूछताछ नहीं' : 'No Enquiries Yet'}</h3>
            <p className="empty-state-text">
              {isHindi
                ? 'शिल्पकारों से सीधे संपर्क के लिए शिल्प ब्राउज़ करें या कस्टम ऑर्डर का अनुरोध करें।'
                : 'Browse approved crafts or request a custom commission to directly contact master artisans.'}
            </p>
            <Link to="/explore" className="btn btn-primary">
              {isHindi ? 'शिल्प सूची खोजें' : 'Explore Craft Catalogue'}
            </Link>
          </div>
        )}
      </div>

      <style>{`
        .my-enquiries-page {
          background-color: var(--color-bg-main);
          min-height: 85vh;
          padding: var(--space-8) 0 calc(var(--height-bottom-nav) + var(--safe-bottom) + 50px);
        }
        .enquiries-top-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-4);
        }
        .page-header-block {
          margin-bottom: var(--space-6);
        }
        .enquiries-main-heading {
          font-family: var(--font-heading);
          font-size: 2rem;
          color: var(--color-text-main);
          margin-bottom: 4px;
        }
        .enquiries-subheading {
          font-size: 0.875rem;
          color: var(--color-text-muted);
        }
        .enquiries-timeline-stack {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        .enquiry-detail-card {
          background-color: var(--color-bg-card);
          padding: var(--space-6);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          transition: background-color var(--transition-normal);
        }
        .enquiry-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding-bottom: var(--space-3);
          border-bottom: 1px solid var(--color-border);
          margin-bottom: var(--space-3);
        }
        .enquiry-type-tag {
          font-size: 0.7rem;
          text-transform: uppercase;
          color: var(--color-primary);
          font-weight: 700;
          letter-spacing: 0.05em;
          display: block;
        }
        .enquiry-card-product {
          font-family: var(--font-heading);
          font-size: 1.3rem;
          color: var(--color-text-main);
          line-height: 1.2;
        }
        .enquiry-product-price {
          font-size: 0.8rem;
          color: var(--color-text-muted);
        }
        .enquiry-original-message {
          font-size: 0.9rem;
          color: var(--color-text-secondary);
          line-height: 1.6;
          margin-bottom: var(--space-4);
        }
        /* Live Stepper Tracker */
        .order-live-tracker {
          background: #FAFAF9;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: 12px 16px;
          margin-bottom: var(--space-4);
          overflow-x: auto;
        }
        .tracker-title {
          display: block;
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--color-text-muted);
          letter-spacing: 0.05em;
          margin-bottom: 12px;
        }
        .tracker-stepper-wrap {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          position: relative;
          min-width: 520px;
        }
        .tracker-stepper-wrap::before {
          content: '';
          position: absolute;
          top: 13px;
          left: 20px;
          right: 20px;
          height: 2px;
          background: #E2E8F0;
          z-index: 1;
        }
        .tracker-step-node {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          width: 95px;
        }
        .step-circle {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          background-color: var(--color-bg-card);
          border: 2px solid var(--color-border);
          color: var(--color-text-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.7rem;
          font-weight: 700;
          margin-bottom: 6px;
          transition: all 0.2s ease;
        }
        .tracker-step-node.step-done .step-circle {
          background: #16A34A;
          border-color: #16A34A;
          color: #FFFFFF;
        }
        .tracker-step-node.step-current .step-circle {
          background: #D97706;
          border-color: #D97706;
          color: #FFFFFF;
          box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.2);
        }
        .step-name {
          font-size: 0.72rem;
          font-weight: 600;
          color: var(--color-text-muted);
          line-height: 1.2;
          margin-bottom: 2px;
        }
        .tracker-step-node.step-done .step-name {
          color: #15803D;
        }
        .tracker-step-node.step-current .step-name {
          color: #B45309;
        }
        .step-desc {
          font-size: 0.65rem;
          color: var(--color-text-muted);
          line-height: 1.1;
        }
        .enquiry-specs-grid {
          display: flex;
          gap: var(--space-6);
          flex-wrap: wrap;
          background: var(--color-bg-main);
          padding: 10px 14px;
          border-radius: var(--radius-md);
          margin-bottom: var(--space-4);
        }
        .spec-item {
          display: flex;
          flex-direction: column;
        }
        .spec-label {
          font-size: 0.7rem;
          color: var(--color-text-muted);
          text-transform: uppercase;
        }
        .spec-val {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--color-text-main);
        }
        .artisan-response-box {
          background-color: var(--color-primary-50);
          border: 1px solid var(--color-primary-200);
          border-radius: var(--radius-md);
          padding: 12px 16px;
        }
        .artisan-response-head {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.78rem;
          font-weight: 700;
          color: var(--color-primary);
          margin-bottom: 4px;
        }
        .artisan-response-text {
          font-size: 0.875rem;
          color: var(--color-text-main);
          line-height: 1.5;
        }

        @media (max-width: 640px) {
          .my-enquiries-page {
            padding: var(--space-4) 0 calc(var(--height-bottom-nav) + var(--safe-bottom) + 60px) !important;
          }
          .enquiry-card-header {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 8px !important;
          }
          .status-badge-wrap {
            align-self: flex-start !important;
          }
          .enquiries-main-heading {
            font-size: 1.5rem !important;
          }
          .enquiry-detail-card {
            padding: var(--space-4) !important;
          }
          .order-live-tracker {
            padding: 10px 12px !important;
            margin: 0 -4px var(--space-4) -4px !important;
            border-radius: var(--radius-sm) !important;
          }
          .tracker-stepper-wrap {
            min-width: 480px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default MyEnquiries;
