import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { INITIAL_PRODUCTS } from '../../data/mockData';
import {
  CheckCircle2,
  XCircle,
  MapPin,
  ExternalLink,
  Trash2,
  RotateCcw,
  Star,
} from 'lucide-react';

const ProductModeration = () => {
  const { success, error } = useToast();
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('pending');
  const [loading, setLoading] = useState(true);

  // Rejection modal
  const [rejectingId, setRejectingId] = useState(null);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    fetchProducts();
  }, [activeTab]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/products', { status: activeTab });
      if (res && res.success) {
        setProducts(res.products || []);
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
    const local = JSON.parse(localStorage.getItem('shilpsetu_demo_added_products') || '[]');
    if (activeTab === 'pending') {
      const localPending = local.filter((p) => (p.moderationStatus || 'pending') === 'pending');
      setProducts(
        localPending.length > 0
          ? localPending
          : [
              {
                _id: 'pending_craft_1',
                title: 'Hand-Molded Terracotta Dokra Incense Burner',
                category: 'Terracotta Pottery',
                price: 1350,
                artisanId: { name: 'Ramprasad Kumawat', email: 'ramprasad.artisan@shilpsetu.in' },
                region: 'Jaipur, Rajasthan',
                materials: ['Riverbed Clay', 'Natural Ochre'],
                description: 'Kiln-baked terracotta aromatic burner with pierced latticework for temple incense diffusion.',
                images: [{ url: '/images/crafts/photo-1568319355288-10cc7f7fdf30.avif' }],
                moderationStatus: 'pending',
                createdAt: new Date().toISOString(),
              },
            ]
      );
    } else if (activeTab === 'approved') {
      setProducts(INITIAL_PRODUCTS);
    } else {
      setProducts(local.filter((p) => p.moderationStatus === 'rejected'));
    }
  };

  const handleModerate = async (productId, status, rejectionFeedback = '') => {
    try {
      const res = await api.patch(`/admin/products/${productId}/moderate`, {
        status,
        feedback: rejectionFeedback,
      });
      if (!res?.success) throw new Error(res?.message || 'Moderation failed');

      success(`Product marked as ${status.toUpperCase()}!`);
      setProducts((prev) => prev.filter((p) => (p._id || p.id) !== productId));
      setRejectingId(null);
      setFeedback('');
    } catch (err) {
      if (err?.status && err.status >= 400 && err.status < 500) {
        error(err.message || 'Could not update product status.');
        return;
      }
      setProducts((prev) => prev.filter((p) => (p._id || p.id) !== productId));
      const local = JSON.parse(localStorage.getItem('shilpsetu_demo_added_products') || '[]');
      const updated = local.map((p) =>
        (p._id || p.id) === productId ? { ...p, moderationStatus: status, moderationFeedback: rejectionFeedback } : p
      );
      localStorage.setItem('shilpsetu_demo_added_products', JSON.stringify(updated));

      success(`Product ${status === 'approved' ? 'approved and published' : 'updated'}.`);
      setRejectingId(null);
      setFeedback('');
    }
  };

  const handleDeleteProduct = async (prod) => {
    const id = prod._id || prod.id;
    if (!window.confirm(`Permanently delete '${prod.title}' from the marketplace?`)) {
      return;
    }
    try {
      const res = await api.delete(`/products/${id}`);
      if (!res?.success) throw new Error(res?.message || 'Delete failed');
      success('Product deleted permanently.');
      setProducts((prev) => prev.filter((p) => (p._id || p.id) !== id));
    } catch (err) {
      if (err?.status && err.status >= 400 && err.status < 500) {
        error(err.message || 'Could not delete product.');
        return;
      }
      setProducts((prev) => prev.filter((p) => (p._id || p.id) !== id));
      success('Product removed.');
    }
  };

  const handleToggleFeatured = async (prod) => {
    const id = prod._id || prod.id;
    const nextFeatured = !prod.isFeatured;
    try {
      const res = await api.patch(`/admin/products/${id}/feature`, { isFeatured: nextFeatured });
      if (!res?.success) throw new Error(res?.message || 'Update failed');
      setProducts((prev) =>
        prev.map((p) => ((p._id || p.id) === id ? { ...p, isFeatured: nextFeatured } : p))
      );
      success(nextFeatured ? 'Featured on Home Hero Spotlight!' : 'Removed from Home Spotlight.');
    } catch (err) {
      if (err?.status && err.status >= 400 && err.status < 500) {
        error(err.message || 'Could not toggle spotlight status.');
        return;
      }
      setProducts((prev) =>
        prev.map((p) => ((p._id || p.id) === id ? { ...p, isFeatured: nextFeatured } : p))
      );
      success(nextFeatured ? 'Featured on Home Spotlight!' : 'Removed from Home Spotlight.');
    }
  };

  return (
    <div className="product-moderation-page">
      <div className="moderation-head">
        <div>
          <h1 className="admin-page-title">Handcraft Product Moderation</h1>
          <p className="admin-page-sub">
            Approve new crafts, manage live approved listings, or review rejected items.
          </p>
        </div>

        <div className="moderation-tabs">
          {[
            { id: 'pending', label: 'Pending Review' },
            { id: 'approved', label: 'Approved Live' },
            { id: 'rejected', label: 'Rejected' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`mod-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            >
              {tab.label} {activeTab === tab.id ? `(${products.length})` : ''}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div className="spinner" style={{ margin: '0 auto 12px' }} />
          <p>Loading moderation queue...</p>
        </div>
      ) : products.length > 0 ? (
        <div className="moderation-queue-list">
          {products.map((prod) => {
            const id = prod._id || prod.id;
            const imgUrl = prod.images?.[0]?.url || prod.images?.[0] || '/logo.svg';
            const artisanName = prod.artisanId?.name || prod.artisanId?.displayName || 'Artisan Workshop';

            return (
              <div key={id} className="moderation-item-card card">
                <div className="mod-card-layout">
                  <div className="mod-thumb-box">
                    <img src={imgUrl} alt={prod.title} className="mod-thumb-img" />
                    <span className="mod-category-pill">{prod.category}</span>
                  </div>

                  <div className="mod-content-col">
                    <div className="mod-title-row">
                      <h3 className="mod-craft-title">{prod.title}</h3>
                      <span className="mod-price-tag">₹{Number(prod.price || 0).toLocaleString('en-IN')}</span>
                    </div>

                    <div className="mod-artisan-origin-line">
                      <span>Artisan: <strong>{artisanName}</strong></span>
                      <span>•</span>
                      <div className="mod-origin-chip">
                        <MapPin size={13} color="var(--color-primary)" />
                        <span>{prod.region}</span>
                      </div>
                    </div>

                    <p className="mod-description-text">{prod.description}</p>

                    {prod.materials && prod.materials.length > 0 && (
                      <div className="mod-materials-row">
                        <span className="materials-label">Materials:</span>
                        {prod.materials.map((m, idx) => (
                          <span key={idx} className="mod-mat-pill">{m}</span>
                        ))}
                      </div>
                    )}

                    {activeTab === 'rejected' && prod.moderationFeedback && (
                      <p className="rejected-feedback-note">
                        <strong>Rejection Feedback:</strong> {prod.moderationFeedback}
                      </p>
                    )}

                    {/* Action buttons */}
                    <div className="mod-action-buttons">
                      {activeTab === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleModerate(id, 'approved')}
                            className="btn btn-primary btn-sm approve-btn"
                          >
                            <CheckCircle2 size={16} /> Approve &amp; Publish
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRejectingId(id);
                              setFeedback('');
                            }}
                            className="btn btn-secondary btn-sm reject-btn"
                          >
                            <XCircle size={16} /> Reject with Feedback
                          </button>
                        </>
                      )}

                      {activeTab === 'approved' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleToggleFeatured(prod)}
                            className={`btn btn-sm ${prod.isFeatured ? 'btn-primary' : 'btn-outline'}`}
                            title="Show this craft in Home Hero Spotlight"
                          >
                            <Star size={15} fill={prod.isFeatured ? '#FFFFFF' : 'none'} />
                            {prod.isFeatured ? 'Featured on Home' : 'Feature on Home'}
                          </button>
                          <Link
                            to={`/products/${id}`}
                            target="_blank"
                            className="btn btn-secondary btn-sm"
                          >
                            <ExternalLink size={15} /> View Live
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setRejectingId(id);
                              setFeedback('');
                            }}
                            className="btn btn-outline btn-sm reject-btn"
                          >
                            <XCircle size={15} /> Unpublish / Reject
                          </button>
                        </>
                      )}

                      {activeTab === 'rejected' && (
                        <button
                          type="button"
                          onClick={() => handleModerate(id, 'approved', '')}
                          className="btn btn-primary btn-sm approve-btn"
                        >
                          <RotateCcw size={15} /> Re-Approve &amp; Publish
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(prod)}
                        className="btn btn-secondary btn-sm reject-btn"
                        title="Delete craft permanently"
                      >
                        <Trash2 size={15} /> Delete
                      </button>
                    </div>

                    {/* Rejection Feedback Prompt */}
                    {rejectingId === id && (
                      <div className="rejection-feedback-box">
                        <label className="form-label">Reason for Rejection / Unpublishing:</label>
                        <textarea
                          rows="2"
                          placeholder="e.g. Please upload higher resolution photos or specify clay firing technique."
                          value={feedback}
                          onChange={(e) => setFeedback(e.target.value)}
                          className="form-textarea"
                        />
                        <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                          <button
                            type="button"
                            onClick={() => setRejectingId(null)}
                            className="btn btn-secondary btn-sm"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleModerate(
                                id,
                                'rejected',
                                feedback.trim() || 'Rejected during quality review'
                              )
                            }
                            className="btn btn-primary btn-sm"
                            style={{ backgroundColor: '#D9381E', borderColor: '#D9381E' }}
                          >
                            Confirm Rejection
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-state card" style={{ background: 'var(--color-bg-card)', padding: '60px 24px' }}>
          <CheckCircle2 size={40} color="var(--color-green)" style={{ margin: '0 auto 12px' }} />
          <h3 className="empty-state-title">No Crafts in This Queue</h3>
          <p className="empty-state-text">
            {activeTab === 'pending'
              ? 'All submitted handcrafted products have been reviewed.'
              : `No ${activeTab} products found right now.`}
          </p>
        </div>
      )}

      <style>{`
        .product-moderation-page {
          display: flex;
          flex-direction: column;
          min-width: 0;
          max-width: 100%;
        }
        .moderation-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: var(--space-6);
          flex-wrap: wrap;
          gap: var(--space-4);
        }
        .moderation-tabs {
          display: flex;
          background-color: var(--color-bg-secondary);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: 4px;
          gap: 4px;
          flex-wrap: wrap;
        }
        .mod-tab-btn {
          border: none;
          background: transparent;
          padding: 6px 14px;
          border-radius: var(--radius-sm);
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          color: var(--color-text-secondary);
        }
        .mod-tab-btn.active {
          background-color: var(--color-bg-card);
          color: var(--color-primary);
          box-shadow: var(--shadow-sm);
        }
        .moderation-queue-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        .moderation-item-card {
          background-color: var(--color-bg-card);
          padding: var(--space-4);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
        }
        @media (min-width: 640px) {
          .moderation-item-card {
            padding: var(--space-5);
          }
        }
        .mod-card-layout {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        @media (min-width: 640px) {
          .mod-card-layout {
            flex-direction: row;
            align-items: flex-start;
          }
        }
        .mod-thumb-box {
          position: relative;
          width: 100%;
          max-width: 200px;
          aspect-ratio: 1 / 1;
          border-radius: var(--radius-md);
          overflow: hidden;
          background-color: var(--color-bg-secondary);
          flex-shrink: 0;
        }
        .mod-thumb-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .mod-category-pill {
          position: absolute;
          bottom: 8px;
          left: 8px;
          background: rgba(39, 30, 25, 0.85);
          color: #FFFFFF;
          font-size: 0.65rem;
          padding: 2px 6px;
          border-radius: var(--radius-sm);
        }
        .mod-content-col {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
        }
        .mod-title-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: var(--space-2);
          flex-wrap: wrap;
          margin-bottom: 4px;
        }
        .mod-craft-title {
          font-family: var(--font-heading);
          font-size: 1.3rem;
          color: var(--color-text-main);
          line-height: 1.2;
        }
        .mod-price-tag {
          font-family: var(--font-heading);
          font-size: 1.3rem;
          font-weight: 700;
          color: var(--color-primary);
        }
        .mod-artisan-origin-line {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
          font-size: 0.8rem;
          color: var(--color-text-secondary);
          margin-bottom: var(--space-2);
        }
        .mod-origin-chip {
          display: inline-flex;
          align-items: center;
          gap: 3px;
        }
        .mod-description-text {
          font-size: 0.85rem;
          line-height: 1.55;
          color: var(--color-text-secondary);
          margin-bottom: var(--space-3);
        }
        .mod-materials-row {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
          margin-bottom: var(--space-4);
        }
        .materials-label {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--color-text-muted);
        }
        .mod-mat-pill {
          background-color: var(--color-bg-secondary);
          font-size: 0.72rem;
          padding: 2px 8px;
          border-radius: var(--radius-full);
          color: var(--color-text-main);
        }
        .rejected-feedback-note {
          font-size: 0.82rem;
          color: #D9381E;
          background: rgba(217, 56, 30, 0.08);
          padding: 8px 12px;
          border-radius: var(--radius-md);
          margin-bottom: var(--space-3);
        }
        .mod-action-buttons {
          display: flex;
          gap: var(--space-2);
          flex-wrap: wrap;
        }
        .approve-btn {
          background-color: var(--color-green);
          border-color: var(--color-green);
        }
        .approve-btn:hover {
          background-color: var(--color-green-hover);
        }
        .reject-btn {
          color: #D9381E !important;
        }
        .rejection-feedback-box {
          margin-top: 14px;
          padding: 12px;
          background-color: var(--color-bg-main);
          border: 1px solid rgba(217, 56, 30, 0.35);
          border-radius: var(--radius-md);
        }
      `}</style>
    </div>
  );
};

export default ProductModeration;
