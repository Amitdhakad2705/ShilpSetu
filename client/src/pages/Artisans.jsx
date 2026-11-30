import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { INITIAL_ARTISANS } from '../data/mockData';
import { useLanguage } from '../context/LanguageContext';
import { MapPin, Award, ShieldCheck, MessageCircle, Store, Search, ArrowRight, Sparkles } from 'lucide-react';

const CRAFT_NAMES_MAP = {
  'All': 'सभी शिल्प',
  'Blue Pottery': 'ब्लू पॉटरी',
  'Madhubani Painting': 'मधुबनी पेंटिंग',
  'Wooden Handicrafts': 'काष्ठ शिल्प',
  'Terracotta Pottery': 'टेराकोटा मिट्टी शिल्प',
  'Brass Art': 'पीतल कला (ढोकरा)',
  'Handwoven Textiles': 'हथकरघा वस्त्र',
  'Handmade Jewellery': 'हस्तनिर्मित आभूषण',
};

const Artisans = () => {
  const { language, t } = useLanguage();
  const isHindi = language === 'hi';
  const [artisans, setArtisans] = useState(INITIAL_ARTISANS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCraft, setSelectedCraft] = useState('All');
  const [loading, setLoading] = useState(false);

  const craftFilters = [
    'All',
    'Blue Pottery',
    'Madhubani Painting',
    'Wooden Handicrafts',
    'Terracotta Pottery',
    'Brass Art',
    'Handwoven Textiles',
    'Handmade Jewellery',
  ];

  useEffect(() => {
    const fetchArtisans = async () => {
      setLoading(true);
      try {
        const params = {};
        if (selectedCraft !== 'All') params.craft = selectedCraft;
        if (searchQuery.trim()) params.q = searchQuery.trim();

        const res = await api.get('/artisans', params);
        if (res && res.success && res.artisans && res.artisans.length > 0) {
          setArtisans(res.artisans);
        } else {
          fallbackFilter();
        }
      } catch {
        fallbackFilter();
      } finally {
        setLoading(false);
      }
    };

    const fallbackFilter = () => {
      let filtered = [...INITIAL_ARTISANS];
      if (selectedCraft !== 'All') {
        filtered = filtered.filter((a) =>
          a.craftTypes.some((c) => c.toLowerCase().includes(selectedCraft.toLowerCase()))
        );
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        filtered = filtered.filter(
          (a) =>
            a.name.toLowerCase().includes(q) ||
            a.displayName.toLowerCase().includes(q) ||
            a.location.city.toLowerCase().includes(q) ||
            a.location.state.toLowerCase().includes(q)
        );
      }
      setArtisans(filtered);
    };

    fetchArtisans();
  }, [selectedCraft, searchQuery]);

  return (
    <div className="artisans-directory-page">
      {/* Hero Strip */}
      <div className="artisans-hero-strip">
        <div className="container">
          <div className="directory-badge">
            <Sparkles size={14} /> {isHindi ? 'जीवंत विरासत परंपरा' : 'Living Heritage Genealogies'}
          </div>
          <h1 className="directory-title">
            {isHindi ? 'मुख्य शिल्पकार व पारंपरिक स्टूडियो' : 'Master Artisans & Traditional Studios'}
          </h1>
          <p className="directory-sub">
            {isHindi
              ? 'भारत के प्रमाणित मुख्य शिल्पकारों से सीधे जुड़ें। शून्य दलाली, प्रामाणिक हस्तनिर्मित कृतियां और विशेष कस्टम ऑर्डर।'
              : 'Connect directly with certified master craftsmen across India. Zero brokerage, genuine handmade pedigree, and custom commissions.'}
          </p>

          {/* Search Box */}
          <div className="artisans-search-wrap">
            <Search size={18} className="search-icon-inside" />
            <input
              type="text"
              placeholder={
                isHindi
                  ? 'शिल्पकार का नाम, स्टूडियो या शहर खोजें (उदा. जयपुर, मधुबनी)...'
                  : 'Search by artisan name, studio, or craft city (e.g. Jaipur, Madhubani)...'
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="directory-search-input"
            />
          </div>
        </div>
      </div>

      <div className="container directory-content">
        {/* Craft Filter Pills */}
        <div className="craft-filter-pills-row">
          {craftFilters.map((craft) => (
            <button
              key={craft}
              type="button"
              onClick={() => setSelectedCraft(craft)}
              className={`craft-pill-btn ${selectedCraft === craft ? 'active' : ''}`}
            >
              {isHindi ? (CRAFT_NAMES_MAP[craft] || craft) : craft}
            </button>
          ))}
        </div>

        {/* Artisans Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div className="spinner" style={{ margin: '0 auto 12px' }} />
            <p>{isHindi ? 'मुख्य शिल्पकार स्टूडियो लोड हो रहे हैं...' : 'Loading master artisan studios...'}</p>
          </div>
        ) : artisans.length > 0 ? (
          <div className="artisans-directory-grid">
            {artisans.map((artisan) => {
              const id = artisan._id || artisan.id;
              const cleanPhone = (artisan.whatsappNumber || '+919414012345').replace(/[^0-9]/g, '');
              const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                `Namaste ${artisan.displayName}! I found your workshop on ShilpSetu and would like to enquire about your craft.`
              )}`;

              return (
                <div key={id} className="artisan-full-card card card-elevated">
                  <div className="artisan-card-header">
                    <img
                      src={artisan.avatar || artisan.profileImage?.url || '/images/crafts/photo-1568319355288-10cc7f7fdf30.avif'}
                      alt={artisan.displayName}
                      className="artisan-directory-avatar"
                      loading="lazy"
                    />
                    <div className="artisan-meta-block">
                      <div className="title-verified-row">
                        <h3 className="artisan-title">{artisan.displayName}</h3>
                        <span className="verified-chip" title={isHindi ? 'सत्यापित मुख्य शिल्पकार' : 'Verified Master Artisan'}>
                          <ShieldCheck size={14} /> {isHindi ? 'सत्यापित' : 'Verified'}
                        </span>
                      </div>
                      <p className="artisan-subname">{isHindi ? `मुख्य शिल्पकार: ${artisan.name}` : `Master Craftsman: ${artisan.name}`}</p>
                      <div className="location-line">
                        <MapPin size={13} color="var(--color-primary)" />
                        <span>{artisan.location?.city}, {artisan.location?.state}</span>
                      </div>
                    </div>
                  </div>

                  <div className="artisan-card-body">
                    <p className="artisan-bio-snip">{artisan.bio}</p>

                    <div className="craft-tags-list">
                      {artisan.craftTypes?.map((c, i) => (
                        <span key={i} className="craft-tag-badge">
                          {isHindi ? (CRAFT_NAMES_MAP[c] || c) : c}
                        </span>
                      ))}
                    </div>

                    <div className="experience-awards-line">
                      <div className="exp-item">
                        <Award size={14} color="var(--color-gold-dark)" />
                        <span>{artisan.experienceYears || 15}+ {isHindi ? 'वर्षों का अनुभव' : 'Years Mastery'}</span>
                      </div>
                      {artisan.productCount && (
                        <span className="works-badge">{artisan.productCount} {isHindi ? 'कृतियां' : 'Creations'}</span>
                      )}
                    </div>
                  </div>

                  <div className="artisan-card-actions">
                    <Link to={`/artisans/${id}`} className="btn btn-primary btn-sm btn-studio">
                      <span>{isHindi ? 'स्टूडियो व शिल्प देखें' : 'View Studio & Works'}</span>
                      <ArrowRight size={14} />
                    </Link>

                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm btn-whatsapp"
                      title={isHindi ? 'सीधा व्हाट्सएप' : 'Direct WhatsApp'}
                    >
                      <MessageCircle size={16} color="#25D366" /> WhatsApp
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-state card" style={{ background: 'var(--color-bg-card)', padding: '60px 24px' }}>
            <Store size={36} color="var(--color-gold)" style={{ margin: '0 auto 12px' }} />
            <h3 className="empty-state-title">{isHindi ? 'कोई शिल्पकार नहीं मिला' : 'No Artisans Found'}</h3>
            <p className="empty-state-text">
              {isHindi
                ? `"${searchQuery}" से मेल खाता कोई शिल्पकार नहीं मिला। "सभी शिल्प" चुनकर देखें।`
                : `We couldn't find any verified artisans matching "${searchQuery}". Try selecting "All" categories.`}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCraft('All');
                setSearchQuery('');
              }}
              className="btn btn-primary btn-sm"
            >
              {isHindi ? 'सर्च रीसेट करें' : 'Reset Search'}
            </button>
          </div>
        )}
      </div>

      <style>{`
        .artisans-directory-page {
          background-color: var(--color-bg-main);
          min-height: 80vh;
          padding-bottom: var(--space-16);
        }
        .artisans-hero-strip {
          background-color: var(--color-bg-secondary);
          padding: var(--space-8) 0 var(--space-6);
          border-bottom: 1px solid var(--color-border);
          text-align: center;
          transition: background-color var(--transition-normal);
        }
        .directory-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--color-gold-dark);
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-gold-border);
          padding: 4px 12px;
          border-radius: var(--radius-full);
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: var(--space-2);
          transition: background-color var(--transition-normal);
        }
        .directory-title {
          font-family: var(--font-heading);
          font-size: clamp(1.8rem, 3vw + 0.5rem, 2.75rem);
          color: var(--color-text-main);
          margin-bottom: var(--space-2);
        }
        .directory-sub {
          font-size: var(--text-sm);
          color: var(--color-text-muted);
          max-width: 600px;
          margin: 0 auto var(--space-6);
        }
        .artisans-search-wrap {
          position: relative;
          max-width: 540px;
          margin: 0 auto;
        }
        .search-icon-inside {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-text-muted);
        }
        .directory-search-input {
          width: 100%;
          padding: 12px 18px 12px 46px;
          border-radius: var(--radius-full);
          border: 1px solid var(--color-border);
          background-color: var(--color-bg-card);
          color: var(--color-text-main);
          font-size: var(--text-sm);
          box-shadow: var(--shadow-sm);
          outline: none;
          transition: background-color var(--transition-normal);
        }
        .directory-search-input:focus {
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px rgba(140, 59, 36, 0.12);
        }
        .directory-content {
          margin-top: var(--space-6);
        }
        .craft-filter-pills-row {
          display: flex;
          gap: 8px;
          overflow-x: auto;
          padding-bottom: var(--space-4);
          margin-bottom: var(--space-6);
          border-bottom: 1px solid var(--color-border);
          -webkit-overflow-scrolling: touch;
        }
        .craft-pill-btn {
          white-space: nowrap;
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-border);
          color: var(--color-text-secondary);
          padding: 6px 14px;
          border-radius: var(--radius-full);
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        .craft-pill-btn.active {
          background-color: var(--color-primary);
          color: #FFFFFF;
          border-color: var(--color-primary);
        }
        .artisans-directory-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-6);
        }
        @media (min-width: 768px) {
          .artisans-directory-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (min-width: 1200px) {
          .artisans-directory-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
        .artisan-full-card {
          background-color: var(--color-bg-card);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          transition: background-color var(--transition-normal);
        }
        .artisan-card-header {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          padding: var(--space-5);
          border-bottom: 1px solid var(--color-border-subtle);
        }
        .artisan-directory-avatar {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid var(--color-gold);
          flex-shrink: 0;
        }
        .artisan-meta-block {
          flex: 1;
        }
        .title-verified-row {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }
        .artisan-title {
          font-family: var(--font-heading);
          font-size: 1.25rem;
          color: var(--color-text-main);
          line-height: 1.2;
        }
        .verified-chip {
          display: inline-flex;
          align-items: center;
          gap: 2px;
          background: var(--color-green-light);
          color: var(--color-green);
          font-size: 0.65rem;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: var(--radius-full);
        }
        .artisan-subname {
          font-size: 0.8rem;
          color: var(--color-text-muted);
        }
        .location-line {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 0.75rem;
          color: var(--color-primary);
          margin-top: 2px;
        }
        .artisan-card-body {
          padding: var(--space-5);
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .artisan-bio-snip {
          font-size: 0.85rem;
          color: var(--color-text-secondary);
          line-height: 1.55;
          margin-bottom: var(--space-4);
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .craft-tags-list {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-bottom: var(--space-4);
        }
        .craft-tag-badge {
          background-color: var(--color-bg-secondary);
          color: var(--color-text-main);
          font-size: 0.7rem;
          font-weight: 600;
          padding: 3px 8px;
          border-radius: var(--radius-sm);
        }
        .experience-awards-line {
          margin-top: auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: var(--space-3);
          border-top: 1px solid var(--color-border-subtle);
          font-size: 0.75rem;
          color: var(--color-text-muted);
        }
        .exp-item {
          display: flex;
          align-items: center;
          gap: 4px;
          color: var(--color-text-main);
          font-weight: 600;
        }
        .artisan-card-actions {
          display: flex;
          gap: var(--space-2);
          padding: 0 var(--space-5) var(--space-5);
        }
        .btn-studio {
          flex: 1;
        }
        .btn-whatsapp {
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
      `}</style>
    </div>
  );
};

export default Artisans;
