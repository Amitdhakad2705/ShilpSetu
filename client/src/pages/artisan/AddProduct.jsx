import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { INITIAL_CATEGORIES } from '../../data/mockData';
import { PlusCircle, Upload, ArrowLeft, Sparkles, CheckCircle2 } from 'lucide-react';

const AddProduct = () => {
  const { user } = useAuth();
  const { success, error, info } = useToast();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Blue Pottery');
  const [price, setPrice] = useState('');
  const [region, setRegion] = useState('Jaipur, Rajasthan');
  const [materials, setMaterials] = useState('');
  const [customisable, setCustomisable] = useState(false);
  const [availability, setAvailability] = useState('in_stock');
  const [leadTimeDays, setLeadTimeDays] = useState('7');
  const [imageUrl, setImageUrl] = useState('/images/crafts/photo-1651388318722-adde69b08475.avif');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sample quick image picker options from the uploaded craft archive
  const presetImages = [
    { label: 'Blue Pottery Plate', url: '/images/crafts/photo-1651388318722-adde69b08475.avif' },
    { label: 'Madhubani Canvas', url: '/images/crafts/photo-1692481642832-1952101f74ab.avif' },
    { label: 'Terracotta Kettle', url: '/images/crafts/premium_photo-1677534712375-21ec7a460a71.avif' },
    { label: 'Carved Wood Box', url: '/images/crafts/premium_photo-1679811677744-c48e8d887fa5.avif' },
    { label: 'Brass Peacock Lamp', url: '/images/crafts/photo-1699550887507-33dafaaa26ba.avif' },
    { label: 'Banarasi Silk Dupatta', url: '/images/crafts/premium_photo-1780945906632-1311195451b0.avif' },
  ];

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      info('Uploading craft photo...');
      const res = await api.upload('/upload', formData);
      if (res && res.success && res.url) {
        setImageUrl(res.url);
        success('Image uploaded successfully!');
      }
    } catch {
      // Local preview fallback
      const localPreview = URL.createObjectURL(file);
      setImageUrl(localPreview);
      info('Image preview generated for submission.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !description.trim() || !price) {
      error('Please complete all mandatory craft information.');
      return;
    }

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
        availability,
        leadTimeDays: Number(leadTimeDays) || 7,
        images: [{ url: imageUrl, isPrimary: true, altText: title }],
      };

      const res = await api.post('/products', payload);
      if (res && res.success) {
        success('Craft submitted successfully! It is now pending admin moderation.');
        navigate('/artisan/products');
      } else {
        throw new Error(res?.message || 'Failed to add product');
      }
    } catch (err) {
      // Offline fallback: save to localStorage for demo
      const newCraft = {
        _id: 'prod_' + Date.now(),
        artisanId: { name: user?.name || 'Master Artisan' },
        title,
        description,
        category,
        price: Number(price),
        region,
        materials: materials.split(',').map((m) => m.trim()).filter(Boolean),
        customisable,
        availability,
        leadTimeDays: Number(leadTimeDays) || 7,
        images: [{ url: imageUrl, isPrimary: true }],
        moderationStatus: 'pending',
      };
      const existing = JSON.parse(localStorage.getItem('shilpsetu_demo_added_products') || '[]');
      existing.unshift(newCraft);
      localStorage.setItem('shilpsetu_demo_added_products', JSON.stringify(existing));

      success('Craft submitted successfully! Saved in your pending queue for moderation.');
      navigate('/artisan/products');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="add-product-page">
      <div className="page-header-flex">
        <div>
          <Link to="/artisan/products" className="back-link">
            <ArrowLeft size={16} /> Back to Products
          </Link>
          <h1 className="artisan-page-title">Publish New Handcrafted Creation</h1>
          <p className="artisan-page-sub">
            Submissions are verified by the admin team before appearing in the public catalogue.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="add-product-form card">
        <h2 className="form-legend-title">Craft Details</h2>

        <div className="form-group">
          <label className="form-label">Product Title</label>
          <input
            type="text"
            placeholder="e.g. Hand-Painted Jaipur Blue Pottery Wall Plate (10-inch)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="form-input"
            required
          />
        </div>

        <div className="form-grid-2col">
          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="form-select"
              required
            >
              {INITIAL_CATEGORIES.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Fair Artisan Price (₹ INR)</label>
            <input
              type="number"
              placeholder="e.g. 1850"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="form-input"
              required
              min="1"
            />
          </div>
        </div>

        <div className="form-grid-2col">
          <div className="form-group">
            <label className="form-label">Craft Region / Town of Origin</label>
            <input
              type="text"
              placeholder="e.g. Jaipur, Rajasthan"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Estimated Lead Time (Days)</label>
            <input
              type="number"
              min="1"
              value={leadTimeDays}
              onChange={(e) => setLeadTimeDays(e.target.value)}
              className="form-input"
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">
            Authentic Materials Used
            <span className="form-help">Separate with commas (e.g. Quartz Powder, Fuller’s Earth, Cobalt Oxide)</span>
          </label>
          <input
            type="text"
            placeholder="Quartz Powder, Natural Glass, Cobalt Oxide"
            value={materials}
            onChange={(e) => setMaterials(e.target.value)}
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            Heritage Craft Description & Technique
            <span className="form-help">Explain firing temperatures, hand-painting steps, or loom traditions</span>
          </label>
          <textarea
            rows="5"
            placeholder="Describe the cultural lineage, techniques, and care instructions..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="form-textarea"
            required
          />
        </div>

        {/* Image Selection & Upload Section */}
        <div className="form-group image-selection-group">
          <label className="form-label">Product Visual (Primary Craft Image)</label>
          <div className="image-preview-picker-row">
            <div className="current-preview-box">
              <img src={imageUrl} alt="Selected Craft" className="preview-img" />
            </div>

            <div className="image-pick-options">
              <p className="pick-label">Select from authentic uploaded craft gallery:</p>
              <div className="preset-images-pills">
                {presetImages.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setImageUrl(preset.url)}
                    className={`preset-pill ${imageUrl === preset.url ? 'active' : ''}`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="custom-upload-field">
                <label className="btn btn-secondary btn-sm upload-file-btn">
                  <Upload size={16} /> Upload Custom Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Toggles */}
        <div className="toggles-row">
          <label className="checkbox-toggle-label">
            <input
              type="checkbox"
              checked={customisable}
              onChange={(e) => setCustomisable(e.target.checked)}
            />
            <span>Allow Custom Bespoke Requests for this Craft</span>
          </label>
        </div>

        <div className="form-actions-bar">
          <Link to="/artisan/products" className="btn btn-secondary">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary btn-lg"
            style={{ flex: 1 }}
          >
            <PlusCircle size={18} /> {isSubmitting ? 'Submitting to Queue...' : 'Submit for Admin Moderation'}
          </button>
        </div>
      </form>

      <style>{`
        .add-product-page {
          display: flex;
          flex-direction: column;
        }
        .back-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 0.8rem;
          color: var(--color-text-muted);
          margin-bottom: 6px;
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
        .add-product-form {
          background-color: var(--color-bg-card);
          padding: var(--space-8);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          margin-top: var(--space-6);
          transition: background-color var(--transition-normal);
        }
        .form-legend-title {
          font-family: var(--font-heading);
          font-size: 1.4rem;
          padding-bottom: var(--space-2);
          border-bottom: 1px solid var(--color-border);
          margin-bottom: var(--space-6);
        }
        .form-grid-2col {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-4);
        }
        @media (min-width: 640px) {
          .form-grid-2col {
            grid-template-columns: 1fr 1fr;
          }
        }
        .image-preview-picker-row {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
          background: var(--color-bg-main);
          padding: var(--space-4);
          border-radius: var(--radius-md);
          border: 1px solid var(--color-border);
        }
        @media (min-width: 640px) {
          .image-preview-picker-row {
            flex-direction: row;
            align-items: center;
          }
        }
        .current-preview-box {
          width: 120px;
          height: 120px;
          border-radius: var(--radius-md);
          overflow: hidden;
          background-color: var(--color-bg-card);
          flex-shrink: 0;
          border: 2px solid var(--color-primary);
        }
        .preview-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .image-pick-options {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .pick-label {
          font-size: 0.78rem;
          font-weight: 600;
          color: var(--color-text-secondary);
        }
        .preset-images-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .preset-pill {
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-border);
          color: var(--color-text-main);
          font-size: 0.72rem;
          padding: 4px 8px;
          border-radius: var(--radius-sm);
          cursor: pointer;
        }
        .preset-pill.active {
          background: var(--color-primary);
          color: #FFFFFF;
          border-color: var(--color-primary);
        }
        .upload-file-btn {
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .toggles-row {
          margin-bottom: var(--space-6);
        }
        .form-actions-bar {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          padding-top: var(--space-4);
          border-top: 1px solid var(--color-border);
        }
      `}</style>
    </div>
  );
};

export default AddProduct;
