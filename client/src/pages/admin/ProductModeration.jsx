import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { CheckSquare, CheckCircle2, XCircle, Clock, MapPin, ExternalLink, Sparkles } from 'lucide-react';

const ProductModeration = () => {
  const { success, error, info } = useToast();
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
      if (activeTab === 'pending') {
        const res = await api.get('/admin/products/pending');
        if (res && res.success) {
          setProducts(res.products || []);
        } else {
          loadFallback();
        }
      } else {
        const res = await api.get('/products', { status: activeTab, limit: 20 });
        if (res && res.success) {
          setProducts(res.products || []);
        } else {
          loadFallback();
        }
      }
    } catch {
      loadFallback();
    } finally {
      setLoading(false);
    }
  };

  const loadFallback = () => {
    // Check locally created products or mock pending crafts
    const local = JSON.parse(localStorage.getItem('shilpsetu_demo_added_products') || '[]');
    if (activeTab === 'pending') {
      setProducts(
        local.length > 0
          ? local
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
    } else {
      setProducts([]);
    }
  };

  const handleModerate = async (productId, status, rejectionFeedback = '') => {
    try {
      await api.patch(`/admin/products/${productId}/moderate`, {
        status,
        feedback: rejectionFeedback,
      });

      success(`Product marked as ${status.toUpperCase()}!`);
      setProducts((prev) => prev.filter((p) => p._id !== productId));
      setRejectingId(null);
      setFeedback('');
    } catch {
      // Offline fallback
      setProducts((prev) => prev.filter((p) => p._id !== productId));
      const local = JSON.parse(localStorage.getItem('shilpsetu_demo_added_products') || '[]');
      const updated = local.map((p) =>
        p._id === productId ? { ...p, moderationStatus: status, moderationFeedback: rejectionFeedback } : p
      );
      localStorage.setItem('shilpsetu_demo_added_products', JSON.stringify(updated));

      success(`Product ${status === 'approved' ? 'approved and published to catalogue' : 'rejected'}.`);
      setRejectingId(null);
      setFeedback('');
    }
  };

  return (
    <div className="product-moderation-page">
      <div className="moderation-head">
        <div>
          <h1 className="admin-page-title">Handcraft Product Moderation</h1>
          <p className="admin-page-sub">
            Review submitted crafts to verify cultural pedigree, natural materials, and fair pricing.
          </p>
        </div>

        <div className="moderation-tabs">
          <button
            type="button"
            onClick={() => setActiveTab('pending')}
            className={`mod-tab-btn ${activeTab === 'pending' ? 'active' : ''}`}
          >
            Pending Review ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('approved')}
            className={`mod-tab-btn ${activeTab === 'approved' ? 'active' : ''}`}
          >
            Approved Archive
          </button>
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
            const imgUrl = prod.images?.[0]?.url || prod.images?.[0] || '/logo.svg';
            const artisanName = prod.artisanId?.name || prod.artisanId?.displayName || 'Artisan Workshop';

            return (
              <div key={prod._id} className="moderation-item-card card">
                <div className="mod-card-layout">
                  <div className="mod-thumb-box">
                    <img src={imgUrl} alt={prod.title} className="mod-thumb-img" />
                    <span className="mod-category-pill">{prod.category}</span>
                  </div>

                  <div className="mod-content-col">
                    <div className="mod-title-row">
                      <h3 className="mod-craft-title">{prod.title}</h3>
                      <span className="mod-price-tag">₹{prod.price.toLocaleString('en-IN')}</span>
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

                    {/* Action buttons */}
                    <div className="mod-action-buttons">
                      <button
                        type="button"
                        onClick={() => handleModerate(prod._id, 'approved')}
                        className="btn btn-primary btn-sm approve-btn"
                      >
                        <CheckCircle2 size={16} /> Approve & Publish to Marketplace
                      </button>

                      <button
                        type="button"
                        onClick={() => setRejectingId(prod._id)}
                        className="btn btn-secondary btn-sm reject-btn"
                      >
                        <XCircle size={16} /> Reject with Feedback
                      </button>
                    </div>

                    {/* Rejection Feedback Prompt */}
                    {rejectingId === prod._id && (
                      <div className="rejection-feedback-box">
                        <label className="form-label">Reason for Rejection / Correction Request:</label>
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
                            onClick={() => handleModerate(prod._id, 'rejected', feedback)}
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
        <div className="empty-state card" style={{ background: '#FFFFFF', padding: '60px 24px' }}>
          <CheckCircle2 size={40} color="var(--color-green)" style={{ margin: '0 auto 12px' }} />
          <h3 className="empty-state-title">Moderation Queue is Clean!</h3>
          <p className="empty-state-text">
            All submitted handcrafted products have been reviewed and published.
          </p>
        </div>
      )}

      <style>{`
        .product-moderation-page {
          display: flex;
          flex-direction: column;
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
          border-radius: var(--radius-md);
          padding: 4px;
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
          background-color: #FFFFFF;
          color: var(--color-primary);
          box-shadow: var(--shadow-sm);
        }
        .moderation-queue-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        .moderation-item-card {
          background: #FFFFFF;
          padding: var(--space-5);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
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
          display: flex;
          flex-direction: column;
        }
        .mod-title-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: var(--space-2);
          margin-bottom: 4px;
        }
        .mod-craft-title {
          font-family: var(--font-heading);
          font-size: 1.35rem;
          color: var(--color-text-main);
          line-height: 1.2;
        }
        .mod-price-tag {
          font-family: var(--font-heading);
          font-size: 1.35rem;
          font-weight: 700;
          color: var(--color-primary);
        }
        .mod-artisan-origin-line {
          display: flex;
          align-items: center;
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
        .mod-action-buttons {
          display: flex;
          gap: var(--space-3);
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
          color: #D9381E;
        }
        .rejection-feedback-box {
          margin-top: 14px;
          padding: 12px;
          background: #FDF2F0;
          border: 1px solid #F9C3BE;
          border-radius: var(--radius-md);
        }
      `}</style>
    </div>
  );
};

export default ProductModeration;
