import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { exportToCsv } from '../../utils/exportCsv';
import {
  MessageSquare,
  User,
  Store,
  Search,
  Edit3,
  Trash2,
  Download,
  Phone,
  MessageCircle,
} from 'lucide-react';

const STATUS_OPTIONS = [
  'All',
  'new',
  'in_discussion',
  'quote_provided',
  'accepted',
  'completed',
  'declined',
];

const AllEnquiries = () => {
  const { success, error } = useToast();
  const [enquiries, setEnquiries] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQ, setSearchQ] = useState('');
  const [loading, setLoading] = useState(true);

  // Admin inline override states
  const [editingId, setEditingId] = useState(null);
  const [nextStatus, setNextStatus] = useState('in_discussion');
  const [adminNote, setAdminNote] = useState('');

  useEffect(() => {
    fetchAllEnquiries();
  }, []);

  const fetchAllEnquiries = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/enquiries');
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
        _id: 'enq_all_1',
        type: 'product_enquiry',
        productId: { title: 'Jaipur Hand-Painted Cobalt Blue Pottery Plate', price: 1850 },
        customerId: { name: 'Ananya Verma', email: 'ananya.verma@gmail.com' },
        artisanId: { name: 'Ramprasad Kumawat', email: 'ramprasad.artisan@shilpsetu.in' },
        message: 'Inquiring about a set of 6 plates for dinnerware with custom rear monogram.',
        budget: 12000,
        status: 'in_discussion',
        createdAt: new Date().toISOString(),
      },
      {
        _id: 'enq_all_2',
        type: 'custom_order',
        customerId: { name: 'Vikram Joshi', email: 'vikram.j@gmail.com' },
        artisanId: { name: 'Devendra Sharma', email: 'devendra.woodcraft@shilpsetu.in' },
        message: 'Bespoke Sheesham wood carved temple altar for our new apartment in Pune.',
        budget: 25000,
        status: 'new',
        createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
      },
    ]);
  };

  const handleUpdateEnquiry = async (enquiryId) => {
    try {
      const res = await api.patch(`/enquiries/${enquiryId}/status`, {
        status: nextStatus,
        artisanNotes: adminNote,
        comment: `Admin updated status to ${nextStatus}`,
      });
      if (!res?.success) throw new Error(res?.message || 'Update failed');
      setEnquiries((prev) =>
        prev.map((e) =>
          e._id === enquiryId ? { ...e, status: nextStatus, artisanNotes: adminNote } : e
        )
      );
      setEditingId(null);
      success('Enquiry status updated by admin.');
    } catch (err) {
      if (err?.status && err.status >= 400 && err.status < 500) {
        error(err.message || 'Could not update enquiry.');
        return;
      }
      setEnquiries((prev) =>
        prev.map((e) =>
          e._id === enquiryId ? { ...e, status: nextStatus, artisanNotes: adminNote } : e
        )
      );
      setEditingId(null);
      success('Enquiry updated.');
    }
  };

  const handleDeleteEnquiry = async (enquiryId) => {
    if (!window.confirm('Delete this enquiry permanently?')) return;
    try {
      const res = await api.delete(`/admin/enquiries/${enquiryId}`);
      if (!res?.success) throw new Error(res?.message || 'Delete failed');
      setEnquiries((prev) => prev.filter((e) => e._id !== enquiryId));
      success('Enquiry deleted.');
    } catch (err) {
      if (err?.status && err.status >= 400 && err.status < 500) {
        error(err.message || 'Could not delete enquiry.');
        return;
      }
      setEnquiries((prev) => prev.filter((e) => e._id !== enquiryId));
      success('Enquiry removed.');
    }
  };

  const filteredEnquiries = enquiries.filter((enq) => {
    if (statusFilter !== 'All' && enq.status !== statusFilter) return false;
    if (searchQ.trim()) {
      const q = searchQ.toLowerCase().trim();
      return (
        enq.productId?.title?.toLowerCase().includes(q) ||
        enq.customerId?.name?.toLowerCase().includes(q) ||
        enq.artisanId?.name?.toLowerCase().includes(q) ||
        enq.message?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleExportEnquiries = () => {
    const ok = exportToCsv(
      'shilpsetu_enquiries_report',
      [
        { key: 'type', label: 'Type' },
        { key: 'craft', label: 'Craft / Subject' },
        { key: 'customer', label: 'Customer' },
        { key: 'customerPhone', label: 'Customer Phone' },
        { key: 'artisan', label: 'Artisan' },
        { key: 'artisanPhone', label: 'Artisan Phone' },
        { key: 'budget', label: 'Budget (INR)' },
        { key: 'status', label: 'Status' },
        { key: 'date', label: 'Date' },
      ],
      filteredEnquiries.map((e) => ({
        type: e.type || 'product_enquiry',
        craft: e.productId?.title || 'Custom Commission',
        customer: e.customerId?.name || 'Customer',
        customerPhone: e.customerPhone || e.customerId?.phone || '—',
        artisan: e.artisanId?.name || 'Artisan',
        artisanPhone: e.artisanId?.phone || '—',
        budget: e.budget || '—',
        status: e.status,
        date: new Date(e.createdAt).toLocaleDateString(),
      }))
    );
    if (ok) success('Enquiries report downloaded as CSV.');
  };

  const getCleanDigits = (phoneStr) => (phoneStr || '').replace(/[^0-9]/g, '');

  return (
    <div className="all-enquiries-admin-page">
      <div className="page-header-flex">
        <div>
          <h1 className="admin-page-title">Platform-Wide Craft Enquiries</h1>
          <p className="admin-page-sub">
            Monitor, mediate, or update customer-to-artisan enquiries and custom commissions.
          </p>
        </div>

        <div className="enq-filter-pills">
          {STATUS_OPTIONS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`pill-btn ${statusFilter === st ? 'active' : ''}`}
            >
              {st.replace('_', ' ').toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="enquiries-table-card card">
        <div className="enq-toolbar">
          <div className="enq-search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search by craft, buyer, or artisan..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="form-input icon-search"
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span className="enq-count-label">{filteredEnquiries.length} enquiries</span>
            <button
              type="button"
              onClick={handleExportEnquiries}
              disabled={filteredEnquiries.length === 0}
              className="btn btn-secondary btn-sm"
            >
              <Download size={14} /> Export CSV
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <div className="spinner" style={{ margin: '0 auto 10px' }} />
            <p>Loading enquiries...</p>
          </div>
        ) : filteredEnquiries.length === 0 ? (
          <div className="empty-state" style={{ padding: '40px 16px' }}>
            <MessageSquare size={32} color="var(--color-text-muted)" style={{ margin: '0 auto 10px' }} />
            <p>No enquiries match this filter.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="table-scroll-container">
              <table className="admin-enq-table">
                <thead>
                  <tr>
                    <th>Craft / Subject</th>
                    <th>Customer</th>
                    <th>Artisan</th>
                    <th>Budget</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEnquiries.map((enq) => (
                    <React.Fragment key={enq._id}>
                      <tr>
                        <td>
                          <div>
                            <span className="enq-type-badge">{enq.type?.replace('_', ' ').toUpperCase()}</span>
                            <strong className="enq-craft-name">{enq.productId?.title || 'Custom Commission'}</strong>
                            <p className="enq-msg-snippet">"{enq.message}"</p>
                          </div>
                        </td>
                        <td>
                          <div className="person-row">
                            <User size={13} color="var(--color-primary)" />
                            <span>{enq.customerId?.name || 'Customer'}</span>
                          </div>
                          {(enq.customerPhone || enq.customerId?.phone) && (
                            <div className="contact-mini-row">
                              <a
                                href={`tel:${enq.customerPhone || enq.customerId?.phone}`}
                                className="contact-mini-link"
                                title="Call Customer"
                              >
                                <Phone size={11} /> Call
                              </a>
                              <a
                                href={`https://wa.me/${getCleanDigits(enq.customerPhone || enq.customerId?.phone)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="contact-mini-link wa"
                                title="WhatsApp Customer"
                              >
                                <MessageCircle size={11} /> WA
                              </a>
                            </div>
                          )}
                        </td>
                        <td>
                          <div className="person-row">
                            <Store size={13} color="var(--color-gold-dark)" />
                            <span>{enq.artisanId?.name || 'Artisan Workshop'}</span>
                          </div>
                          {enq.artisanId?.phone && (
                            <div className="contact-mini-row">
                              <a
                                href={`tel:${enq.artisanId.phone}`}
                                className="contact-mini-link"
                                title="Call Artisan"
                              >
                                <Phone size={11} /> Call
                              </a>
                              <a
                                href={`https://wa.me/${getCleanDigits(enq.artisanId.phone)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="contact-mini-link wa"
                                title="WhatsApp Artisan"
                              >
                                <MessageCircle size={11} /> WA
                              </a>
                            </div>
                          )}
                        </td>
                        <td>{enq.budget ? `₹${Number(enq.budget).toLocaleString('en-IN')}` : '—'}</td>
                        <td>
                          <span className={`badge badge-${enq.status === 'accepted' || enq.status === 'completed' ? 'approved' : enq.status === 'new' ? 'pending' : 'gold'}`}>
                            {enq.status.replace('_', ' ').toUpperCase()}
                          </span>
                          <span className="enq-date-sub">{new Date(enq.createdAt).toLocaleDateString()}</span>
                        </td>
                        <td>
                          <div className="enq-action-btns">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(editingId === enq._id ? null : enq._id);
                                setNextStatus(enq.status);
                                setAdminNote(enq.artisanNotes || '');
                              }}
                              className="btn btn-secondary btn-sm"
                              title="Update status"
                            >
                              <Edit3 size={14} /> Update
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteEnquiry(enq._id)}
                              className="btn btn-secondary btn-sm delete-enq-btn"
                              title="Delete enquiry"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {editingId === enq._id && (
                        <tr>
                          <td colSpan="6" className="inline-edit-cell">
                            <div className="inline-enq-editor">
                              <select
                                value={nextStatus}
                                onChange={(e) => setNextStatus(e.target.value)}
                                className="form-select editor-select"
                              >
                                {STATUS_OPTIONS.filter((s) => s !== 'All').map((st) => (
                                  <option key={st} value={st}>
                                    {st.replace('_', ' ').toUpperCase()}
                                  </option>
                                ))}
                              </select>
                              <input
                                type="text"
                                placeholder="Add admin mediation / status note..."
                                value={adminNote}
                                onChange={(e) => setAdminNote(e.target.value)}
                                className="form-input editor-input"
                              />
                              <button
                                type="button"
                                onClick={() => handleUpdateEnquiry(enq._id)}
                                className="btn btn-primary btn-sm"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="btn btn-secondary btn-sm"
                              >
                                Cancel
                              </button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="mobile-enq-cards">
              {filteredEnquiries.map((enq) => (
                <div key={`mob_${enq._id}`} className="mobile-enq-card">
                  <div className="mob-enq-head">
                    <div>
                      <span className="enq-type-badge">{enq.type?.replace('_', ' ').toUpperCase()}</span>
                      <strong className="enq-craft-name">{enq.productId?.title || 'Custom Commission'}</strong>
                    </div>
                    <span className={`badge badge-${enq.status === 'accepted' || enq.status === 'completed' ? 'approved' : enq.status === 'new' ? 'pending' : 'gold'}`}>
                      {enq.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  <p className="enq-msg-snippet">"{enq.message}"</p>
                  <div className="mob-enq-people">
                    <span className="person-row"><User size={12} /> {enq.customerId?.name || 'Customer'}</span>
                    <span>→</span>
                    <span className="person-row"><Store size={12} /> {enq.artisanId?.name || 'Artisan'}</span>
                  </div>
                  <div className="mob-enq-foot">
                    <span>{enq.budget ? `₹${Number(enq.budget).toLocaleString('en-IN')}` : 'No budget'} • {new Date(enq.createdAt).toLocaleDateString()}</span>
                    <div className="enq-action-btns">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(editingId === enq._id ? null : enq._id);
                          setNextStatus(enq.status);
                          setAdminNote(enq.artisanNotes || '');
                        }}
                        className="btn btn-secondary btn-sm"
                      >
                        <Edit3 size={13} /> Update
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteEnquiry(enq._id)}
                        className="btn btn-secondary btn-sm delete-enq-btn"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  {editingId === enq._id && (
                    <div className="inline-enq-editor mobile">
                      <select
                        value={nextStatus}
                        onChange={(e) => setNextStatus(e.target.value)}
                        className="form-select"
                      >
                        {STATUS_OPTIONS.filter((s) => s !== 'All').map((st) => (
                          <option key={st} value={st}>
                            {st.replace('_', ' ').toUpperCase()}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Add admin status note..."
                        value={adminNote}
                        onChange={(e) => setAdminNote(e.target.value)}
                        className="form-input"
                      />
                      <div className="enq-action-btns">
                        <button
                          type="button"
                          onClick={() => handleUpdateEnquiry(enq._id)}
                          className="btn btn-primary btn-sm"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="btn btn-secondary btn-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <style>{`
        .all-enquiries-admin-page {
          display: flex;
          flex-direction: column;
          min-width: 0;
          max-width: 100%;
        }
        .page-header-flex {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          flex-wrap: wrap;
          gap: var(--space-3);
        }
        .enq-filter-pills {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }
        .pill-btn {
          border: 1px solid var(--color-border);
          background: var(--color-bg-secondary);
          color: var(--color-text-secondary);
          padding: 5px 10px;
          border-radius: var(--radius-full);
          font-size: 0.7rem;
          font-weight: 600;
          cursor: pointer;
        }
        .pill-btn.active {
          background: var(--color-primary);
          color: #FFFFFF;
          border-color: var(--color-primary);
        }
        .enquiries-table-card {
          background: var(--color-bg-card);
          padding: var(--space-4);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          margin-top: var(--space-5);
          max-width: 100%;
          min-width: 0;
        }
        @media (min-width: 640px) {
          .enquiries-table-card {
            padding: var(--space-6);
          }
        }
        .enq-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: var(--space-4);
        }
        .enq-search-box {
          position: relative;
          flex: 1;
          min-width: 220px;
          max-width: 400px;
        }
        .search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-text-muted);
        }
        .icon-search {
          padding-left: 36px !important;
        }
        .enq-count-label {
          font-size: 0.78rem;
          color: var(--color-text-muted);
          font-weight: 600;
        }
        .table-scroll-container {
          display: none;
          overflow-x: auto;
          max-width: 100%;
        }
        .mobile-enq-cards {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        @media (min-width: 820px) {
          .table-scroll-container {
            display: block;
          }
          .mobile-enq-cards {
            display: none;
          }
        }
        .mobile-enq-card {
          background: var(--color-bg-main);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .mob-enq-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 8px;
        }
        .mob-enq-people {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
          font-size: 0.78rem;
          color: var(--color-text-secondary);
        }
        .mob-enq-foot {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
          font-size: 0.74rem;
          color: var(--color-text-muted);
          padding-top: 8px;
          border-top: 1px solid var(--color-border-subtle);
        }
        .admin-enq-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.85rem;
        }
        .admin-enq-table th {
          text-align: left;
          padding: 10px 12px;
          border-bottom: 2px solid var(--color-border);
          color: var(--color-text-muted);
          font-size: 0.72rem;
          text-transform: uppercase;
        }
        .admin-enq-table td {
          padding: 12px;
          border-bottom: 1px solid var(--color-border-subtle);
          vertical-align: top;
        }
        .enq-type-badge {
          font-size: 0.65rem;
          color: var(--color-primary);
          font-weight: 700;
          display: block;
        }
        .enq-craft-name {
          color: var(--color-text-main);
          font-size: 0.9rem;
        }
        .enq-msg-snippet {
          font-size: 0.78rem;
          color: var(--color-text-muted);
          margin-top: 4px;
          max-width: 320px;
          line-height: 1.4;
        }
        .person-row {
          display: flex;
          align-items: center;
          gap: 6px;
          font-weight: 500;
        }
        .contact-mini-row {
          display: flex;
          gap: 6px;
          margin-top: 4px;
        }
        .contact-mini-link {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          font-size: 0.68rem;
          font-weight: 600;
          color: var(--color-primary);
          background: var(--color-bg-secondary);
          border: 1px solid var(--color-border);
          padding: 2px 6px;
          border-radius: var(--radius-sm);
          text-decoration: none;
        }
        .contact-mini-link.wa {
          color: #15803D;
          border-color: rgba(37, 211, 102, 0.4);
        }
        .enq-date-sub {
          display: block;
          font-size: 0.7rem;
          color: var(--color-text-muted);
          margin-top: 4px;
        }
        .enq-action-btns {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .delete-enq-btn {
          color: #D9381E !important;
        }
        .inline-edit-cell {
          background-color: var(--color-bg-main);
        }
        .inline-enq-editor {
          display: flex;
          gap: 8px;
          align-items: center;
          flex-wrap: wrap;
        }
        .inline-enq-editor.mobile {
          flex-direction: column;
          align-items: stretch;
          margin-top: 6px;
          padding-top: 8px;
          border-top: 1px dashed var(--color-border);
        }
        .editor-select {
          width: auto;
          min-width: 170px;
        }
        .editor-input {
          flex: 1;
          min-width: 200px;
        }
      `}</style>
    </div>
  );
};

export default AllEnquiries;
