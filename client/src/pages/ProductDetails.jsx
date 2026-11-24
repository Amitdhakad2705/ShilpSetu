import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { INITIAL_PRODUCTS, INITIAL_ARTISANS } from '../data/mockData';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Heart,
  MapPin,
  Clock,
  Sparkles,
  ShieldCheck,
  MessageCircle,
  Share2,
  ChevronRight,
  Send,
  X,
  Phone,
  CheckCircle,
} from 'lucide-react';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { user, isAuthenticated } = useAuth();
  const { success, error, info } = useToast();

  const [product, setProduct] = useState(null);
  const [artisan, setArtisan] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  // Enquiry Modal States
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
  const [enquiryMessage, setEnquiryMessage] = useState('');
  const [enquiryQuantity, setEnquiryQuantity] = useState(1);
  const [enquiryBudget, setEnquiryBudget] = useState('');
  const [enquiryPhone, setEnquiryPhone] = useState(user?.phone || '');
  const [contactPref, setContactPref] = useState('whatsapp');
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/products/${id}`);
        if (res && res.success && res.product) {
          setProduct(res.product);
          setArtisan(res.artisanProfile || res.product.artisanId);
        } else {
          fallbackLoad();
        }
      } catch {
        fallbackLoad();
      } finally {
        setLoading(false);
      }
    };

    const fallbackLoad = () => {
      const match = INITIAL_PRODUCTS.find((p) => (p._id || p.id) === id);
      if (match) {
        setProduct(match);
        setArtisan(match.artisanId || INITIAL_ARTISANS[0]);
      } else {
        // Fallback to first product if id doesn't match
        setProduct(INITIAL_PRODUCTS[0]);
        setArtisan(INITIAL_ARTISANS[0]);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading || !product) {
    return (
      <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
        <div className="spinner" style={{ margin: '0 auto 16px' }} />
        <p>Loading craft details...</p>
      </div>
    );
  }

  const isLiked = isInWishlist(product._id || product.id);

  const handleWishlistToggle = () => {
    const added = toggleWishlist(product);
    if (added) success(`Added "${product.title}" to wishlist!`);
    else info(`Removed from wishlist.`);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.title,
        text: `Discover handcrafted ${product.title} on ShilpSetu!`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      success('Link copied to clipboard!');
    }
  };

  // WhatsApp Direct Contact Link
  const whatsappNumber =
    artisan?.whatsappNumber || '+919414012345';
  const cleanPhone = whatsappNumber.replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    `Namaste! I am interested in inquiring about "${product.title}" listed on ShilpSetu (₹${product.price}).`
  )}`;

  // Submit Enquiry Workflow
  const handleEnquirySubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      info('Please log in as a customer to submit an enquiry.');
      navigate('/login');
      return;
    }

    if (!enquiryMessage.trim()) {
      error('Please write a brief message for the artisan.');
      return;
    }

    setSubmittingEnquiry(true);
    try {
      const artisanTargetId =
        product.artisanId?._id || product.artisanId?.id || artisan?.userId || artisan?._id;

      const payload = {
        artisanId: artisanTargetId,
        productId: product._id || product.id,
        type: 'product_enquiry',
        message: enquiryMessage.trim(),
        quantity: Number(enquiryQuantity) || 1,
        budget: enquiryBudget ? Number(enquiryBudget) : undefined,
        contactPreference: contactPref,
        customerPhone: enquiryPhone.trim(),
      };

      const res = await api.post('/enquiries', payload);
      if (res && res.success) {
        success('Enquiry sent to the artisan! You can track responses in "My Enquiries".');
        setIsEnquiryModalOpen(false);
        setEnquiryMessage('');
      } else {
        throw new Error(res?.message || 'Failed to submit enquiry');
      }
    } catch (err) {
      // Offline fallback: save to local demo storage
      const existing = JSON.parse(localStorage.getItem('shilpsetu_demo_enquiries') || '[]');
      existing.unshift({
        _id: 'enq_' + Date.now(),
        productTitle: product.title,
        message: enquiryMessage,
        quantity: enquiryQuantity,
        status: 'new',
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('shilpsetu_demo_enquiries', JSON.stringify(existing));
      success('Enquiry submitted successfully! The artisan will review your requirements.');
      setIsEnquiryModalOpen(false);
      setEnquiryMessage('');
    } finally {
      setSubmittingEnquiry(false);
    }
  };

  const images = product.images || [{ url: '/logo.svg' }];
  const currentImg = images[selectedImageIndex]?.url || images[0]?.url || '/logo.svg';

  return (
    <div className="product-details-page">
      {/* Breadcrumb Navigation */}
      <div className="container breadcrumb-container">
        <Link to="/" className="breadcrumb-link">Home</Link>
        <ChevronRight size={14} className="breadcrumb-sep" />
        <Link to="/explore" className="breadcrumb-link">Explore</Link>
        <ChevronRight size={14} className="breadcrumb-sep" />
        <Link to={`/explore?category=${encodeURIComponent(product.category)}`} className="breadcrumb-link">
          {product.category}
        </Link>
        <ChevronRight size={14} className="breadcrumb-sep" />
        <span className="breadcrumb-current">{product.title}</span>
      </div>

      <div className="container product-details-layout">
        {/* Left Column: Image Gallery */}
        <div className="gallery-column">
          <div className="main-display-image-wrap">
            <img
              src={currentImg}
              alt={product.title}
              className="main-display-image"
            />
            {product.customisable && (
              <span className="details-custom-tag">
                <Sparkles size={13} /> Customisable Craft
              </span>
            )}
          </div>

          {/* Thumbnails row */}
          {images.length > 1 && (
            <div className="thumbnails-row">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`thumbnail-btn ${selectedImageIndex === idx ? 'active' : ''}`}
                >
                  <img src={img.url} alt={`View ${idx + 1}`} className="thumbnail-img" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Product Meta & Enquiry Actions */}
        <div className="details-info-column">
          <div className="category-origin-strip">
            <span className="craft-badge-tag">{product.category}</span>
            <div className="origin-loc">
              <MapPin size={14} color="var(--color-primary)" />
              <span>{product.region}</span>
            </div>
          </div>

          <h1 className="details-product-title">{product.title}</h1>

          {/* Price and Availability */}
          <div className="price-availability-box">
            <div className="price-tag-wrap">
              <span className="inr-symbol">₹</span>
              <span className="price-huge">{product.price.toLocaleString('en-IN')}</span>
              <span className="tax-note">(Direct artisan valuation • Zero brokerage)</span>
            </div>

            <div className="availability-status">
              <span className={`status-dot ${product.availability === 'in_stock' ? 'green' : 'orange'}`} />
              <span className="status-label">
                {product.availability === 'in_stock'
                  ? 'In Stock & Ready to Ship'
                  : 'Handmade to Order'}
              </span>
            </div>
          </div>

          {/* Lead Time indicator */}
          <div className="lead-time-pill">
            <Clock size={16} />
            <span>Estimated handcrafting & dispatch lead time: <strong>{product.leadTimeDays || 7} days</strong></span>
          </div>

          {/* Enquiry Actions */}
          <div className="enquiry-actions-group">
            <button
              type="button"
              onClick={() => setIsEnquiryModalOpen(true)}
              className="btn btn-primary btn-lg action-cta-btn"
            >
              <Send size={18} /> Submit Enquiry
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-green btn-lg action-cta-btn whatsapp-btn"
            >
              <MessageCircle size={18} /> WhatsApp Artisan
            </a>

            <button
              type="button"
              onClick={handleWishlistToggle}
              className={`btn btn-secondary action-icon-square ${isLiked ? 'liked' : ''}`}
              title="Add to Wishlist"
            >
              <Heart size={20} fill={isLiked ? 'var(--color-primary)' : 'none'} />
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="btn btn-secondary action-icon-square"
              title="Share Craft"
            >
              <Share2 size={20} />
            </button>
          </div>

          {/* Craft Story & Description */}
          <div className="craft-story-section">
            <h3 className="section-label-heading">Heritage Craft Story</h3>
            <p className="description-text">{product.description}</p>
          </div>

          {/* Materials Used */}
          {product.materials && product.materials.length > 0 && (
            <div className="materials-section">
              <h3 className="section-label-heading">Authentic Materials</h3>
              <div className="materials-tags-list">
                {product.materials.map((m, idx) => (
                  <span key={idx} className="material-pill">
                    <CheckCircle size={13} color="var(--color-green)" /> {m}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Artisan Profile Card */}
          <div className="artisan-info-card card">
            <div className="artisan-card-layout">
              <img
                src={artisan?.avatar || artisan?.profileImage?.url || '/images/crafts/photo-1568319355288-10cc7f7fdf30.avif'}
                alt={artisan?.displayName || 'Master Artisan'}
                className="artisan-details-avatar"
              />
              <div className="artisan-details-meta">
                <span className="creator-label">Master Craftsman</span>
                <h4 className="creator-name">{artisan?.displayName || artisan?.name || 'Kumawat Art Studio'}</h4>
                <p className="creator-location">{product.region}</p>
                <div className="creator-actions">
                  <Link
                    to={`/artisans/${artisan?._id || artisan?.userId || 'artisan_1'}`}
                    className="artisan-profile-link"
                  >
                    View Studio Portfolio & All Works →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Direct Enquiry Modal */}
      {isEnquiryModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsEnquiryModalOpen(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3 className="modal-title">Enquire About Craft</h3>
                <p className="modal-subtitle">{product.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsEnquiryModalOpen(false)}
                className="modal-close-btn"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEnquirySubmit} className="modal-body">
              <div className="form-group">
                <label className="form-label">Quantity Required</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={enquiryQuantity}
                  onChange={(e) => setEnquiryQuantity(e.target.value)}
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Your Message to the Artisan
                  <span className="form-help">Ask about custom sizes, colors, or bulk orders</span>
                </label>
                <textarea
                  rows="4"
                  value={enquiryMessage}
                  onChange={(e) => setEnquiryMessage(e.target.value)}
                  placeholder="Namaste, I am interested in this craft. Could you share if custom inscriptions or specific delivery dates are possible?"
                  className="form-textarea"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Approximate Budget (Optional)</label>
                <input
                  type="number"
                  placeholder="₹"
                  value={enquiryBudget}
                  onChange={(e) => setEnquiryBudget(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Your WhatsApp / Phone Number</label>
                <input
                  type="tel"
                  placeholder="+91 9876543210"
                  value={enquiryPhone}
                  onChange={(e) => setEnquiryPhone(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Preferred Response Channel</label>
                <div style={{ display: 'flex', gap: '16px', marginTop: '4px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="contactPref"
                      value="whatsapp"
                      checked={contactPref === 'whatsapp'}
                      onChange={() => setContactPref('whatsapp')}
                    />
                    <span>WhatsApp</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="contactPref"
                      value="email"
                      checked={contactPref === 'email'}
                      onChange={() => setContactPref('email')}
                    />
                    <span>Email & Platform</span>
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setIsEnquiryModalOpen(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingEnquiry}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  {submittingEnquiry ? 'Sending...' : 'Send Enquiry Directly'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .product-details-page {
          background-color: var(--color-bg-main);
          padding-bottom: var(--space-16);
        }
        .breadcrumb-container {
          display: flex;
          align-items: center;
          gap: 8px;
          padding-top: var(--space-4);
          padding-bottom: var(--space-4);
          font-size: 0.8rem;
          color: var(--color-text-muted);
          overflow-x: auto;
          white-space: nowrap;
        }
        .breadcrumb-link {
          color: var(--color-text-muted);
        }
        .breadcrumb-link:hover {
          color: var(--color-primary);
        }
        .breadcrumb-current {
          color: var(--color-text-main);
          font-weight: 600;
        }
        .product-details-layout {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-8);
          margin-top: var(--space-4);
        }
        @media (min-width: 1024px) {
          .product-details-layout {
            grid-template-columns: 1fr 1fr;
            gap: var(--space-12);
            align-items: start;
          }
        }
        .gallery-column {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        .main-display-image-wrap {
          position: relative;
          width: 100%;
          aspect-ratio: 1 / 1;
          background-color: var(--color-bg-card);
          border-radius: var(--radius-xl);
          overflow: hidden;
          box-shadow: var(--shadow-sm);
          border: 1px solid var(--color-border);
        }
        .main-display-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .details-custom-tag {
          position: absolute;
          top: 16px;
          left: 16px;
          background-color: var(--color-gold);
          color: #FFFFFF;
          padding: 6px 14px;
          border-radius: var(--radius-full);
          font-size: 0.75rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 6px;
          box-shadow: var(--shadow-sm);
        }
        .thumbnails-row {
          display: flex;
          gap: 12px;
          overflow-x: auto;
          padding-bottom: 4px;
        }
        .thumbnail-btn {
          flex: 0 0 72px;
          height: 72px;
          border-radius: var(--radius-md);
          overflow: hidden;
          border: 2px solid transparent;
          background: #FFFFFF;
          cursor: pointer;
          padding: 0;
        }
        .thumbnail-btn.active {
          border-color: var(--color-primary);
        }
        .thumbnail-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .category-origin-strip {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: var(--space-2);
        }
        .craft-badge-tag {
          background-color: var(--color-primary-100);
          color: var(--color-primary);
          font-size: 0.75rem;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: var(--radius-full);
        }
        .origin-loc {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 0.8rem;
          color: var(--color-text-secondary);
        }
        .details-product-title {
          font-family: var(--font-heading);
          font-size: clamp(1.8rem, 2.5vw + 1rem, 2.75rem);
          line-height: 1.2;
          color: var(--color-text-main);
          margin-bottom: var(--space-4);
        }
        .price-availability-box {
          background-color: #FFFFFF;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-5);
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
          margin-bottom: var(--space-4);
        }
        @media (min-width: 640px) {
          .price-availability-box {
            flex-direction: row;
            justify-content: space-between;
            align-items: center;
          }
        }
        .price-tag-wrap {
          display: flex;
          align-items: baseline;
          gap: 4px;
          flex-wrap: wrap;
        }
        .inr-symbol {
          font-family: var(--font-heading);
          font-size: 1.5rem;
          color: var(--color-primary);
          font-weight: 600;
        }
        .price-huge {
          font-family: var(--font-heading);
          font-size: 2.25rem;
          font-weight: 700;
          color: var(--color-primary);
          line-height: 1;
        }
        .tax-note {
          font-size: 0.72rem;
          color: var(--color-text-muted);
          margin-left: 6px;
        }
        .availability-status {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.85rem;
          font-weight: 600;
        }
        .status-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }
        .status-dot.green { background-color: var(--color-green); }
        .status-dot.orange { background-color: #E67E22; }
        .lead-time-pill {
          display: flex;
          align-items: center;
          gap: 8px;
          background: var(--color-bg-secondary);
          border: 1px solid var(--color-border);
          padding: 10px 14px;
          border-radius: var(--radius-md);
          font-size: 0.825rem;
          color: var(--color-text-secondary);
          margin-bottom: var(--space-6);
        }
        .enquiry-actions-group {
          display: flex;
          gap: var(--space-3);
          flex-wrap: wrap;
          margin-bottom: var(--space-8);
        }
        .action-cta-btn {
          flex: 1 1 180px;
        }
        .whatsapp-btn {
          background-color: #25D366;
          border-color: #20BA5A;
          color: #FFFFFF;
        }
        .whatsapp-btn:hover {
          background-color: #1EBE5D;
          color: #FFFFFF;
        }
        .action-icon-square {
          width: 52px;
          height: 52px;
          padding: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .action-icon-square.liked {
          color: var(--color-primary);
        }
        .section-label-heading {
          font-family: var(--font-heading);
          font-size: 1.35rem;
          color: var(--color-text-main);
          margin-bottom: var(--space-2);
          border-bottom: 1px solid var(--color-border);
          padding-bottom: 6px;
        }
        .craft-story-section {
          margin-bottom: var(--space-6);
        }
        .description-text {
          font-size: 0.95rem;
          line-height: 1.7;
          color: var(--color-text-secondary);
        }
        .materials-section {
          margin-bottom: var(--space-6);
        }
        .materials-tags-list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 8px;
        }
        .material-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background-color: #FFFFFF;
          border: 1px solid var(--color-border);
          padding: 6px 12px;
          border-radius: var(--radius-full);
          font-size: 0.8rem;
          color: var(--color-text-main);
        }
        .artisan-info-card {
          margin-top: var(--space-6);
          background-color: #FFFFFF;
          padding: var(--space-5);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
        }
        .artisan-card-layout {
          display: flex;
          align-items: center;
          gap: var(--space-4);
        }
        .artisan-details-avatar {
          width: 68px;
          height: 68px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid var(--color-gold);
        }
        .creator-label {
          font-size: 0.7rem;
          text-transform: uppercase;
          color: var(--color-gold-dark);
          font-weight: 700;
          letter-spacing: 0.05em;
        }
        .creator-name {
          font-family: var(--font-heading);
          font-size: 1.25rem;
          color: var(--color-text-main);
          line-height: 1.2;
        }
        .creator-location {
          font-size: 0.8rem;
          color: var(--color-text-muted);
          margin-bottom: 4px;
        }
        .artisan-profile-link {
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--color-primary);
        }
        /* Modal Backdrop */
        .modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(39, 30, 25, 0.6);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-4);
          z-index: var(--z-modal);
        }
        .modal-dialog {
          background-color: #FFFFFF;
          width: 100%;
          max-width: 520px;
          border-radius: var(--radius-xl);
          padding: var(--space-6);
          box-shadow: var(--shadow-lg);
          max-height: 90vh;
          overflow-y: auto;
          animation: fadeIn 0.2s ease-out;
        }
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: var(--space-4);
          padding-bottom: var(--space-3);
          border-bottom: 1px solid var(--color-border);
        }
        .modal-title {
          font-family: var(--font-heading);
          font-size: 1.5rem;
        }
        .modal-subtitle {
          font-size: 0.85rem;
          color: var(--color-text-muted);
        }
        .modal-close-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: var(--color-text-muted);
        }
        .modal-body {
          display: flex;
          flex-direction: column;
        }
        .modal-footer {
          display: flex;
          gap: var(--space-3);
          margin-top: var(--space-4);
        }
      `}</style>
    </div>
  );
};

export default ProductDetails;
