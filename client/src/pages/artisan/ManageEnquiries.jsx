import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { MessageSquare, Phone, MessageCircle, Clock, CheckCircle2, ChevronRight, Send, AlertCircle, IndianRupee } from 'lucide-react';

const ManageEnquiries = () => {
  const { user } = useAuth();
  const { success, error } = useToast();
  const [enquiries, setEnquiries] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [loading, setLoading] = useState(true);

  // Status updating state
  const [updatingId, setUpdatingId] = useState(null);
  const [notesInput, setNotesInput] = useState('');
  const [newStatus, setNewStatus] = useState('in_discussion');

  // Official Quote drawer state
  const [quotingId, setQuotingId] = useState(null);
  const [quotePrice, setQuotePrice] = useState('');
  const [quoteDays, setQuoteDays] = useState('10');
  const [quoteNote, setQuoteNote] = useState('');

  useEffect(() => {
    fetchReceivedEnquiries();
  }, [user]);

  const fetchReceivedEnquiries = async () => {
    setLoading(true);
    try {
      const res = await api.get('/enquiries/received');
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
    setEnquiries([
      {
        _id: 'rec_enq_1',
        customerName: 'Ananya Verma',
        customerPhone: '+919988776655',
        type: 'product_enquiry',
        productTitle: 'Jaipur Hand-Painted Cobalt Blue Pottery Plate',
        message: 'Namaste Ji! We are organizing a traditional family wedding dinner in Delhi. Could we commission 6 of these plates customized with gold calligraphy initials on the reverse?',
        budget: 12000,
        quantity: 6,
        status: 'new',
        createdAt: new Date().toISOString(),
      },
      {
        _id: 'rec_enq_2',
        customerName: 'Rajesh Kulkarni',
        customerPhone: '+919820123456',
        type: 'custom_order',
        productTitle: 'Bespoke Blue Pottery Nameplate',
        message: 'Looking for a blue pottery house nameplate with Rajasthani floral border (18 x 8 inches). What is the delivery time?',
        budget: 3500,
        quantity: 1,
        status: 'in_discussion',
        artisanNotes: 'Requested house name spelling in Devanagari script.',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
    ]);
  };

  const handleUpdateStatus = async (enquiryId) => {
    try {
      await api.patch(`/enquiries/${enquiryId}/status`, {
        status: newStatus,
        artisanNotes: notesInput,
      });

      success('Enquiry status updated successfully.');
      setEnquiries((prev) =>
        prev.map((e) =>
          e._id === enquiryId
            ? { ...e, status: newStatus, artisanNotes: notesInput }
            : e
        )
      );
      setUpdatingId(null);
    } catch {
      // Local fallback
      setEnquiries((prev) =>
        prev.map((e) =>
          e._id === enquiryId
            ? { ...e, status: newStatus, artisanNotes: notesInput }
            : e
        )
      );
      success('Status updated locally.');
      setUpdatingId(null);
    }
  };

  const handleSendQuote = async (enquiryId) => {
    if (!quotePrice || Number(quotePrice) <= 0) {
      error('Please enter a valid quoted price in INR.');
      return;
    }
    const payload = {
      quotedPrice: Number(quotePrice),
      deliveryDays: Number(quoteDays) || 7,
      artisanNote: quoteNote.trim(),
    };
    try {
      const res = await api.patch(`/enquiries/${enquiryId}/quote`, payload);
      if (!res?.success) throw new Error(res?.message || 'Quote send failed');
      setEnquiries((prev) => prev.map((e) => (e._id === enquiryId ? res.enquiry : e)));
      success('Official quote sent to customer!');
      setQuotingId(null);
    } catch (err) {
      if (err?.status && err.status >= 400 && err.status < 500) {
        error(err.message || 'Could not send quote.');
        return;
      }
      setEnquiries((prev) =>
        prev.map((e) =>
          e._id === enquiryId
            ? {
                ...e,
                status: 'quote_provided',
                artisanNotes: payload.artisanNote || e.artisanNotes,
                quote: { ...payload, customerDecision: 'pending', quotedAt: new Date().toISOString() },
              }
            : e
        )
      );
      success('Official quote saved locally.');
      setQuotingId(null);
    }
  };

  const filteredEnquiries =
    selectedStatus === 'All'
      ? enquiries
      : enquiries.filter((e) => e.status === selectedStatus);

  return (
    <div className="manage-enquiries-page">
      <div className="page-header-flex">
        <div>
          <h1 className="artisan-page-title">Received Customer Enquiries</h1>
          <p className="artisan-page-sub">
            Respond to prospective patrons, share quotes, and coordinate custom orders.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="status-filter-pills">
          {['All', 'new', 'in_discussion', 'quote_provided', 'accepted', 'completed'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setSelectedStatus(st)}
              className={`filter-pill-btn ${selectedStatus === st ? 'active' : ''}`}
            >
              {st.replace('_', ' ').toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div className="spinner" style={{ margin: '0 auto 12px' }} />
          <p>Loading received enquiries...</p>
        </div>
      ) : filteredEnquiries.length > 0 ? (
        <div className="enquiries-stack">
          {filteredEnquiries.map((enq) => {
            const customerName = enq.customerId?.name || enq.customerName || 'Customer';
            const phone = enq.customerPhone || enq.customerId?.phone || '';
            const cleanPhone = phone.replace(/[^0-9]/g, '');
            const whatsappUrl = cleanPhone ? `https://wa.me/${cleanPhone}` : null;
            const craftTitle = enq.productId?.title || enq.productTitle || 'Custom Craft Commission';

            return (
              <div key={enq._id} className="artisan-enquiry-card card">
                <div className="enquiry-card-top">
                  <div>
                    <span className="enq-type-label">{enq.type?.replace('_', ' ').toUpperCase()}</span>
                    <h3 className="enq-craft-heading">{craftTitle}</h3>
                    <p className="buyer-credential-line">
                      From: <strong>{customerName}</strong>
                      {phone && <span className="buyer-phone-chip"> • {phone}</span>}
                    </p>
                  </div>

                  <div className="enquiry-card-status-col">
                    <span className={`badge badge-${enq.status === 'accepted' ? 'approved' : enq.status === 'new' ? 'pending' : 'gold'}`}>
                      {enq.status.replace('_', ' ').toUpperCase()}
                    </span>
                    <span className="enq-date-text">{new Date(enq.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="enquiry-card-mid">
                  <div className="buyer-message-box">
                    <p className="message-content">"{enq.message}"</p>
                  </div>

                  <div className="enquiry-details-chips">
                    {enq.quantity && <span className="chip">Qty: {enq.quantity}</span>}
                    {enq.budget && <span className="chip">Target Budget: ₹{Number(enq.budget).toLocaleString('en-IN')}</span>}
                  </div>

                  {enq.artisanNotes && (
                    <div className="current-notes-display">
                      <span className="notes-label">Your Last Studio Note:</span>
                      <p className="notes-text">{enq.artisanNotes}</p>
                    </div>
                  )}

                  {enq.quote?.quotedPrice && (
                    <div
                      style={{
                        marginTop: '10px',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid rgba(196, 151, 70, 0.35)',
                        background: 'rgba(196, 151, 70, 0.08)',
                        fontSize: '0.84rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                        <strong>
                          Official Quote Sent: ₹{Number(enq.quote.quotedPrice).toLocaleString('en-IN')} ({enq.quote.deliveryDays || 7} days)
                        </strong>
                        <span
                          style={{
                            fontWeight: 700,
                            color:
                              enq.quote.customerDecision === 'accepted'
                                ? '#15803D'
                                : enq.quote.customerDecision === 'revision_requested'
                                ? '#B45309'
                                : 'var(--color-primary)',
                          }}
                        >
                          {enq.quote.customerDecision === 'accepted'
                            ? '✓ Accepted by Customer'
                            : enq.quote.customerDecision === 'revision_requested'
                            ? `↻ Revision Requested${enq.quote.customerNote ? `: ${enq.quote.customerNote}` : ''}`
                            : '⏳ Awaiting Customer Response'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="enquiry-card-bottom-actions">
                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm whatsapp-quick-btn"
                    >
                      <MessageCircle size={15} color="#25D366" /> WhatsApp Buyer
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setUpdatingId(null);
                      setQuotingId(enq._id);
                      setQuotePrice(enq.quote?.quotedPrice || enq.budget || '');
                      setQuoteDays(enq.quote?.deliveryDays || 10);
                      setQuoteNote(enq.quote?.artisanNote || '');
                    }}
                    className="btn btn-primary btn-sm"
                  >
                    <IndianRupee size={14} /> Send Official Quote
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setQuotingId(null);
                      setUpdatingId(enq._id);
                      setNewStatus(enq.status);
                      setNotesInput(enq.artisanNotes || '');
                    }}
                    className="btn btn-outline btn-sm"
                  >
                    Update Status & Note
                  </button>
                </div>

                {/* Inline Official Quote Form */}
                {quotingId === enq._id && (
                  <div className="inline-update-panel">
                    <h4 className="panel-title">Send Official Price & Delivery Quote</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '10px' }}>
                      <div className="form-group">
                        <label className="form-label">Quoted Price (₹)</label>
                        <input
                          type="number"
                          min="1"
                          className="form-input"
                          placeholder="e.g. 4500"
                          value={quotePrice}
                          onChange={(e) => setQuotePrice(e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Craft & Dispatch Days</label>
                        <input
                          type="number"
                          min="1"
                          max="180"
                          className="form-input"
                          value={quoteDays}
                          onChange={(e) => setQuoteDays(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Quote Inclusions / Note</label>
                      <textarea
                        rows="2"
                        className="form-textarea"
                        placeholder="Includes custom glazing, gift crate, and insured courier..."
                        value={quoteNote}
                        onChange={(e) => setQuoteNote(e.target.value)}
                      />
                    </div>
                    <div className="panel-actions">
                      <button type="button" onClick={() => setQuotingId(null)} className="btn btn-secondary btn-sm">
                        Cancel
                      </button>
                      <button type="button" onClick={() => handleSendQuote(enq._id)} className="btn btn-primary btn-sm">
                        <Send size={13} /> Send Quote to Customer
                      </button>
                    </div>
                  </div>
                )}

                {/* Inline Status Update Form Modal/Drawer */}
                {updatingId === enq._id && (
                  <div className="inline-update-panel">
                    <h4 className="panel-title">Update Enquiry Status</h4>
                    <div className="form-group">
                      <label className="form-label">Workflow Status</label>
                      <select
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                        className="form-select"
                      >
                        <option value="in_discussion">In Discussion</option>
                        <option value="quote_provided">Quote Provided</option>
                        <option value="accepted">Accepted / Commenced</option>
                        <option value="declined">Declined</option>
                        <option value="completed">Completed & Dispatched</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Studio Notes / Quote Details</label>
                      <textarea
                        rows="3"
                        placeholder="e.g. Quoted ₹12,000 for 6 customized plates. Lead time 14 days."
                        value={notesInput}
                        onChange={(e) => setNotesInput(e.target.value)}
                        className="form-textarea"
                      />
                    </div>

                    <div className="panel-actions">
                      <button
                        type="button"
                        onClick={() => setUpdatingId(null)}
                        className="btn btn-secondary btn-sm"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(enq._id)}
                        className="btn btn-primary btn-sm"
                      >
                        Save Status
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-state card" style={{ background: 'var(--color-bg-card)', padding: '60px 24px' }}>
          <div className="empty-state-icon">
            <MessageSquare size={32} />
          </div>
          <h3 className="empty-state-title">No Enquiries Found</h3>
          <p className="empty-state-text">
            No received enquiries currently match this status filter.
          </p>
        </div>
      )}

      <style>{`
        .manage-enquiries-page {
          display: flex;
          flex-direction: column;
        }
        .page-header-flex {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: var(--space-6);
          flex-wrap: wrap;
          gap: var(--space-4);
        }
        .artisan-page-title {
          font-family: var(--font-heading);
          font-size: 2rem;
          color: var(--color-text-main);
        }
        .artisan-page-sub {
          font-size: 0.85rem;
          color: var(--color-text-muted);
        }
        .status-filter-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .filter-pill-btn {
          background-color: var(--color-bg-secondary);
          border: 1px solid var(--color-border);
          color: var(--color-text-secondary);
          padding: 4px 10px;
          border-radius: var(--radius-full);
          font-size: 0.72rem;
          font-weight: 600;
          cursor: pointer;
        }
        .filter-pill-btn.active {
          background-color: var(--color-primary);
          color: #FFFFFF;
          border-color: var(--color-primary);
        }
        .enquiries-stack {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        .artisan-enquiry-card {
          background-color: var(--color-bg-card);
          padding: var(--space-6);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          transition: background-color var(--transition-normal);
        }
        .enquiry-card-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding-bottom: var(--space-3);
          border-bottom: 1px solid var(--color-border-subtle);
          margin-bottom: var(--space-3);
        }
        .enq-type-label {
          font-size: 0.68rem;
          text-transform: uppercase;
          color: var(--color-primary);
          font-weight: 700;
          letter-spacing: 0.05em;
          display: block;
        }
        .enq-craft-heading {
          font-family: var(--font-heading);
          font-size: 1.3rem;
          color: var(--color-text-main);
          line-height: 1.2;
        }
        .buyer-credential-line {
          font-size: 0.85rem;
          color: var(--color-text-secondary);
        }
        .buyer-phone-chip {
          color: var(--color-text-muted);
        }
        .enquiry-card-status-col {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 4px;
        }
        .enq-date-text {
          font-size: 0.72rem;
          color: var(--color-text-muted);
        }
        .buyer-message-box {
          background: var(--color-bg-main);
          padding: 12px 14px;
          border-radius: var(--radius-md);
          margin-bottom: 10px;
        }
        .message-content {
          font-size: 0.875rem;
          color: var(--color-text-main);
          line-height: 1.55;
        }
        .enquiry-details-chips {
          display: flex;
          gap: 8px;
          margin-bottom: 12px;
        }
        .chip {
          background-color: var(--color-bg-secondary);
          color: var(--color-text-secondary);
          font-size: 0.75rem;
          font-weight: 600;
          padding: 3px 8px;
          border-radius: var(--radius-sm);
        }
        .current-notes-display {
          background-color: var(--color-primary-50);
          border: 1px solid var(--color-primary-200);
          border-radius: var(--radius-md);
          padding: 10px 12px;
          margin-bottom: 12px;
        }
        .notes-label {
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--color-primary);
          display: block;
        }
        .notes-text {
          font-size: 0.825rem;
          color: var(--color-text-main);
        }
        .enquiry-card-bottom-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: var(--space-3);
          padding-top: var(--space-3);
          border-top: 1px solid var(--color-border-subtle);
        }
        .whatsapp-quick-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .inline-update-panel {
          margin-top: 14px;
          padding: 16px;
          background-color: var(--color-bg-main);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
        }
        .panel-title {
          font-family: var(--font-heading);
          font-size: 1.15rem;
          margin-bottom: 10px;
        }
        .panel-actions {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
        }
      `}</style>
    </div>
  );
};

export default ManageEnquiries;
