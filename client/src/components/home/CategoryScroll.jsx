import React from 'react';
import { Link } from 'react-router-dom';
import { INITIAL_CATEGORIES } from '../../data/mockData';
import { useLanguage } from '../../context/LanguageContext';
import { ChevronRight, Sparkles } from 'lucide-react';

const CAT_HINDI_NAMES = {
  'Blue Pottery': 'ब्लू पॉटरी',
  'Madhubani Painting': 'मधुबनी कला',
  'Handwoven Textiles': 'हथकरघा सिल्क',
  'Wooden Handicrafts': 'काष्ठ शिल्प',
  'Brass Art': 'पीतल शिल्प',
  'Terracotta Pottery': 'टेराकोटा शिल्प',
  'Handmade Jewellery': 'हस्तनिर्मित आभूषण',
};

const CategoryScroll = () => {
  const { t, isHindi } = useLanguage();

  return (
    <section className="categories-section">
      <div className="container">
        {/* Section Header */}
        <div className="section-header-flex">
          <div>
            <span className="section-eyebrow">{isHindi ? 'शिल्प विरासत' : 'Centuries of Craft'}</span>
            <h2 className="section-title">{isHindi ? 'पारंपरिक शिल्प श्रेणियों में खोजें' : 'Explore by Heritage Category'}</h2>
          </div>
          <Link to="/explore" className="see-all-link">
            <span>{isHindi ? 'सभी देखें' : 'View All'}</span>
            <ChevronRight size={16} />
          </Link>
        </div>

        {/* Categories container: grid on tablet/desktop */}
        <div className="categories-scroll categories-container">
          {INITIAL_CATEGORIES.map((cat) => {
            const displayName = isHindi ? (CAT_HINDI_NAMES[cat.name] || cat.name) : cat.name;

            return (
              <Link
                key={cat.id}
                to={`/explore?category=${encodeURIComponent(cat.name)}`}
                className="category-card"
              >
                <div className="category-img-box">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="category-img"
                    loading="lazy"
                  />
                  {cat.giTag && <span className="gi-tag-pill">{t('giTagged')}</span>}
                </div>
                <div className="category-meta">
                  <h3 className="category-name">{displayName}</h3>
                  <span className="category-region">{cat.originState}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <style>{`
        .categories-section {
          padding: var(--space-8) 0;
          background-color: var(--color-bg-main);
        }

        .section-header-flex {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          margin-bottom: var(--space-6);
        }
        .section-eyebrow {
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--color-primary);
          font-weight: 700;
          display: block;
          margin-bottom: 4px;
        }
        .section-title {
          font-family: var(--font-heading);
          font-size: clamp(1.4rem, 2.5vw + 0.5rem, 2.25rem);
          color: var(--color-text-main);
          line-height: 1.2;
        }
        .see-all-link {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: var(--text-sm);
          font-weight: 600;
          color: var(--color-primary);
        }
        .categories-container {
          display: flex;
          gap: var(--space-4);
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          padding-bottom: var(--space-3);
          -webkit-overflow-scrolling: touch;
        }
        @media (min-width: 1024px) {
          .categories-container {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            overflow-x: visible;
          }
        }
        @media (min-width: 1280px) {
          .categories-container {
            grid-template-columns: repeat(7, 1fr);
          }
        }
        .category-card {
          flex: 0 0 150px;
          scroll-snap-align: start;
          background: var(--color-bg-card);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          overflow: hidden;
          text-decoration: none;
          display: flex;
          flex-direction: column;
          transition: transform var(--transition-fast), box-shadow var(--transition-fast), background-color var(--transition-normal);
        }
        @media (min-width: 768px) {
          .category-card {
            flex: 0 0 190px;
          }
        }
        @media (min-width: 1024px) {
          .category-card {
            flex: auto;
          }
        }
        .category-card:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-md);
        }
        .category-img-box {
          position: relative;
          width: 100%;
          aspect-ratio: 1 / 1;
          background: var(--color-bg-secondary);
          overflow: hidden;
        }
        .category-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.4s ease;
        }
        .category-card:hover .category-img {
          transform: scale(1.08);
        }
        .gi-tag-pill {
          position: absolute;
          top: 8px;
          right: 8px;
          background-color: var(--color-green);
          color: #FFFFFF;
          font-size: 0.6rem;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: var(--radius-full);
        }
        .category-meta {
          padding: 10px 12px;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .category-name {
          font-family: var(--font-body);
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--color-text-main);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .category-region {
          font-size: 0.72rem;
          color: var(--color-text-muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      `}</style>
    </section>
  );
};

export default CategoryScroll;
