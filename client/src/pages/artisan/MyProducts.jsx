import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { INITIAL_PRODUCTS } from '../../data/mockData';
import { PlusCircle, Edit, Trash2, ExternalLink, AlertTriangle, Sparkles } from 'lucide-react';

const MyProducts = () => {
  const { user } = useAuth();
  const { success, error, info } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchArtisanProducts();
  }, [user]);

  const fetchArtisanProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/products', { artisanId: user?.id || 'artisan_1' });
      if (res && res.success && res.products) {
        setProducts(res.products);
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
    const localCreated = JSON.parse(localStorage.getItem('shilpsetu_demo_added_products') || '[]');
    const defaultProds = INITIAL_PRODUCTS.slice(0, 4);
    setProducts([...localCreated, ...defaultProds]);
  };

  const handleToggleStock = async (productId, currentStatus) => {
    const nextStatus = currentStatus === 'in_stock' ? 'made_to_order' : 'in_stock';
    setProducts((prev) =>
      prev.map((p) =>
        (p._id || p.id) === productId ? { ...p, availability: nextStatus } : p
      )
    );
    try {
      await api.patch(`/products/${productId}`, { availability: nextStatus }).catch(() => {});
    } catch {}
    success(
      nextStatus === 'in_stock'
        ? 'Stock updated: In Stock & Ready to Ship!'
        : 'Stock updated: Made to Order (Out of Stock)'
    );
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this handcrafted listing?')) {
      return;
    }

    try {
      await api.delete(`/products/${productId}`);
      success('Product deleted successfully.');
      setProducts((prev) => prev.filter((p) => (p._id || p.id) !== productId));
    } catch {
      // Local removal
      setProducts((prev) => prev.filter((p) => (p._id || p.id) !== productId));
      const local = JSON.parse(localStorage.getItem('shilpsetu_demo_added_products') || '[]');
      localStorage.setItem(
        'shilpsetu_demo_added_products',
        JSON.stringify(local.filter((p) => (p._id || p.id) !== productId))
      );
      success('Product removed from workshop.');
    }
  };

  return (
    <div className="artisan-products-page">
      <div className="page-header-flex">
        <div>
          <h1 className="artisan-page-title">My Handcrafted Catalog</h1>
          <p className="artisan-page-sub">
            Review moderation status, edit details, or publish new traditional crafts.
          </p>
        </div>
        <Link to="/artisan/add-product" className="btn btn-primary">
          <PlusCircle size={18} /> Add New Craft
        </Link>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div className="spinner" style={{ margin: '0 auto 12px' }} />
          <p>Loading your workshop crafts...</p>
        </div>
      ) : products.length > 0 ? (
        <div className="artisan-products-grid">
          {products.map((prod) => {
            const id = prod._id || prod.id;
            const imgUrl = prod.images?.[0]?.url || prod.images?.[0] || '/logo.svg';

            return (
              <div key={id} className="artisan-product-item card">
                <div className="item-thumb-box">
                  <img src={imgUrl} alt={prod.title} className="item-thumb-img" />
                  <span className={`item-status-pill badge badge-${prod.moderationStatus === 'approved' ? 'approved' : prod.moderationStatus === 'rejected' ? 'rejected' : 'pending'}`}>
                    {prod.moderationStatus.toUpperCase()}
                  </span>
                </div>

                <div className="item-content-body">
                  <div className="item-category-line">
                    <span>{prod.category}</span>
                    <span>•</span>
                    <span>{prod.region}</span>
                  </div>

                  <h3 className="item-title">{prod.title}</h3>
                  <div className="item-price-stock-row">
                    <span className="item-price">₹{prod.price.toLocaleString('en-IN')}</span>
                    <button
                      type="button"
                      onClick={() => handleToggleStock(id, prod.availability || 'in_stock')}
                      className={`stock-pill-btn ${(prod.availability || 'in_stock') === 'in_stock' ? 'in-stock' : 'out-stock'}`}
                      title="Click to toggle Stock Status"
                    >
                      <span className="dot" />
                      <span>{(prod.availability || 'in_stock') === 'in_stock' ? 'In Stock' : 'Made to Order'}</span>
                    </button>
                  </div>

                  {prod.moderationStatus === 'pending' && (
                    <div className="moderation-notice pending">
                      <span>⏳ Under review by ShilpSetu Admin team.</span>
                    </div>
                  )}

                  {prod.moderationStatus === 'rejected' && (
                    <div className="moderation-notice rejected">
                      <AlertTriangle size={14} />
                      <span>{prod.moderationFeedback || 'Needs clearer photos of craft process.'}</span>
                    </div>
                  )}

                  <div className="item-actions-row">
                    <Link to={`/products/${id}`} className="btn btn-secondary btn-sm" target="_blank">
                      <ExternalLink size={14} /> View
                    </Link>
                    <Link to={`/artisan/edit-product/${id}`} className="btn btn-outline btn-sm">
                      <Edit size={14} /> Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(id)}
                      className="btn btn-ghost btn-sm delete-btn"
                      title="Delete Product"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-state card" style={{ background: 'var(--color-bg-card)', padding: '60px 24px' }}>
          <div className="empty-state-icon">
            <Sparkles size={32} />
          </div>
          <h3 className="empty-state-title">No Crafts Added Yet</h3>
          <p className="empty-state-text">
            Start listing your traditional pottery, paintings, textiles, or woodcrafts to reach heritage lovers worldwide.
          </p>
          <Link to="/artisan/add-product" className="btn btn-primary">
            <PlusCircle size={18} /> Add Your First Craft
          </Link>
        </div>
      )}

      <style>{`
        .artisan-products-page {
          display: flex;
          flex-direction: column;
        }
        .page-header-flex {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: var(--space-6);
          flex-wrap: wrap;
          gap: var(--space-3);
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
        .artisan-products-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-4);
        }
        @media (min-width: 640px) {
          .artisan-products-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (min-width: 1200px) {
          .artisan-products-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
        .artisan-product-item {
          background-color: var(--color-bg-card);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          transition: background-color var(--transition-normal);
        }
        .item-thumb-box {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 10;
          background: var(--color-bg-secondary);
        }
        .item-thumb-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .item-status-pill {
          position: absolute;
          top: 10px;
          right: 10px;
        }
        .item-content-body {
          padding: var(--space-4);
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .item-category-line {
          display: flex;
          gap: 6px;
          font-size: 0.72rem;
          color: var(--color-text-muted);
          text-transform: uppercase;
          margin-bottom: 4px;
        }
        .item-title {
          font-family: var(--font-body);
          font-size: 0.95rem;
          font-weight: 600;
          color: var(--color-text-main);
          margin-bottom: 6px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .item-price-stock-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-3);
          gap: 8px;
        }
        .item-price {
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--color-primary);
        }
        .stock-pill-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          border: none;
          padding: 3px 8px;
          border-radius: 999px;
          cursor: pointer;
          font-size: 0.72rem;
          font-weight: 600;
          transition: all 0.2s ease;
        }
        .stock-pill-btn.in-stock {
          background: #DCFCE7;
          color: #15803D;
        }
        .stock-pill-btn.out-stock {
          background: #FEF3C7;
          color: #B45309;
        }
        .stock-pill-btn .dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
        }
        .stock-pill-btn.in-stock .dot {
          background: #16A34A;
        }
        .stock-pill-btn.out-stock .dot {
          background: #D97706;
        }
        .moderation-notice {
          padding: 8px 10px;
          border-radius: var(--radius-sm);
          font-size: 0.75rem;
          margin-bottom: var(--space-3);
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .moderation-notice.pending {
          background-color: var(--status-pending-bg);
          color: var(--status-pending-text);
          border: 1px solid var(--status-pending-border);
        }
        .moderation-notice.rejected {
          background-color: var(--status-rejected-bg);
          color: var(--status-rejected-text);
          border: 1px solid var(--status-rejected-border);
        }
        .item-actions-row {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          margin-top: auto;
          padding-top: var(--space-3);
          border-top: 1px solid var(--color-border-subtle);
        }
        .delete-btn {
          color: #C0392B;
          margin-left: auto;
        }
      `}</style>
    </div>
  );
};

export default MyProducts;
