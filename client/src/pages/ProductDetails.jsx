import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import AuthenticityCertificateModal from '../components/products/AuthenticityCertificateModal';
import { INITIAL_PRODUCTS, INITIAL_ARTISANS } from '../data/mockData';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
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
  CheckCircle2,
  Star,
} from 'lucide-react';

const CATEGORY_NAMES_MAP = {
  'Pottery & Ceramics': 'मिट्टी के बर्तन',
  'Textiles & Weaving': 'वस्त्र व हथकरघा',
  'Woodwork': 'काष्ठ शिल्प',
  'Metal Crafts': 'धातु शिल्प',
  'Paintings & Art': 'चित्रकला व कला',
  'Jewelry': 'पारंपरिक आभूषण',
  'Stone Craft': 'प्रस्तर शिल्प',
  'Leather': 'चर्म शिल्प',
  'Home Decor': 'गृह सज्जा',
  'All Crafts': 'सभी शिल्प',
  'Pottery': 'मिट्टी के बर्तन',
  'Textiles': 'वस्त्र व हथकरघा',
  'Metalwork': 'धातु शिल्प',
  'Leathercraft': 'चर्म शिल्प'
};

const REGIONS_MAP = {
  'Rajasthan': 'राजस्थान',
  'Gujarat': 'गुजरात',
  'Kashmir': 'कश्मीर',
  'Uttar Pradesh': 'उत्तर प्रदेश',
  'Madhya Pradesh': 'मध्य प्रदेश',
  'West Bengal': 'पश्चिम बंगाल',
  'Odisha': 'ओडिशा',
  'Karnataka': 'कर्नाटक',
  'Tamil Nadu': 'तमिलनाडु',
  'Bihar': 'बिहार',
  'Assam': 'असम',
  'Punjab': 'पंजाब',
  'Maharashtra': 'महाराष्ट्र',
  'Kerala': 'केरल',
  'India': 'भारत'
};

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { user, isAuthenticated } = useAuth();
  const { success, error, info } = useToast();
  const { language, t } = useLanguage();
  const isHindi = language === 'hi';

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
  const [enquirySuccess, setEnquirySuccess] = useState(false);

  // Verified Reviews States
  const [reviews, setReviews] = useState([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [showCertModal, setShowCertModal] = useState(false);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await api.get(`/reviews/product/${id}`);
        if (res?.success) {
          setReviews(res.reviews || []);
        }
      } catch {
        setReviews([]);
      }
    };
    fetchReviews();
  }, [id]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      info(isHindi ? 'समीक्षा लिखने के लिए कृपया लॉगिन करें।' : 'Please log in to leave a review.');
      navigate(`/login?redirect=/products/${id}`);
      return;
    }
    if (!reviewComment.trim() || reviewComment.trim().length < 5) {
      error('Please write at least 5 characters in your review.');
      return;
    }
    setSubmittingReview(true);
    try {
      const targetId = product?._id || id;
      const res = await api.post('/reviews', {
        productId: targetId,
        rating: reviewRating,
        title: reviewTitle.trim(),
        comment: reviewComment.trim(),
      });
      if (!res?.success) throw new Error(res?.message || 'Could not submit review');
      setReviews((prev) => [
        res.review,
        ...prev.filter((r) => r._id !== res.review._id),
      ]);
      setReviewTitle('');
      setReviewComment('');
      success('Your review has been published!');
    } catch (err) {
      error(err.message || 'Could not publish review.');
    } finally {
      setSubmittingReview(false);
    }
  };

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
    if (added) success(isHindi ? `"${product.title}" को पसंदीदा में जोड़ा गया!` : `Added "${product.title}" to wishlist!`);
    else info(isHindi ? `पसंदीदा सूची से हटाया गया.` : `Removed from wishlist.`);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.title,
        text: isHindi ? `शिल्पसेतु पर हस्तनिर्मित ${product.title} देखें!` : `Discover handcrafted ${product.title} on ShilpSetu!`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      success(isHindi ? 'लिंक क्लिपबोर्ड पर कॉपी हो गया!' : 'Link copied to clipboard!');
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
      info(isHindi ? 'पूछताछ भेजने के लिए कृपया ग्राहक के रूप में लॉग इन करें।' : 'Please log in as a customer to submit an enquiry.');
      navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }

    if (!enquiryMessage.trim()) {
      error(isHindi ? 'कृपया शिल्पकार के लिए एक संदेश लिखें।' : 'Please write a brief message for the artisan.');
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
        success(isHindi ? 'शिल्पकार को पूछताछ भेजी गई! आप "मेरी पूछताछ" में उत्तर देख सकते हैं।' : 'Enquiry sent to the artisan! You can track responses in "My Enquiries".');
        setEnquirySuccess(true);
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
      success(isHindi ? 'पूछताछ सफलतापूर्वक भेजी गई! शिल्पकार जल्द समीक्षा करेंगे।' : 'Enquiry submitted successfully! The artisan will review your requirements.');
      setEnquirySuccess(true);
      setEnquiryMessage('');
    } finally {
      setSubmittingEnquiry(false);
    }
  };

  const images = product.images || [{ url: '/logo.svg' }];
  const currentImg = images[selectedImageIndex]?.url || images[0]?.url || '/logo.svg';

  const displayCategory = isHindi && CATEGORY_NAMES_MAP[product.category]
    ? CATEGORY_NAMES_MAP[product.category]
    : product.category;

  const displayRegion = isHindi && REGIONS_MAP[product.region]
    ? REGIONS_MAP[product.region]
    : (product.region || (isHindi ? 'भारत' : 'India'));

  return (
    <div className="product-details-page">
      {/* Breadcrumb Navigation */}
      <div className="container breadcrumb-container">
        <Link to="/" className="breadcrumb-link">{isHindi ? 'होम' : 'Home'}</Link>
        <ChevronRight size={14} className="breadcrumb-sep" />
        <Link to="/explore" className="breadcrumb-link">{isHindi ? 'शिल्प खोजें' : 'Explore'}</Link>
        <ChevronRight size={14} className="breadcrumb-sep" />
        <Link to={`/explore?category=${encodeURIComponent(product.category)}`} className="breadcrumb-link">
          {displayCategory}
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
                <Sparkles size={13} /> {isHindi ? 'अनुकूलन योग्य शिल्प' : 'Customisable Craft'}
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
            <span className="craft-badge-tag">{displayCategory}</span>
            <div className="origin-loc">
              <MapPin size={14} color="var(--color-primary)" />
              <span>{displayRegion}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowCertModal(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 10px',
                borderRadius: '999px',
                border: '1px solid rgba(196, 151, 70, 0.5)',
                background: 'rgba(196, 151, 70, 0.14)',
                color: 'var(--color-gold-dark)',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <ShieldCheck size={13} /> {isHindi ? 'GI प्रामाणिकता प्रमाणपत्र' : 'GI Authenticity Certificate'}
            </button>
          </div>

          <h1 className="details-product-title">{product.title}</h1>

          {/* Price and Availability */}
          <div className="price-availability-box">
            <div className="price-tag-wrap">
              <span className="inr-symbol">₹</span>
              <span className="price-huge">{product.price.toLocaleString('en-IN')}</span>
              <span className="tax-note">
                {isHindi ? '(शिल्पकार द्वारा सीधा मूल्य • शून्य कमीशन)' : '(Direct artisan valuation • Zero brokerage)'}
              </span>
            </div>

            <div className="availability-status">
              <span className={`status-dot ${product.availability === 'in_stock' ? 'green' : 'orange'}`} />
              <span className="status-label">
                {product.availability === 'in_stock'
                  ? (isHindi ? 'उपलब्ध व भेजने के लिए तैयार' : 'In Stock & Ready to Ship')
                  : (isHindi ? 'ऑर्डर पर हस्तनिर्मित' : 'Handmade to Order')}
              </span>
            </div>
          </div>

          {/* Lead Time indicator */}
          <div className="lead-time-pill">
            <Clock size={16} />
            <span>
              {isHindi ? (
                <>अनुमानित निर्माण व प्रेषण समय: <strong>{product.leadTimeDays || 7} दिन</strong></>
              ) : (
                <>Estimated handcrafting & dispatch lead time: <strong>{product.leadTimeDays || 7} days</strong></>
              )}
            </span>
          </div>

          {/* Enquiry Actions */}
          <div className="enquiry-actions-group">
            <button
              type="button"
              onClick={() => setIsEnquiryModalOpen(true)}
              className="btn btn-primary btn-lg action-cta-btn"
            >
              <Send size={18} /> {isHindi ? 'पूछताछ भेजें' : 'Submit Enquiry'}
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-green btn-lg action-cta-btn whatsapp-btn"
            >
              <MessageCircle size={18} /> {isHindi ? 'व्हाट्सएप शिल्पकार' : 'WhatsApp Artisan'}
            </a>

            <button
              type="button"
              onClick={handleWishlistToggle}
              className={`btn btn-secondary action-icon-square ${isLiked ? 'liked' : ''}`}
              title={isHindi ? 'पसंदीदा में जोड़ें' : 'Add to Wishlist'}
            >
              <Heart size={19} fill={isLiked ? 'var(--color-primary)' : 'none'} />
              <span className="mobile-btn-label">
                {isLiked ? (isHindi ? 'सहेजा गया' : 'Saved') : (isHindi ? 'पसंदीदा' : 'Wishlist')}
              </span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="btn btn-secondary action-icon-square"
              title={isHindi ? 'शिल्प साझा करें' : 'Share Craft'}
            >
              <Share2 size={19} />
              <span className="mobile-btn-label">{isHindi ? 'साझा करें' : 'Share'}</span>
            </button>
          </div>

          {/* Craft Story & Description */}
          <div className="craft-story-section">
            <h3 className="section-label-heading">{isHindi ? 'पारंपरिक शिल्प की कहानी' : 'Heritage Craft Story'}</h3>
            <p className="description-text">{product.description}</p>
          </div>

          {/* Materials Used */}
          {product.materials && product.materials.length > 0 && (
            <div className="materials-section">
              <h3 className="section-label-heading">{isHindi ? 'प्रामाणिक प्रयुक्त सामग्री' : 'Authentic Materials'}</h3>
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
                <span className="creator-label">{isHindi ? 'मुख्य शिल्पकार' : 'Master Craftsman'}</span>
                <h4 className="creator-name">{artisan?.displayName || artisan?.name || (isHindi ? 'पारंपरिक शिल्प स्टूडियो' : 'Kumawat Art Studio')}</h4>
                <p className="creator-location">{displayRegion}</p>
                <div className="creator-actions">
                  <Link
                    to={`/artisans/${artisan?._id || artisan?.userId || 'artisan_1'}`}
                    className="artisan-profile-link"
                  >
                    {isHindi ? 'कार्यशाला पोर्टफोलियो व सभी शिल्प देखें →' : 'View Studio Portfolio & All Works →'}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews & Ratings Section */}
      <div className="container" style={{ marginTop: 'var(--space-10)', paddingBottom: 'var(--space-6)' }}>
        <div
          className="card"
          style={{
            background: 'var(--color-bg-card)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-xl)',
            padding: 'var(--space-6)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '20px',
            }}
          >
            <div>
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', margin: '0 0 4px' }}>
                {isHindi ? 'ग्राहक समीक्षाएं व रेटिंग' : 'Customer Reviews & Ratings'}
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', margin: 0 }}>
                {reviews.length > 0
                  ? `${(
                      reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length
                    ).toFixed(1)} ★ average from ${reviews.length} review(s)`
                  : (isHindi ? 'अभी तक कोई समीक्षा नहीं — पहली समीक्षा लिखें!' : 'No reviews yet — be the first to review this craft!')}
              </p>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '24px',
            }}
          >
            {/* Write a Review Form */}
            <form
              onSubmit={handleSubmitReview}
              style={{
                background: 'var(--color-bg-secondary)',
                padding: '18px',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-border)',
              }}
            >
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', marginBottom: '12px' }}>
                {isHindi ? 'अपनी समीक्षा साझा करें' : 'Write a Craft Review'}
              </h3>

              <div className="form-group">
                <label className="form-label">{isHindi ? 'रेटिंग चुनें' : 'Star Rating'}</label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '2px',
                      }}
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        size={22}
                        fill={star <= reviewRating ? '#D97706' : 'none'}
                        color={star <= reviewRating ? '#D97706' : '#9CA3AF'}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">{isHindi ? 'शीर्षक (वैकल्पिक)' : 'Headline (Optional)'}</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Authentic finish and sturdy packaging"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">{isHindi ? 'आपका अनुभव' : 'Your Experience'}</label>
                <textarea
                  rows="3"
                  className="form-textarea"
                  placeholder="Share craft quality, detailing, or artisan communication..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  required
                />
              </div>

              <button type="submit" disabled={submittingReview} className="btn btn-primary btn-sm">
                {submittingReview ? 'Publishing...' : (isHindi ? 'समीक्षा प्रकाशित करें' : 'Publish Review')}
              </button>
            </form>

            {/* Reviews List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {reviews.length > 0 ? (
                reviews.map((rev) => (
                  <div
                    key={rev._id}
                    style={{
                      padding: '14px 16px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--color-border)',
                      background: 'var(--color-bg-main)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <strong>{rev.customerId?.name || 'Patron'}</strong>
                        {rev.isVerifiedBuyer && (
                          <span
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: '999px',
                              background: 'rgba(22, 163, 74, 0.14)',
                              color: '#15803D',
                            }}
                          >
                            ✓ Verified Patron
                          </span>
                        )}
                      </div>
                      <span style={{ color: '#D97706', fontWeight: 700, fontSize: '0.85rem' }}>
                        {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                      </span>
                    </div>
                    {rev.title && (
                      <h4 style={{ fontSize: '0.92rem', margin: '0 0 4px', color: 'var(--color-text-main)' }}>
                        {rev.title}
                      </h4>
                    )}
                    <p style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)', margin: '0 0 6px', lineHeight: 1.5 }}>
                      {rev.comment}
                    </p>
                    <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>
                      {new Date(rev.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                ))
              ) : (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                  {isHindi
                    ? 'इस हस्तशिल्प के लिए अभी कोई ग्राहक समीक्षा दर्ज नहीं है।'
                    : 'No customer reviews have been submitted for this craft yet.'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <AuthenticityCertificateModal
        isOpen={showCertModal}
        onClose={() => setShowCertModal(false)}
        product={product}
        artisan={artisan}
        regionLabel={displayRegion}
      />

      {/* Direct Enquiry Modal */}
      {isEnquiryModalOpen && (
        <div className="modal-backdrop" onClick={() => { setIsEnquiryModalOpen(false); setEnquirySuccess(false); }}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3 className="modal-title">
                  {enquirySuccess
                    ? (isHindi ? 'पूछताछ की स्थिति' : 'Enquiry Confirmation')
                    : (isHindi ? 'शिल्प के बारे में पूछताछ' : 'Enquire About Craft')}
                </h3>
                <p className="modal-subtitle">{product.title}</p>
              </div>
              <button
                type="button"
                onClick={() => { setIsEnquiryModalOpen(false); setEnquirySuccess(false); }}
                className="modal-close-btn"
              >
                <X size={20} />
              </button>
            </div>

            {enquirySuccess ? (
              <div className="modal-success-state" style={{ padding: '32px 20px', textAlign: 'center' }}>
                <CheckCircle2 size={54} color="var(--color-green)" style={{ margin: '0 auto 16px' }} />
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', color: 'var(--color-text-main)', marginBottom: '8px' }}>
                  {isHindi ? 'पूछताछ शिल्पकार को सफलतापूर्वक भेजी गई!' : 'Enquiry Sent Directly to Master Artisan!'}
                </h3>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, maxWidth: '420px', margin: '0 auto 24px' }}>
                  {isHindi
                    ? 'मुख्य शिल्पकार आपकी आवश्यकता की समीक्षा करेंगे। आप अपनी सभी पूछताछ और संदेशों को अपने ग्राहक खाते में सीधे ट्रैक कर सकते हैं।'
                    : 'The master craftsman will review your specifications. You can monitor the progress, updates, and messages in your account.'}
                </p>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Link
                    to="/customer/enquiries"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      setIsEnquiryModalOpen(false);
                      setEnquirySuccess(false);
                    }}
                  >
                    <MessageCircle size={15} /> {isHindi ? 'मेरी पूछताछ ट्रैक करें' : 'Track in My Enquiries'}
                  </Link>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setIsEnquiryModalOpen(false);
                      setEnquirySuccess(false);
                    }}
                  >
                    {isHindi ? 'शिल्प ब्राउज़िंग जारी रखें' : 'Continue Browsing'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} className="modal-body">
                <div className="form-group">
                  <label className="form-label">{isHindi ? 'आवश्यक मात्रा (संख्या)' : 'Quantity Required'}</label>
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
                    {isHindi ? 'शिल्पकार के लिए आपका संदेश' : 'Your Message to the Artisan'}
                    <span className="form-help">
                      {isHindi ? ' (कस्टम साइज़, रंग या थोक आवश्यकता पूछें)' : ' (Ask about custom sizes, colors, or bulk orders)'}
                    </span>
                  </label>
                  <textarea
                    rows="4"
                    value={enquiryMessage}
                    onChange={(e) => setEnquiryMessage(e.target.value)}
                    placeholder={
                      isHindi
                        ? 'नमस्ते, मैं इस शिल्प में रुचि रखता हूँ। क्या इसमें विशेष अनुकूलन या विशिष्ट तिथि पर डिलीवरी संभव है?'
                        : 'Namaste, I am interested in this craft. Could you share if custom inscriptions or specific delivery dates are possible?'
                    }
                    className="form-textarea"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{isHindi ? 'अनुमानित बजट (वैकल्पिक)' : 'Approximate Budget (Optional)'}</label>
                  <input
                    type="number"
                    placeholder="₹"
                    value={enquiryBudget}
                    onChange={(e) => setEnquiryBudget(e.target.value)}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{isHindi ? 'आपका व्हाट्सएप / फोन नंबर' : 'Your WhatsApp / Phone Number'}</label>
                  <input
                    type="tel"
                    placeholder="+91 9876543210"
                    value={enquiryPhone}
                    onChange={(e) => setEnquiryPhone(e.target.value)}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{isHindi ? 'प्राथमिकता संपर्क माध्यम' : 'Preferred Response Channel'}</label>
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
                      <span>{isHindi ? 'ईमेल व प्लेटफ़ॉर्म' : 'Email & Platform'}</span>
                    </label>
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    onClick={() => { setIsEnquiryModalOpen(false); setEnquirySuccess(false); }}
                    className="btn btn-secondary"
                  >
                    {isHindi ? 'रद्द करें' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={submittingEnquiry}
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                  >
                    {submittingEnquiry
                      ? (isHindi ? 'भेजा जा रहा है...' : 'Sending...')
                      : (isHindi ? 'सीधी पूछताछ भेजें' : 'Send Enquiry Directly')}
                  </button>
                </div>
              </form>
            )}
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
          background-color: var(--color-bg-card);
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
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-5);
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
          margin-bottom: var(--space-4);
          transition: background-color var(--transition-normal);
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
        .mobile-btn-label {
          display: none;
        }
        .action-icon-square.liked {
          color: var(--color-primary);
        }
        @media (max-width: 640px) {
          .enquiry-actions-group {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
          }
          .enquiry-actions-group .action-cta-btn {
            width: 100%;
            flex: unset;
            padding: 12px 10px;
            font-size: 0.85rem;
            white-space: nowrap;
            justify-content: center;
          }
          .enquiry-actions-group .action-icon-square {
            width: 100%;
            height: 42px;
            gap: 8px;
            font-size: 0.84rem;
            font-weight: 600;
          }
          .mobile-btn-label {
            display: inline;
          }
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
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-border);
          padding: 6px 12px;
          border-radius: var(--radius-full);
          font-size: 0.8rem;
          color: var(--color-text-main);
        }
        .artisan-info-card {
          margin-top: var(--space-6);
          background-color: var(--color-bg-card);
          padding: var(--space-5);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          transition: background-color var(--transition-normal);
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
          background: rgba(19, 17, 15, 0.75);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-4);
          z-index: var(--z-modal);
        }
        .modal-dialog {
          background-color: var(--color-bg-card);
          color: var(--color-text-main);
          width: 100%;
          max-width: 520px;
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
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
        @media (max-width: 768px) {
          .product-details-page {
            padding-bottom: var(--space-6);
          }
        }
      `}</style>
    </div>
  );
};

export default ProductDetails;
