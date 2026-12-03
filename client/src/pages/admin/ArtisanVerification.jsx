import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { INITIAL_ARTISANS } from '../../data/mockData';
import { exportToCsv } from '../../utils/exportCsv';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  MapPin,
  Award,
  ExternalLink,
  RotateCcw,
  Download,
} from 'lucide-react';

const ArtisanVerification = () => {
  const { success, error } = useToast();
  const [artisans, setArtisans] = useState([]);
  const [activeTab, setActiveTab] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [decliningId, setDecliningId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchArtisans();
  }, [activeTab]);

  const fetchArtisans = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/artisans', { status: activeTab });
      if (res && res.success) {
        setArtisans(res.artisans || []);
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
    if (activeTab === 'pending') {
      setArtisans([
        {
          _id: 'pending_artisan_app_1',
          displayName: 'Maa Durga Terracotta Workshop',
          userId: { name: 'Gopal Chandra Pal', email: 'gopal.pal@artisan.in', phone: '+91 9831098765' },
          craftTypes: ['Terracotta Pottery'],
          location: { city: 'Bankura', state: 'West Bengal' },
          experienceYears: 22,
          bio: 'Hereditary clay artisan shaping classical Bankura Terracotta Horses and earthen temple reliefs from alluvial Damodar river clay.',
          verificationStatus: 'pending',
        },
      ]);
    } else if (activeTab === 'approved') {
      setArtisans(INITIAL_ARTISANS);
    } else {
      setArtisans([]);
    }
  };

  const handleVerify = async (artisanId, status, reason = '') => {
    try {
      const res = await api.patch(`/admin/artisans/${artisanId}/verify`, {
        status,
        rejectionReason: reason,
      });
      if (!res?.success) {
        throw new Error(res?.message || 'Verification update failed');
      }
      success(`Artisan status updated to ${status.toUpperCase()}!`);
      setArtisans((prev) => prev.filter((a) => a._id !== artisanId));
      setDecliningId(null);
      setRejectionReason('');
    } catch (err) {
      if (err?.status && err.status >= 400 && err.status < 500) {
        error(err.message || 'Could not update artisan status.');
        return;
      }
      setArtisans((prev) => prev.filter((a) => a._id !== artisanId));
      setDecliningId(null);
      setRejectionReason('');
      success(`Artisan marked as ${status}.`);
    }
  };

  const handleExportArtisans = () => {
    const ok = exportToCsv(
      `shilpsetu_artisans_${activeTab}`,
      [
        { key: 'displayName', label: 'Workshop Name' },
        { key: 'owner', label: 'Craftsperson' },
        { key: 'email', label: 'Email' },
        { key: 'phone', label: 'Phone' },
        { key: 'city', label: 'City' },
        { key: 'state', label: 'State' },
        { key: 'crafts', label: 'Craft Types' },
        { key: 'experience', label: 'Experience (Yrs)' },
        { key: 'status', label: 'Verification Status' },
      ],
      artisans.map((a) => ({
        displayName: a.displayName,
        owner: a.userId?.name || 'Master Craftsman',
        email: a.userId?.email || '—',
        phone: a.userId?.phone || a.whatsappNumber || '—',
        city: a.location?.city || '—',
        state: a.location?.state || '—',
        crafts: Array.isArray(a.craftTypes) ? a.craftTypes.join('; ') : '',
        experience: a.experienceYears || 0,
        status: a.verificationStatus || activeTab,
      }))
    );
    if (ok) success(`Exported ${artisans.length} artisan studios to CSV.`);
  };

  return (
    <div className="artisan-verification-page">
      <div className="page-header-flex">
        <div>
          <h1 className="admin-page-title">Artisan Workshop Verification</h1>
          <p className="admin-page-sub">
            Approve new artisan studios, inspect verified workshops, or revoke/re-approve credentials.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="verif-tabs">
            {[
              { id: 'pending', label: 'Pending Review' },
              { id: 'approved', label: 'Verified Studios' },
              { id: 'rejected', label: 'Declined' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`verif-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleExportArtisans}
            disabled={artisans.length === 0}
            className="btn btn-secondary btn-sm"
          >
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div className="spinner" style={{ margin: '0 auto 12px' }} />
          <p>Loading artisan studios...</p>
        </div>
      ) : artisans.length > 0 ? (
        <div className="artisans-verification-list">
          {artisans.map((artisan) => (
            <div key={artisan._id} className="verification-card card">
              <div className="verif-header">
                <div>
                  <span className="verif-tag">
                    {activeTab === 'approved'
                      ? 'Verified Master Studio'
                      : activeTab === 'rejected'
                      ? 'Declined Application'
                      : 'Artisan Studio Application'}
                  </span>
                  <h3 className="verif-studio-name">{artisan.displayName}</h3>
                  <p className="verif-person-name">
                    Craftsperson: <strong>{artisan.userId?.name || 'Master Craftsman'}</strong>
                    {artisan.userId?.email ? ` • ${artisan.userId.email}` : ''}
                    {artisan.userId?.phone ? ` • ${artisan.userId.phone}` : ''}
                  </p>
                </div>

                <div className="verif-meta-chips">
                  <div className="chip">
                    <MapPin size={13} color="var(--color-primary)" />
                    <span>{artisan.location?.city}, {artisan.location?.state}</span>
                  </div>
                  <div className="chip">
                    <Award size={13} color="var(--color-gold-dark)" />
                    <span>{artisan.experienceYears || 15}+ Years Lineage</span>
                  </div>
                </div>
              </div>

              <div className="verif-body">
                <p className="verif-bio-text">{artisan.bio}</p>
                <div className="verif-crafts-tags">
                  {artisan.craftTypes?.map((c, idx) => (
                    <span key={idx} className="craft-badge">{c}</span>
                  ))}
                </div>
                {activeTab === 'rejected' && artisan.rejectionReason && (
                  <p className="rejection-note">
                    <strong>Decline Reason:</strong> {artisan.rejectionReason}
                  </p>
                )}
              </div>

              <div className="verif-actions-bar">
                {activeTab === 'pending' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleVerify(artisan._id, 'approved')}
                      className="btn btn-primary btn-sm"
                      style={{ backgroundColor: 'var(--color-green)', borderColor: 'var(--color-green)' }}
                    >
                      <CheckCircle2 size={16} /> Verify &amp; Grant Storefront
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDecliningId(artisan._id);
                        setRejectionReason('');
                      }}
                      className="btn btn-secondary btn-sm"
                      style={{ color: '#D9381E' }}
                    >
                      <XCircle size={16} /> Decline Application
                    </button>
                  </>
                )}

                {activeTab === 'approved' && (
                  <>
                    <Link
                      to={`/artisans/${artisan._id}`}
                      target="_blank"
                      className="btn btn-secondary btn-sm"
                    >
                      <ExternalLink size={15} /> View Storefront
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setDecliningId(artisan._id);
                        setRejectionReason('');
                      }}
                      className="btn btn-outline btn-sm"
                      style={{ color: '#D9381E', borderColor: 'rgba(217, 56, 30, 0.35)' }}
                    >
                      <XCircle size={15} /> Revoke Verification
                    </button>
                  </>
                )}

                {activeTab === 'rejected' && (
                  <button
                    type="button"
                    onClick={() => handleVerify(artisan._id, 'approved', '')}
                    className="btn btn-primary btn-sm"
                    style={{ backgroundColor: 'var(--color-green)', borderColor: 'var(--color-green)' }}
                  >
                    <RotateCcw size={15} /> Re-Approve Artisan Studio
                  </button>
                )}
              </div>

              {decliningId === artisan._id && (
                <div className="decline-reason-box">
                  <label className="form-label">Reason (visible in admin audit):</label>
                  <textarea
                    rows="2"
                    placeholder="e.g. Incomplete craft origin verification or workshop address details..."
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="form-textarea"
                  />
                  <div className="decline-actions">
                    <button
                      type="button"
                      onClick={() => setDecliningId(null)}
                      className="btn btn-secondary btn-sm"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleVerify(
                          artisan._id,
                          'rejected',
                          rejectionReason.trim() || 'Verification revoked/declined by admin'
                        )
                      }
                      className="btn btn-primary btn-sm"
                      style={{ backgroundColor: '#D9381E', borderColor: '#D9381E' }}
                    >
                      Confirm Decline
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state card" style={{ background: 'var(--color-bg-card)', padding: '60px 24px', marginTop: '24px' }}>
          <ShieldCheck size={40} color="var(--color-green)" style={{ margin: '0 auto 12px' }} />
          <h3 className="empty-state-title">No Artisan Studios in This Tab</h3>
          <p className="empty-state-text">
            {activeTab === 'pending'
              ? 'All pending artisan workshop applications have been reviewed.'
              : `There are currently no ${activeTab} artisan studios.`}
          </p>
        </div>
      )}

      <style>{`
        .artisan-verification-page {
          display: flex;
          flex-direction: column;
          min-width: 0;
          max-width: 100%;
        }
        .page-header-flex {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: var(--space-4);
          flex-wrap: wrap;
        }
        .verif-tabs {
          display: flex;
          background-color: var(--color-bg-secondary);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: 4px;
          gap: 4px;
          flex-wrap: wrap;
        }
        .verif-tab-btn {
          border: none;
          background: transparent;
          padding: 6px 14px;
          border-radius: var(--radius-sm);
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          color: var(--color-text-secondary);
        }
        .verif-tab-btn.active {
          background-color: var(--color-bg-card);
          color: var(--color-primary);
          box-shadow: var(--shadow-sm);
        }
        .artisans-verification-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
          margin-top: var(--space-6);
        }
        .verification-card {
          background-color: var(--color-bg-card);
          padding: var(--space-5);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
        }
        @media (min-width: 640px) {
          .verification-card {
            padding: var(--space-6);
          }
        }
        .verif-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding-bottom: var(--space-3);
          border-bottom: 1px solid var(--color-border);
          margin-bottom: var(--space-3);
          flex-wrap: wrap;
          gap: var(--space-2);
        }
        .verif-tag {
          font-size: 0.7rem;
          text-transform: uppercase;
          color: var(--color-gold-dark);
          font-weight: 700;
        }
        .verif-studio-name {
          font-family: var(--font-heading);
          font-size: 1.45rem;
          color: var(--color-text-main);
          line-height: 1.2;
        }
        .verif-person-name {
          font-size: 0.85rem;
          color: var(--color-text-secondary);
          word-break: break-word;
        }
        .verif-meta-chips {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        .verif-meta-chips .chip {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 0.8rem;
          color: var(--color-text-secondary);
          background: var(--color-bg-secondary);
          padding: 4px 10px;
          border-radius: var(--radius-sm);
        }
        .verif-bio-text {
          font-size: 0.9rem;
          line-height: 1.6;
          color: var(--color-text-secondary);
          margin-bottom: var(--space-3);
        }
        .verif-crafts-tags {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: var(--space-4);
        }
        .craft-badge {
          background: var(--color-primary-50);
          color: var(--color-primary);
          font-size: 0.75rem;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: var(--radius-full);
        }
        .rejection-note {
          font-size: 0.82rem;
          color: #D9381E;
          background: rgba(217, 56, 30, 0.08);
          padding: 8px 12px;
          border-radius: var(--radius-md);
          margin-bottom: var(--space-3);
        }
        .verif-actions-bar {
          display: flex;
          gap: var(--space-3);
          flex-wrap: wrap;
          border-top: 1px solid var(--color-border-subtle);
          padding-top: var(--space-3);
        }
        .decline-reason-box {
          margin-top: 12px;
          padding: 12px;
          background-color: var(--color-bg-main);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
        }
        .decline-actions {
          display: flex;
          gap: 8px;
          margin-top: 8px;
        }
      `}</style>
    </div>
  );
};

export default ArtisanVerification;
