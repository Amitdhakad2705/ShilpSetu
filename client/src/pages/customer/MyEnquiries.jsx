import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { MessageSquare, Clock, ArrowLeft, Send, Sparkles, AlertCircle } from 'lucide-react';

const MyEnquiries = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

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
            <ArrowLeft size={16} /> Dashboard
          </Link>
          <Link to="/custom-order" className="btn btn-primary btn-sm">
            <Send size={16} /> New Commission
          </Link>
        </div>

        <div className="page-header-block">
          <h1 className="enquiries-main-heading">My Craft Enquiries & Commissions</h1>
          <p className="enquiries-subheading">
            Direct communications sent to verified master craftsmen across India
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <div className="spinner" style={{ margin: '0 auto 12px' }} />
            <p>Loading enquiries...</p>
          </div>
        ) : enquiries.length > 0 ? (
          <div className="enquiries-timeline-stack">
            {enquiries.map((enq) => {
              const title = enq.productId?.title || enq.productTitle || 'Custom Craft Commission';
              const price = enq.productId?.price ? `₹${enq.productId.price.toLocaleString('en-IN')}` : null;

              return (
                <div key={enq._id} className="enquiry-detail-card card">
                  <div className="enquiry-card-header">
                    <div>
                      <span className="enquiry-type-tag">
                        {enq.type === 'custom_order' ? 'Bespoke Commission' : 'Product Enquiry'}
                      </span>
                      <h3 className="enquiry-card-product">{title}</h3>
                      {price && <span className="enquiry-product-price">Reference Price: {price}</span>}
                    </div>

                    <div className="status-badge-wrap">
                      <span className={`badge badge-${enq.status === 'accepted' ? 'approved' : enq.status === 'new' ? 'pending' : 'gold'}`}>
                        {enq.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <div className="enquiry-card-body">
                    <p className="enquiry-original-message">
                      <strong>Your Requirement:</strong> {enq.message}
                    </p>

                    <div className="enquiry-specs-grid">
                      {enq.quantity && (
                        <div className="spec-item">
                          <span className="spec-label">Quantity</span>
                          <span className="spec-val">{enq.quantity} unit(s)</span>
                        </div>
                      )}
                      {enq.budget && (
                        <div className="spec-item">
                          <span className="spec-label">Estimated Budget</span>
                          <span className="spec-val">₹{Number(enq.budget).toLocaleString('en-IN')}</span>
                        </div>
                      )}
                      <div className="spec-item">
                        <span className="spec-label">Submission Date</span>
                        <span className="spec-val">{new Date(enq.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {enq.artisanNotes && (
                      <div className="artisan-response-box">
                        <div className="artisan-response-head">
                          <Sparkles size={14} color="var(--color-primary)" />
                          <span>Artisan Workshop Response & Updates:</span>
                        </div>
                        <p className="artisan-response-text">{enq.artisanNotes}</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-state card" style={{ background: '#FFFFFF', padding: '48px 24px' }}>
            <div className="empty-state-icon">
              <MessageSquare size={32} />
            </div>
            <h3 className="empty-state-title">No Enquiries Yet</h3>
            <p className="empty-state-text">
              Browse approved crafts or request a custom commission to directly contact master artisans.
            </p>
            <Link to="/explore" className="btn btn-primary">
              Explore Craft Catalogue
            </Link>
          </div>
        )}
      </div>

      <style>{`
        .my-enquiries-page {
          background-color: var(--color-bg-main);
          min-height: 80vh;
          padding: var(--space-8) 0 var(--space-16);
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
          background: #FFFFFF;
          padding: var(--space-6);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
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
      `}</style>
    </div>
  );
};

export default MyEnquiries;
