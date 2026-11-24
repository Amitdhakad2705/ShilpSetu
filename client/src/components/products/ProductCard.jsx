import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Sparkles, MessageCircle } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';

const ProductCard = ({ product }) => {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { success, info } = useToast();
  const [imgSrc, setImgSrc] = useState(
    product.images?.[0]?.url || product.images?.[0] || '/logo.svg'
  );

  const isLiked = isInWishlist(product._id || product.id);

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(product);
    if (added) {
      success(`Added "${product.title}" to wishlist!`);
    } else {
      info(`Removed from wishlist.`);
    }
  };

  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(product.price);

  const artisanName =
    product.artisanId?.name ||
    product.artisanId?.displayName ||
    'Traditional Master Artisan';

  return (
    <div className="product-card card card-elevated">
      <div className="product-image-container">
        <Link to={`/products/${product._id || product.id}`} className="image-link-wrapper">
          <img
            src={imgSrc}
            alt={product.title}
            onError={() => setImgSrc('/logo.svg')}
            className="product-card-img"
            loading="lazy"
          />
        </Link>

        {/* Wishlist Floating Button */}
        <button
          type="button"
          onClick={handleWishlistClick}
          className={`wishlist-float-btn ${isLiked ? 'liked' : ''}`}
          aria-label={isLiked ? 'Remove from Wishlist' : 'Add to Wishlist'}
        >
          <Heart size={18} fill={isLiked ? 'var(--color-primary)' : 'none'} />
        </button>

        {/* Category Pill */}
        <span className="category-pill-badge">{product.category}</span>

        {/* Customisable indicator */}
        {product.customisable && (
          <span className="custom-indicator-pill" title="Customization available">
            <Sparkles size={11} /> Custom
          </span>
        )}
      </div>

      <div className="product-info">
        {/* Origin / Region */}
        <div className="product-region-row">
          <MapPin size={13} className="region-icon" />
          <span className="region-name">{product.region || 'India'}</span>
        </div>

        {/* Title */}
        <Link to={`/products/${product._id || product.id}`} className="product-title-link">
          <h3 className="product-title" title={product.title}>
            {product.title}
          </h3>
        </Link>

        {/* Artisan Credential */}
        <p className="artisan-byline">By {artisanName}</p>

        {/* Price & Action Row */}
        <div className="price-action-row">
          <div className="price-wrap">
            <span className="price-label">Price</span>
            <span className="product-price">{formattedPrice}</span>
          </div>

          <Link
            to={`/products/${product._id || product.id}`}
            className="btn btn-outline btn-sm enquire-action-btn"
          >
            Enquire
          </Link>
        </div>
      </div>

      <style>{`
        .product-card {
          display: flex;
          flex-direction: column;
          height: 100%;
          background: #FFFFFF;
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          overflow: hidden;
          transition: transform var(--transition-fast), box-shadow var(--transition-fast);
        }
        .product-card:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-md);
        }
        .product-image-container {
          position: relative;
          width: 100%;
          aspect-ratio: 1 / 1;
          background-color: var(--color-bg-secondary);
          overflow: hidden;
        }
        .image-link-wrapper {
          display: block;
          width: 100%;
          height: 100%;
        }
        .product-card-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.4s ease;
        }
        .product-card:hover .product-card-img {
          transform: scale(1.05);
        }
        .wishlist-float-btn {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background-color: rgba(255, 255, 255, 0.92);
          backdrop-filter: blur(4px);
          border: none;
          color: var(--color-text-main);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
          transition: all var(--transition-fast);
          z-index: 5;
        }
        .wishlist-float-btn:hover {
          transform: scale(1.1);
        }
        .wishlist-float-btn.liked {
          color: var(--color-primary);
        }
        .category-pill-badge {
          position: absolute;
          bottom: 10px;
          left: 10px;
          background-color: rgba(39, 30, 25, 0.78);
          backdrop-filter: blur(4px);
          color: #FFFFFF;
          font-size: 0.6875rem;
          padding: 3px 8px;
          border-radius: var(--radius-sm);
          font-weight: 500;
          letter-spacing: 0.02em;
        }
        .custom-indicator-pill {
          position: absolute;
          top: 10px;
          left: 10px;
          background-color: var(--color-gold);
          color: #FFFFFF;
          font-size: 0.65rem;
          font-weight: 700;
          padding: 2px 7px;
          border-radius: var(--radius-full);
          display: flex;
          align-items: center;
          gap: 3px;
        }
        .product-info {
          padding: var(--space-4);
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .product-region-row {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 0.75rem;
          color: var(--color-text-muted);
          margin-bottom: 4px;
        }
        .region-icon {
          color: var(--color-primary);
        }
        .product-title-link {
          text-decoration: none;
        }
        .product-title {
          font-family: var(--font-body);
          font-size: 0.95rem;
          font-weight: 600;
          color: var(--color-text-main);
          line-height: 1.35;
          margin-bottom: 4px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          transition: color var(--transition-fast);
        }
        .product-title:hover {
          color: var(--color-primary);
        }
        .artisan-byline {
          font-size: 0.75rem;
          color: var(--color-text-muted);
          margin-bottom: var(--space-3);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .price-action-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: auto;
          padding-top: var(--space-2);
          border-top: 1px solid var(--color-border-subtle);
        }
        .price-wrap {
          display: flex;
          flex-direction: column;
        }
        .price-label {
          font-size: 0.65rem;
          text-transform: uppercase;
          color: var(--color-text-muted);
          letter-spacing: 0.05em;
        }
        .product-price {
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--color-primary);
          line-height: 1.1;
        }
        .enquire-action-btn {
          padding: 5px 12px;
          font-size: 0.8rem;
        }
      `}</style>
    </div>
  );
};

export default ProductCard;
