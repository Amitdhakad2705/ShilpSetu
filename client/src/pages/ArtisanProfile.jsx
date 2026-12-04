import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import ProductCard from '../components/products/ProductCard';
import api from '../services/api';
import { INITIAL_ARTISANS, INITIAL_PRODUCTS } from '../data/mockData';
import { MapPin, Award, ShieldCheck, MessageCircle, Sparkles, Send, ArrowLeft, ChevronRight, Star } from 'lucide-react';

const ArtisanProfile = () => {
  const { id } = useParams();
  const [artisan, setArtisan] = useState(null);
  const [artisanProducts, setArtisanProducts] = useState([]);
  const [artisanReviews, setArtisanReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArtisanDetails = async () => {
      setLoading(true);
      try {
        const [res, revRes] = await Promise.all([
          api.get(`/artisans/${id}`),
          api.get(`/reviews/artisan/${id}`).catch(() => null),
        ]);
        if (res && res.success && res.artisan) {
          setArtisan(res.artisan);
          setArtisanProducts(res.products || []);
          setArtisanReviews(revRes?.reviews || []);
        } else {
          fallbackArtisan();
        }
      } catch {
        fallbackArtisan();
      } finally {
        setLoading(false);
      }
    };

    const fallbackArtisan = () => {
      const match = INITIAL_ARTISANS.find((a) => a._id === id) || INITIAL_ARTISANS[0];
      setArtisan(match);
      const prods = INITIAL_PRODUCTS.filter(
        (p) => (p.artisanId?._id || p.artisanId?.id || p.artisanId) === match._id
      );
      setArtisanProducts(prods.length > 0 ? prods : INITIAL_PRODUCTS.slice(0, 4));
    };

    fetchArtisanDetails();
  }, [id]);

  if (loading || !artisan) {
    return (
      <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
        <div className="spinner" style={{ margin: '0 auto 16px' }} />
        <p>Loading master artisan profile...</p>
      </div>
    );
  }

  const cleanPhone = (artisan.whatsappNumber || '+919414012345').replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    `Namaste ${artisan.displayName}! I am reaching out through ShilpSetu to enquire about your handcrafted collection.`
  )}`;

  return (
    <div className="artisan-profile-view">
      {/* Top Breadcrumb & Return Navigation */}
      <div className="container" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
          <Link to="/" style={{ color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Home</Link>
          <ChevronRight size={13} />
          <Link to="/artisans" style={{ color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Master Artisans</Link>
          <ChevronRight size={13} />
          <span style={{ color: 'var(--color-primary)', fontWeight: 600 }}>{artisan.displayName}</span>
        </div>
        <Link to="/artisans" className="btn btn-secondary btn-sm" style={{ padding: '4px 10px', fontSize: '0.75rem', gap: '5px' }}>
          <ArrowLeft size={14} /> Back to All Artisans
        </Link>
      </div>

      {/* Profile Header Banner */}
      <div className="artisan-banner-header">
        <div className="container banner-inner">
          <div className="artisan-profile-avatar-wrap">
            <img
              src={artisan.avatar || artisan.profileImage?.url || '/images/crafts/photo-1568319355288-10cc7f7fdf30.avif'}
              alt={artisan.displayName}
              className="artisan-profile-avatar"
            />
          </div>

          <div className="artisan-header-details">
            <div className="artisan-title-row">
              <h1 className="artisan-profile-name">{artisan.displayName}</h1>
              <span className="verified-badge-pill">
                <ShieldCheck size={16} /> Verified Master Artisan
              </span>
            </div>

            <p className="artisan-contact-person">Master Craftsman: {artisan.name}</p>

            <div className="artisan-meta-chips">
              <div className="meta-chip">
                <MapPin size={14} color="var(--color-primary)" />
                <span>{artisan.location?.city}, {artisan.location?.state}</span>
              </div>
              <div className="meta-chip">
                <Award size={14} color="var(--color-gold-dark)" />
                <span>{artisan.experienceYears || 20}+ Years Experience</span>
              </div>
            </div>

            {/* Specialization Tags */}
            <div className="specializations-row">
              {artisan.craftTypes?.map((craft, i) => (
                <span key={i} className="craft-spec-tag">{craft}</span>
              ))}
            </div>
          </div>

          {/* Action CTAs */}
          <div className="artisan-header-actions">
            <Link
              to={`/custom-order?artisan=${artisan._id || artisan.id}`}
              className="btn btn-primary"
            >
              <Send size={16} /> Request Custom Work
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary whatsapp-connect-btn"
            >
              <MessageCircle size={16} color="#25D366" /> Direct WhatsApp
            </a>
          </div>
        </div>
      </div>

      <div className="container artisan-body-container">
        {/* Bio & Credentials Box */}
        <div className="artisan-story-card card">
          <h2 className="card-section-title">Artisan Lineage & Philosophy</h2>
          <p className="artisan-full-bio">{artisan.bio}</p>

          {artisan.awards && artisan.awards.length > 0 && (
            <div className="awards-container">
              <h3 className="awards-title">Recognitions & State Honours:</h3>
              <ul className="awards-list">
                {artisan.awards.map((award, i) => (
                  <li key={i}>
                    <Award size={14} color="var(--color-gold-dark)" />
                    <span>{award}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Artisan Handcrafted Creations Section */}
        <div className="artisan-creations-section">
          <div className="creations-header">
            <div>
              <span className="eyebrow-text">Studio Catalogue</span>
              <h2 className="creations-title">Handcrafted Creations by {artisan.displayName}</h2>
            </div>
            <span className="creations-count">{artisanProducts.length} approved items</span>
          </div>

          {artisanProducts.length > 0 ? (
            <div className="product-grid">
              {artisanProducts.map((prod) => (
                <ProductCard key={prod._id || prod.id} product={prod} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Sparkles size={36} color="var(--color-gold)" />
              <h3 className="empty-state-title">Creations In Progress</h3>
              <p className="empty-state-text">
                This artisan's upcoming creations are currently in kiln firing or loom weaving. Reach out via Custom Order to commission work directly.
              </p>
            </div>
          )}
        </div>

        {/* Patron Reviews for this Artisan */}
        {artisanReviews.length > 0 && (
          <div className="artisan-story-card card" style={{ marginTop: 'var(--space-8)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
              <h2 className="card-section-title" style={{ margin: 0 }}>
                Verified Patron Reviews ({artisanReviews.length})
              </h2>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 700, color: '#D97706' }}>
                <Star size={16} fill="#D97706" />
                {(
                  artisanReviews.reduce((s, r) => s + Number(r.rating || 0), 0) /
                  artisanReviews.length
                ).toFixed(1)}{' '}
                Average Rating
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '12px' }}>
              {artisanReviews.map((rev) => (
                <div
                  key={rev._id}
                  style={{
                    padding: '14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    background: 'var(--color-bg-main)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <strong>{rev.customerId?.name || 'Patron'}</strong>
                    <span style={{ color: '#D97706' }}>{'★'.repeat(rev.rating)}</span>
                  </div>
                  {rev.productId?.title && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-primary)', marginBottom: '4px' }}>
                      {rev.productId.title}
                    </div>
                  )}
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', margin: 0 }}>
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <style>{`
        .artisan-profile-view {
          background-color: var(--color-bg-main);
          min-height: 80vh;
          padding-bottom: var(--space-16);
        }
        .artisan-banner-header {
          background: linear-gradient(180deg, #F9F5EE 0%, #F5ECE0 100%);
          border-bottom: 1px solid var(--color-border);
          padding: var(--space-8) 0;
        }
        .banner-inner {
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
        }
        @media (min-width: 768px) {
          .banner-inner {
            flex-direction: row;
            align-items: center;
          }
        }
        .artisan-profile-avatar-wrap {
          flex-shrink: 0;
        }
        .artisan-profile-avatar {
          width: 104px;
          height: 104px;
          border-radius: 50%;
          object-fit: cover;
          border: 3px solid var(--color-gold);
          box-shadow: var(--shadow-md);
        }
        .artisan-header-details {
          flex: 1;
        }
        .artisan-title-row {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 4px;
        }
        .artisan-profile-name {
          font-family: var(--font-heading);
          font-size: clamp(1.6rem, 2.5vw + 0.8rem, 2.5rem);
          color: var(--color-text-main);
          line-height: 1.1;
        }
        .verified-badge-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background-color: var(--color-green-light);
          color: var(--color-green);
          font-size: 0.75rem;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: var(--radius-full);
          border: 1px solid var(--color-green-border);
        }
        .artisan-contact-person {
          font-size: 0.9rem;
          color: var(--color-text-secondary);
          margin-bottom: 8px;
        }
        .artisan-meta-chips {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 10px;
        }
        .meta-chip {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.825rem;
          color: var(--color-text-secondary);
        }
        .specializations-row {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .craft-spec-tag {
          background-color: var(--color-primary-50);
          color: var(--color-primary);
          border: 1px solid var(--color-primary-200);
          font-size: 0.75rem;
          font-weight: 600;
          padding: 3px 10px;
          border-radius: var(--radius-sm);
        }
        .artisan-header-actions {
          display: flex;
          flex-direction: column;
          gap: 10px;
          flex-shrink: 0;
        }
        @media (min-width: 640px) and (max-width: 767px) {
          .artisan-header-actions {
            flex-direction: row;
          }
        }
        .artisan-body-container {
          margin-top: var(--space-8);
          display: flex;
          flex-direction: column;
          gap: var(--space-8);
        }
        .artisan-story-card {
          background: #FFFFFF;
          padding: var(--space-6);
          border-radius: var(--radius-xl);
        }
        .card-section-title {
          font-family: var(--font-heading);
          font-size: 1.4rem;
          color: var(--color-text-main);
          margin-bottom: var(--space-3);
        }
        .artisan-full-bio {
          font-size: 0.95rem;
          line-height: 1.7;
          color: var(--color-text-secondary);
          margin-bottom: var(--space-4);
        }
        .awards-container {
          border-top: 1px solid var(--color-border);
          padding-top: var(--space-4);
        }
        .awards-title {
          font-size: 0.85rem;
          font-weight: 700;
          color: var(--color-gold-dark);
          margin-bottom: 8px;
        }
        .awards-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .awards-list li {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.85rem;
          color: var(--color-text-secondary);
        }
        .creations-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          margin-bottom: var(--space-6);
        }
        .eyebrow-text {
          font-size: 0.75rem;
          text-transform: uppercase;
          color: var(--color-primary);
          font-weight: 700;
          letter-spacing: 0.08em;
          display: block;
        }
        .creations-title {
          font-family: var(--font-heading);
          font-size: 1.75rem;
        }
        .creations-count {
          font-size: 0.85rem;
          color: var(--color-text-muted);
        }
      `}</style>
    </div>
  );
};

export default ArtisanProfile;
