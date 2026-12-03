import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { INITIAL_CATEGORIES } from '../../data/mockData';
import {
  Tag,
  PlusCircle,
  Edit3,
  Trash2,
  ShieldCheck,
  MapPin,
  X,
  Save,
} from 'lucide-react';

const ManageCategories = () => {
  const { success, error } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add / Edit Form Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [originState, setOriginState] = useState('');
  const [description, setDescription] = useState('');
  const [giTagProtected, setGiTagProtected] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/categories');
      if (res && res.success && res.categories) {
        setCategories(res.categories);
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
    setCategories(
      INITIAL_CATEGORIES.map((c) => ({
        _id: c.id,
        name: c.name,
        slug: c.slug,
        originState: c.originState || 'India',
        description: c.description || 'Traditional Indian heritage craft hub.',
        giTagProtected: Boolean(c.giTagProtected),
        isActive: true,
      }))
    );
  };

  const openAddModal = () => {
    setEditingId(null);
    setName('');
    setOriginState('');
    setDescription('');
    setGiTagProtected(true);
    setIsActive(true);
    setModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingId(cat._id);
    setName(cat.name || '');
    setOriginState(cat.originState || '');
    setDescription(cat.description || '');
    setGiTagProtected(Boolean(cat.giTagProtected));
    setIsActive(cat.isActive !== false);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) {
      error('Please enter category name and description.');
      return;
    }

    setSaving(true);
    const payload = {
      name: name.trim(),
      originState: originState.trim() || 'India',
      description: description.trim(),
      giTagProtected,
      isActive,
    };

    try {
      if (editingId) {
        const res = await api.patch(`/admin/categories/${editingId}`, payload);
        if (!res?.success) throw new Error(res?.message || 'Update failed');
        setCategories((prev) =>
          prev.map((c) => (c._id === editingId ? res.category : c))
        );
        success('Category updated successfully!');
      } else {
        const res = await api.post('/admin/categories', payload);
        if (!res?.success) throw new Error(res?.message || 'Creation failed');
        setCategories((prev) => [...prev, res.category]);
        success('New heritage category added!');
      }
      setModalOpen(false);
    } catch (err) {
      if (err?.status && err.status >= 400 && err.status < 500) {
        error(err.message || 'Could not save category.');
        setSaving(false);
        return;
      }

      // Offline demo fallback
      if (editingId) {
        setCategories((prev) =>
          prev.map((c) => (c._id === editingId ? { ...c, ...payload } : c))
        );
        success('Category updated.');
      } else {
        setCategories((prev) => [
          ...prev,
          { _id: 'cat_' + Date.now(), slug: name.toLowerCase().replace(/\s+/g, '-'), ...payload },
        ]);
        success('New category added.');
      }
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleGiTag = async (cat) => {
    const nextVal = !cat.giTagProtected;
    try {
      const res = await api.patch(`/admin/categories/${cat._id}`, { giTagProtected: nextVal });
      if (!res?.success) throw new Error('Update failed');
      setCategories((prev) =>
        prev.map((c) => (c._id === cat._id ? { ...c, giTagProtected: nextVal } : c))
      );
      success(`${cat.name}: GI-Tag ${nextVal ? 'enabled' : 'disabled'}.`);
    } catch {
      setCategories((prev) =>
        prev.map((c) => (c._id === cat._id ? { ...c, giTagProtected: nextVal } : c))
      );
      success(`${cat.name}: GI-Tag ${nextVal ? 'enabled' : 'disabled'}.`);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category '${cat.name}'?`)) return;
    try {
      const res = await api.delete(`/admin/categories/${cat._id}`);
      if (!res?.success) throw new Error('Delete failed');
      setCategories((prev) => prev.filter((c) => c._id !== cat._id));
      success('Category deleted.');
    } catch {
      setCategories((prev) => prev.filter((c) => c._id !== cat._id));
      success('Category removed.');
    }
  };

  return (
    <div className="manage-categories-page">
      <div className="page-header-flex">
        <div>
          <h1 className="admin-page-title">Category &amp; Heritage Hub Manager</h1>
          <p className="admin-page-sub">
            Create craft hubs, assign GI-Tag protection badges, and manage regional origin metadata.
          </p>
        </div>

        <button type="button" onClick={openAddModal} className="btn btn-primary">
          <PlusCircle size={17} /> Add Craft Category
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div className="spinner" style={{ margin: '0 auto 12px' }} />
          <p>Loading craft categories...</p>
        </div>
      ) : (
        <div className="categories-admin-grid">
          {categories.map((cat) => (
            <div key={cat._id} className="category-admin-card card">
              <div className="cat-card-top">
                <div>
                  <span className={`cat-active-pill ${cat.isActive !== false ? 'on' : 'off'}`}>
                    {cat.isActive !== false ? 'ACTIVE' : 'HIDDEN'}
                  </span>
                  <h3 className="cat-card-title">{cat.name}</h3>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleGiTag(cat)}
                  className={`gi-toggle-chip ${cat.giTagProtected ? 'gi-on' : 'gi-off'}`}
                  title="Click to toggle GI-Tag protection badge"
                >
                  <ShieldCheck size={14} />
                  <span>{cat.giTagProtected ? 'GI-Tag ON' : 'GI-Tag OFF'}</span>
                </button>
              </div>

              <div className="cat-origin-line">
                <MapPin size={13} color="var(--color-primary)" />
                <span>{cat.originState || 'Pan-India Hub'}</span>
              </div>

              <p className="cat-card-desc">{cat.description}</p>

              <div className="cat-card-actions">
                <button
                  type="button"
                  onClick={() => openEditModal(cat)}
                  className="btn btn-secondary btn-sm"
                >
                  <Edit3 size={14} /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat)}
                  className="btn btn-secondary btn-sm delete-cat-btn"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Category Modal */}
      {modalOpen && (
        <div className="cat-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="cat-modal-dialog card" onClick={(e) => e.stopPropagation()}>
            <div className="cat-modal-head">
              <div className="modal-title-flex">
                <Tag size={18} color="var(--color-primary)" />
                <h3>{editingId ? 'Edit Craft Category' : 'Add New Heritage Category'}</h3>
              </div>
              <button type="button" onClick={() => setModalOpen(false)} className="close-modal-x">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="cat-modal-form">
              <div className="form-group">
                <label className="form-label">Category Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Channapatna Wooden Toys"
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Origin State / Hub *</label>
                <input
                  type="text"
                  value={originState}
                  onChange={(e) => setOriginState(e.target.value)}
                  placeholder="e.g. Karnataka"
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Heritage Description *</label>
                <textarea
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Briefly describe the craft history, technique, and materials..."
                  className="form-textarea"
                  required
                />
              </div>

              <div className="cat-toggles-row">
                <label className="cat-check-label">
                  <input
                    type="checkbox"
                    checked={giTagProtected}
                    onChange={(e) => setGiTagProtected(e.target.checked)}
                  />
                  <span>GI-Tag Protected Craft</span>
                </label>

                <label className="cat-check-label">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                  />
                  <span>Active on Website</span>
                </label>
              </div>

              <div className="cat-modal-foot">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-secondary btn-sm"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
                  <Save size={15} /> {saving ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .manage-categories-page {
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
          gap: var(--space-4);
          margin-bottom: var(--space-6);
        }
        .categories-admin-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-4);
        }
        @media (min-width: 700px) {
          .categories-admin-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (min-width: 1120px) {
          .categories-admin-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        .category-admin-card {
          background-color: var(--color-bg-card);
          padding: var(--space-5);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .cat-card-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 10px;
        }
        .cat-active-pill {
          font-size: 0.65rem;
          font-weight: 700;
          padding: 2px 7px;
          border-radius: var(--radius-full);
          display: inline-block;
          margin-bottom: 4px;
        }
        .cat-active-pill.on { background: #DCFCE7; color: #15803D; }
        .cat-active-pill.off { background: #FEE2E2; color: #B91C1C; }
        .cat-card-title {
          font-family: var(--font-heading);
          font-size: 1.25rem;
          color: var(--color-text-main);
          margin: 0;
        }
        .gi-toggle-chip {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          border: none;
          padding: 5px 10px;
          border-radius: var(--radius-full);
          font-size: 0.72rem;
          font-weight: 700;
          cursor: pointer;
          flex-shrink: 0;
        }
        .gi-toggle-chip.gi-on {
          background: #FEF3C7;
          color: #92400E;
        }
        .gi-toggle-chip.gi-off {
          background: var(--color-bg-secondary);
          color: var(--color-text-muted);
        }
        .cat-origin-line {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--color-text-secondary);
        }
        .cat-card-desc {
          font-size: 0.84rem;
          color: var(--color-text-muted);
          line-height: 1.5;
          flex: 1;
        }
        .cat-card-actions {
          display: flex;
          gap: 8px;
          padding-top: 10px;
          border-top: 1px solid var(--color-border-subtle);
        }
        .delete-cat-btn {
          color: #D9381E !important;
        }

        /* Modal */
        .cat-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(15, 12, 10, 0.7);
          backdrop-filter: blur(4px);
          z-index: var(--z-modal);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        .cat-modal-dialog {
          background-color: var(--color-bg-card);
          width: 100%;
          max-width: 480px;
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          padding: var(--space-5);
        }
        .cat-modal-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 12px;
          margin-bottom: 14px;
          border-bottom: 1px solid var(--color-border);
        }
        .modal-title-flex {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .modal-title-flex h3 {
          font-family: var(--font-heading);
          font-size: 1.3rem;
          margin: 0;
        }
        .close-modal-x {
          background: none;
          border: none;
          color: var(--color-text-muted);
          cursor: pointer;
        }
        .cat-modal-form {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .cat-toggles-row {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
        }
        .cat-check-label {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
        }
        .cat-modal-foot {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 6px;
        }
      `}</style>
    </div>
  );
};

export default ManageCategories;
