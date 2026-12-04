import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { exportToCsv } from '../../utils/exportCsv';
import { Mail, Trash2, CheckCircle2, Clock, Download, Send } from 'lucide-react';

const STATUS_FILTERS = ['All', 'open', 'in_progress', 'resolved'];

const SupportMessages = () => {
  const { success, error } = useToast();
  const [messages, setMessages] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [notesDraft, setNotesDraft] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMessages();
  }, [statusFilter]);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/messages', statusFilter !== 'All' ? { status: statusFilter } : {});
      if (res?.success) {
        const list = res.messages || [];
        setMessages(list);
        const initialDrafts = {};
        list.forEach((m) => {
          initialDrafts[m._id] = m.adminNote || '';
        });
        setNotesDraft(initialDrafts);
      }
    } catch (err) {
      error(err.message || 'Could not load support messages.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateMessage = async (msgId, updates) => {
    try {
      const res = await api.patch(`/admin/messages/${msgId}`, updates);
      if (!res?.success) throw new Error(res?.message || 'Update failed');
      setMessages((prev) =>
        prev
          .map((m) => (m._id === msgId ? res.contactMessage : m))
          .filter((m) => statusFilter === 'All' || m.status === statusFilter)
      );
      success('Support ticket updated.');
    } catch (err) {
      error(err.message || 'Could not update support message.');
    }
  };

  const handleDelete = async (msgId) => {
    if (!window.confirm('Delete this support message permanently?')) return;
    try {
      const res = await api.delete(`/admin/messages/${msgId}`);
      if (!res?.success) throw new Error(res?.message || 'Delete failed');
      setMessages((prev) => prev.filter((m) => m._id !== msgId));
      success('Message deleted.');
    } catch (err) {
      error(err.message || 'Could not delete support message.');
    }
  };

  const handleExportCsv = () => {
    exportToCsv(
      'shilpsetu_support_messages',
      [
        { label: 'Name', accessor: (m) => m.name },
        { label: 'Email', accessor: (m) => m.email },
        { label: 'Subject', accessor: (m) => m.subject },
        { label: 'Message', accessor: (m) => m.message },
        { label: 'Status', accessor: (m) => m.status },
        { label: 'Admin Note', accessor: (m) => m.adminNote || '' },
        { label: 'Received At', accessor: (m) => new Date(m.createdAt).toLocaleString('en-IN') },
      ],
      messages
    );
  };

  return (
    <div className="support-inbox-page">
      <div className="support-head">
        <div>
          <h1 className="admin-page-title">Support Inbox</h1>
          <p className="admin-page-sub">
            Review Contact Us inquiries from buyers, artisans, and partners.
          </p>
        </div>

        <div className="support-controls">
          <div className="support-tabs">
            {STATUS_FILTERS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`mod-tab-btn ${statusFilter === tab ? 'active' : ''}`}
              >
                {tab === 'in_progress' ? 'In Progress' : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          <button type="button" onClick={handleExportCsv} className="btn btn-secondary btn-sm">
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div className="spinner" style={{ margin: '0 auto 12px' }} />
          <p>Loading support inbox...</p>
        </div>
      ) : messages.length > 0 ? (
        <div className="support-list">
          {messages.map((m) => (
            <div key={m._id} className="support-card card">
              <div className="support-card-top">
                <div>
                  <h3 className="support-subject">{m.subject}</h3>
                  <p className="support-sender">
                    <strong>{m.name}</strong> • {m.email} •{' '}
                    <span>{new Date(m.createdAt).toLocaleString('en-IN')}</span>
                  </p>
                </div>

                <span className={`support-status-pill ${m.status}`}>
                  {m.status === 'resolved' && <CheckCircle2 size={13} />}
                  {m.status !== 'resolved' && <Clock size={13} />}
                  {m.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>

              <p className="support-body-text">{m.message}</p>

              <div className="support-note-row">
                <input
                  type="text"
                  className="form-input support-note-input"
                  placeholder="Internal admin note..."
                  value={notesDraft[m._id] ?? ''}
                  onChange={(e) =>
                    setNotesDraft((prev) => ({ ...prev, [m._id]: e.target.value }))
                  }
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    handleUpdateMessage(m._id, { adminNote: notesDraft[m._id] || '' })
                  }
                >
                  Save Note
                </button>
              </div>

              <div className="support-actions-bar">
                <div className="support-status-actions">
                  <select
                    value={m.status}
                    onChange={(e) => handleUpdateMessage(m._id, { status: e.target.value })}
                    className="form-input support-select"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>

                  <a
                    href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
                    className="btn btn-outline btn-sm"
                  >
                    <Send size={13} /> Reply Email
                  </a>
                </div>

                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ color: '#DC2626' }}
                  onClick={() => handleDelete(m._id)}
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state-box card" style={{ padding: '60px 24px', textAlign: 'center' }}>
          <Mail size={40} color="var(--color-primary)" style={{ margin: '0 auto 12px' }} />
          <h3>No support messages</h3>
          <p style={{ color: 'var(--color-text-muted)' }}>
            New messages submitted on the Contact page will appear here.
          </p>
        </div>
      )}

      <style>{`
        .support-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 16px;
          margin-bottom: var(--space-6);
        }
        .support-controls {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          align-items: center;
        }
        .support-tabs {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }
        .support-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        .support-card {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          padding: var(--space-5);
        }
        .support-card-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 10px;
        }
        .support-subject {
          font-family: var(--font-heading);
          font-size: 1.15rem;
          color: var(--color-text-main);
          margin: 0 0 4px;
        }
        .support-sender {
          font-size: 0.8rem;
          color: var(--color-text-muted);
          margin: 0;
        }
        .support-status-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 0.72rem;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: var(--radius-full);
        }
        .support-status-pill.open {
          background: rgba(217, 119, 6, 0.14);
          color: #B45309;
        }
        .support-status-pill.in_progress {
          background: rgba(37, 99, 235, 0.12);
          color: #1D4ED8;
        }
        .support-status-pill.resolved {
          background: rgba(22, 163, 74, 0.14);
          color: #15803D;
        }
        .support-body-text {
          font-size: 0.9rem;
          color: var(--color-text-secondary);
          line-height: 1.6;
          margin-bottom: 14px;
          white-space: pre-wrap;
        }
        .support-note-row {
          display: flex;
          gap: 8px;
          margin-bottom: 12px;
          flex-wrap: wrap;
        }
        .support-note-input {
          flex: 1;
          min-width: 220px;
          font-size: 0.85rem;
        }
        .support-actions-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          padding-top: 10px;
          border-top: 1px solid var(--color-border);
        }
        .support-status-actions {
          display: flex;
          gap: 8px;
          align-items: center;
          flex-wrap: wrap;
        }
        .support-select {
          width: auto;
          padding: 5px 10px;
          font-size: 0.8rem;
        }
      `}</style>
    </div>
  );
};

export default SupportMessages;
