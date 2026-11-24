import React, { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { INITIAL_ARTISANS, INITIAL_CATEGORIES } from '../data/mockData';
import { Sparkles, Send, CheckCircle2, Calendar, Phone, ArrowLeft } from 'lucide-react';

const CustomOrder = () => {
  const [searchParams] = useSearchParams();
  const preselectedArtisanId = searchParams.get('artisan') || '';
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { success, error, info } = useToast();

  const [selectedArtisanId, setSelectedArtisanId] = useState(preselectedArtisanId);
  const [selectedCategory, setSelectedCategory] = useState('Blue Pottery');
  const [dimensions, setDimensions] = useState('');
  const [preferredColors, setPreferredColors] = useState('');
  const [deadlineDate, setDeadlineDate] = useState('');
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');
  const [contactPref, setContactPref] = useState('whatsapp');
  const [phone, setPhone] = useState(user?.phone || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      info('Please log in or create an account to submit a custom order.');
      navigate('/login?redirect=/custom-order');
      return;
    }

    if (!message.trim()) {
      error('Please write a brief description of what you wish to create.');
      return;
    }

    setIsSubmitting(true);
    try {
      const artisanTarget = selectedArtisanId || INITIAL_ARTISANS[0]._id;

      const payload = {
        artisanId: artisanTarget,
        type: 'custom_order',
        message: message.trim(),
        budget: budget ? Number(budget) : undefined,
        contactPreference: contactPref,
        customerPhone: phone.trim(),
        customRequirements: {
          category: selectedCategory,
          dimensions: dimensions.trim(),
          preferredColors: preferredColors.trim(),
          deadlineDate: deadlineDate || null,
        },
      };

      const res = await api.post('/enquiries', payload);
      if (res && res.success) {
        setIsSubmitted(true);
        success('Custom order request submitted successfully!');
      } else {
        throw new Error(res?.message || 'Failed to submit order');
      }
    } catch {
      // Offline fallback: save locally
      const existing = JSON.parse(localStorage.getItem('shilpsetu_demo_enquiries') || '[]');
      existing.unshift({
        _id: 'custom_enq_' + Date.now(),
        type: 'custom_order',
        category: selectedCategory,
        message,
        budget,
        status: 'new',
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('shilpsetu_demo_enquiries', JSON.stringify(existing));
      setIsSubmitted(true);
      success('Custom order submitted! The artisan will review your custom craft request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="container" style={{ padding: '80px 0', maxWidth: '600px', textAlign: 'center' }}>
        <div className="card" style={{ padding: '40px', background: '#FFFFFF' }}>
          <CheckCircle2 size={56} color="var(--color-green)" style={{ margin: '0 auto 16px' }} />
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', marginBottom: '8px' }}>
            Commission Request Received!
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '24px', lineHeight: 1.6 }}>
            Thank you! Your custom order specifications have been forwarded directly to the master craftsman. You can monitor progress and chat updates in your customer dashboard.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link to="/customer/enquiries" className="btn btn-primary">
              View My Enquiries
            </Link>
            <Link to="/explore" className="btn btn-secondary">
              Continue Browsing
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="custom-order-page">
      <div className="custom-header-strip">
        <div className="container">
          <div className="custom-badge-pill">
            <Sparkles size={14} /> Bespoke Commissioning
          </div>
          <h1 className="custom-title">Commission a Custom Heritage Masterpiece</h1>
          <p className="custom-subtitle">
            Collaborate directly with traditional Indian artisans for customized bridal sets, bespoke temple decor, ancestral portrait paintings, or architectural wood carvings.
          </p>
        </div>
      </div>

      <div className="container form-body-container">
        <form onSubmit={handleSubmit} className="custom-order-form card">
          <h2 className="form-legend-title">Craft Specifications</h2>

          <div className="form-grid-2col">
            {/* Craft Category */}
            <div className="form-group">
              <label className="form-label">Craft Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="form-select"
                required
              >
                {INITIAL_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Artisan Choice */}
            <div className="form-group">
              <label className="form-label">Preferred Artisan Workshop</label>
              <select
                value={selectedArtisanId}
                onChange={(e) => setSelectedArtisanId(e.target.value)}
                className="form-select"
              >
                <option value="">Any Verified Master Artisan</option>
                {INITIAL_ARTISANS.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.displayName} ({a.location.city})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description of Requirements */}
          <div className="form-group">
            <label className="form-label">
              Detailed Craft Description & Concept
              <span className="form-help">Explain motifs, purpose, and special cultural requirements</span>
            </label>
            <textarea
              rows="5"
              placeholder="e.g. We require a set of 12 hand-carved Sheesham wood panels featuring peacock and lotus motifs with brass wire inlay for our living room entrance..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="form-textarea"
              required
            />
          </div>

          <div className="form-grid-2col">
            {/* Dimensions */}
            <div className="form-group">
              <label className="form-label">Dimensions / Sizing (Optional)</label>
              <input
                type="text"
                placeholder="e.g. 24 x 18 inches / Height 15 cm"
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                className="form-input"
              />
            </div>

            {/* Colors */}
            <div className="form-group">
              <label className="form-label">Preferred Natural Colors (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Turquoise blue, ochre yellow, antique gold"
                value={preferredColors}
                onChange={(e) => setPreferredColors(e.target.value)}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-grid-2col">
            {/* Target Budget */}
            <div className="form-group">
              <label className="form-label">Estimated Budget in INR (₹)</label>
              <input
                type="number"
                placeholder="₹ e.g. 5000"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="form-input"
              />
            </div>

            {/* Deadline */}
            <div className="form-group">
              <label className="form-label">Target Completion Date (Optional)</label>
              <input
                type="date"
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
                className="form-input"
              />
            </div>
          </div>

          {/* Contact Details */}
          <div className="form-grid-2col">
            <div className="form-group">
              <label className="form-label">WhatsApp Contact Number</label>
              <input
                type="tel"
                placeholder="+91 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Preferred Communication Mode</label>
              <select
                value={contactPref}
                onChange={(e) => setContactPref(e.target.value)}
                className="form-select"
              >
                <option value="whatsapp">WhatsApp Direct Message</option>
                <option value="phone">Direct Phone Call</option>
                <option value="email">Email</option>
              </select>
            </div>
          </div>

          <div className="form-actions-bar">
            <Link to="/explore" className="btn btn-secondary">
              <ArrowLeft size={16} /> Back to Catalogue
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary btn-lg"
              style={{ flex: 1 }}
            >
              <Send size={18} /> {isSubmitting ? 'Submitting Request...' : 'Submit Custom Order Request'}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .custom-order-page {
          background-color: var(--color-bg-main);
          min-height: 80vh;
          padding-bottom: var(--space-16);
        }
        .custom-header-strip {
          background: linear-gradient(180deg, #F9F5EE 0%, #F5ECE0 100%);
          padding: var(--space-8) 0 var(--space-6);
          border-bottom: 1px solid var(--color-border);
          text-align: center;
        }
        .custom-badge-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--color-gold-dark);
          background: #FFFFFF;
          border: 1px solid var(--color-gold-border);
          padding: 4px 12px;
          border-radius: var(--radius-full);
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: var(--space-3);
        }
        .custom-title {
          font-family: var(--font-heading);
          font-size: clamp(1.8rem, 3vw + 0.5rem, 2.75rem);
          color: var(--color-text-main);
          margin-bottom: var(--space-2);
        }
        .custom-subtitle {
          font-size: var(--text-sm);
          color: var(--color-text-muted);
          max-width: 650px;
          margin: 0 auto;
          line-height: 1.6;
        }
        .form-body-container {
          max-width: 760px;
          margin-top: var(--space-8);
        }
        .custom-order-form {
          background: #FFFFFF;
          padding: var(--space-8);
          border-radius: var(--radius-xl);
        }
        .form-legend-title {
          font-family: var(--font-heading);
          font-size: 1.5rem;
          color: var(--color-text-main);
          margin-bottom: var(--space-6);
          padding-bottom: var(--space-2);
          border-bottom: 1px solid var(--color-border);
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
        .form-actions-bar {
          display: flex;
          gap: var(--space-4);
          margin-top: var(--space-6);
          align-items: center;
        }
      `}</style>
    </div>
  );
};

export default CustomOrder;
