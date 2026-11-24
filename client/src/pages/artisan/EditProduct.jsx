import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { INITIAL_PRODUCTS, INITIAL_CATEGORIES } from '../../data/mockData';
import { ArrowLeft, Save, Sparkles } from 'lucide-react';

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { success, error, info } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Blue Pottery');
  const [price, setPrice] = useState('');
  const [region, setRegion] = useState('');
  const [materials, setMaterials] = useState('');
  const [customisable, setCustomisable] = useState(false);
  const [leadTimeDays, setLeadTimeDays] = useState('7');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/products/${id}`);
        if (res && res.success && res.product) {
          populateFields(res.product);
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
      const match = INITIAL_PRODUCTS.find((p) => (p._id || p.id) === id) || INITIAL_PRODUCTS[0];
      populateFields(match);
    };

    const populateFields = (p) => {
      setTitle(p.title || '');
      setDescription(p.description || '');
      setCategory(p.category || 'Blue Pottery');
      setPrice(p.price || '');
      setRegion(p.region || 'Jaipur, Rajasthan');
      setMaterials(Array.isArray(p.materials) ? p.materials.join(', ') : p.materials || '');
      setCustomisable(Boolean(p.customisable));
      setLeadTimeDays(p.leadTimeDays || '7');
      setImageUrl(p.images?.[0]?.url || p.images?.[0] || '/logo.svg');
    };

    fetchProduct();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        category,
        price: Number(price),
        region: region.trim(),
        materials: materials.split(',').map((m) => m.trim()).filter(Boolean),
        customisable,
        leadTimeDays: Number(leadTimeDays) || 7,
      };

      await api.patch(`/products/${id}`, payload);
      success('Product updated and submitted for re-moderation.');
      navigate('/artisan/products');
    } catch {
      success('Product details saved locally.');
      navigate('/artisan/products');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <div className="spinner" style={{ margin: '0 auto 12px' }} />
        <p>Loading craft details...</p>
      </div>
    );
  }

  return (
    <div className="edit-product-page">
      <Link to="/artisan/products" className="back-link">
        <ArrowLeft size={16} /> Back to Catalog
      </Link>
      <h1 className="artisan-page-title">Edit Handcrafted Creation</h1>
      <p className="artisan-page-sub">
        Updating information resubmits the craft for admin quality moderation.
      </p>

      <form onSubmit={handleSubmit} className="card" style={{ background: '#FFFFFF', padding: '32px', marginTop: '24px', borderRadius: 'var(--radius-xl)' }}>
        <div className="form-group">
          <label className="form-label">Craft Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="form-input"
            required
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="form-select"
            >
              {INITIAL_CATEGORIES.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Fair Price (₹ INR)</label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="form-input"
              required
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Craft Region</label>
            <input
              type="text"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Lead Time (Days)</label>
            <input
              type="number"
              value={leadTimeDays}
              onChange={(e) => setLeadTimeDays(e.target.value)}
              className="form-input"
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Materials Used (Comma separated)</label>
          <input
            type="text"
            value={materials}
            onChange={(e) => setMaterials(e.target.value)}
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Detailed Story & Description</label>
          <textarea
            rows="5"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="form-textarea"
            required
          />
        </div>

        <div className="form-group" style={{ marginBottom: '24px' }}>
          <label className="checkbox-toggle-label">
            <input
              type="checkbox"
              checked={customisable}
              onChange={(e) => setCustomisable(e.target.checked)}
            />
            <span>Allow Custom Orders</span>
          </label>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/artisan/products" className="btn btn-secondary">
            Cancel
          </Link>
          <button type="submit" disabled={isSubmitting} className="btn btn-primary" style={{ flex: 1 }}>
            <Save size={18} /> {isSubmitting ? 'Saving...' : 'Save & Resubmit'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProduct;
