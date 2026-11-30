import React from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/products/ProductCard';
import { useWishlist } from '../context/WishlistContext';
import { useLanguage } from '../context/LanguageContext';
import { Heart, Compass, Trash2 } from 'lucide-react';

const Wishlist = () => {
  const { wishlist, wishlistCount } = useWishlist();
  const { language } = useLanguage();
  const isHindi = language === 'hi';

  return (
    <div className="wishlist-page-view">
      <div className="wishlist-header-strip">
        <div className="container">
          <div className="wishlist-title-wrap">
            <Heart size={28} color="var(--color-primary)" fill="var(--color-primary)" />
            <h1 className="wishlist-heading">{isHindi ? 'मेरे सहेजे गए शिल्प' : 'My Saved Heritage Crafts'}</h1>
          </div>
          <p className="wishlist-sub">
            {isHindi
              ? 'अपनी पसंदीदा पारंपरिक कृतियों की समीक्षा करें और तैयार होने पर सीधे पूछताछ करें।'
              : 'Review your shortlisted traditional artifacts and enquire directly when ready.'}
          </p>
        </div>
      </div>

      <div className="container wishlist-content-area">
        {wishlistCount > 0 ? (
          <>
            <div className="wishlist-count-bar">
              <span>
                {isHindi
                  ? `आपकी पसंदीदा सूची में ${wishlistCount} शिल्प`
                  : `${wishlistCount} craft${wishlistCount > 1 ? 's' : ''} in your wishlist`}
              </span>
            </div>

            <div className="product-grid">
              {wishlist.map((product) => (
                <ProductCard key={product._id || product.id} product={product} />
              ))}
            </div>
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Heart size={32} />
            </div>
            <h2 className="empty-state-title">
              {isHindi ? 'आपकी पसंदीदा सूची खाली है' : 'Your Wishlist is Empty'}
            </h2>
            <p className="empty-state-text">
              {isHindi
                ? 'शिल्प खोजते समय भारत भर की हस्तनिर्मित कृतियों को सहेजें। जोड़ने के लिए किसी भी कार्ड पर दिल के आइकन पर क्लिक करें।'
                : 'Save handcrafted creations from across India as you explore. Click the heart icon on any craft card to add it here.'}
            </p>
            <Link to="/explore" className="btn btn-primary">
              <Compass size={18} /> {isHindi ? 'प्रामाणिक शिल्प खोजें' : 'Discover Authentic Crafts'}
            </Link>
          </div>
        )}
      </div>

      <style>{`
        .wishlist-page-view {
          background-color: var(--color-bg-main);
          min-height: 80vh;
          padding-bottom: var(--space-16);
        }
        .wishlist-header-strip {
          background-color: var(--color-bg-secondary);
          padding: var(--space-8) 0 var(--space-6);
          border-bottom: 1px solid var(--color-border);
          text-align: center;
          transition: background-color var(--transition-normal);
        }
        .wishlist-title-wrap {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-bottom: var(--space-2);
        }
        .wishlist-heading {
          font-family: var(--font-heading);
          font-size: clamp(1.8rem, 3vw + 0.5rem, 2.75rem);
          color: var(--color-text-main);
        }
        .wishlist-sub {
          font-size: var(--text-sm);
          color: var(--color-text-muted);
        }
        .wishlist-content-area {
          padding-top: var(--space-6);
        }
        .wishlist-count-bar {
          margin-bottom: var(--space-6);
          font-size: var(--text-sm);
          color: var(--color-text-muted);
          border-bottom: 1px solid var(--color-border);
          padding-bottom: var(--space-2);
        }
      `}</style>
    </div>
  );
};

export default Wishlist;
