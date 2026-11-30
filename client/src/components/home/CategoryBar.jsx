import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

// Authentic craft symbols inspired by Flipkart/Myntra category icons
const CRAFT_CATEGORIES = [
  {
    id: 'all',
    name: 'All Crafts',
    shortName: 'All Crafts',
    hiName: 'सभी शिल्प',
    categoryParam: 'All',
    bgColor: '#FFF7ED',
    iconColor: '#C2410C',
    borderColor: '#FED7AA',
    symbol: (
      // Grid of Handcrafted Masterpieces
      <svg viewBox="0 0 48 48" width="32" height="32" fill="none">
        <rect x="9" y="9" width="12" height="12" rx="3" fill="#EA580C" fillOpacity="0.25" stroke="#C2410C" strokeWidth="2.5" />
        <rect x="27" y="9" width="12" height="12" rx="3" fill="#3B82F6" fillOpacity="0.25" stroke="#1D4ED8" strokeWidth="2.5" />
        <rect x="9" y="27" width="12" height="12" rx="3" fill="#14B8A6" fillOpacity="0.25" stroke="#0D9488" strokeWidth="2.5" />
        <rect x="27" y="27" width="12" height="12" rx="3" fill="#A855F7" fillOpacity="0.25" stroke="#9333EA" strokeWidth="2.5" />
      </svg>
    ),
  },
  {
    id: 'blue-pottery',
    name: 'Blue Pottery',
    shortName: 'Blue Pottery',
    hiName: 'ब्लू पॉटरी',
    categoryParam: 'Blue Pottery',
    bgColor: '#EFF6FF',
    iconColor: '#1D4ED8',
    borderColor: '#BFDBFE',
    symbol: (
      // Jaipur Blue Pottery Ceramic Vase & Glaze Motif
      <svg viewBox="0 0 48 48" width="32" height="32" fill="none">
        <path
          d="M16 10h16v4c0 3-4 6-4 9 0 6 8 8 8 13 0 4-4 6-12 6s-12-2-12-6c0-5 8-7 8-13 0-3-4-6-4-9v-4z"
          fill="#3B82F6"
          fillOpacity="0.2"
          stroke="#1D4ED8"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M19 10V6h10v4" stroke="#1D4ED8" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="24" cy="27" r="4" fill="#1D4ED8" />
        <path d="M24 23v-3M24 34v-3M20 27h-3M31 27h-3" stroke="#1D4ED8" strokeWidth="2" strokeLinecap="round" />
        <path d="M16 38c2.5 2 5 3 8 3s5.5-1 8-3" stroke="#1D4ED8" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'madhubani',
    name: 'Madhubani Art',
    shortName: 'Madhubani',
    hiName: 'मधुबनी कला',
    categoryParam: 'Madhubani Painting',
    bgColor: '#FEF2F2',
    iconColor: '#DC2626',
    borderColor: '#FECACA',
    symbol: (
      // Mithila Traditional Sacred Fish & Lotus Folk Motif
      <svg viewBox="0 0 48 48" width="32" height="32" fill="none">
        <path
          d="M8 24c8-10 24-10 32 0-8 10-24 10-32 0z"
          fill="#EF4444"
          fillOpacity="0.2"
          stroke="#DC2626"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M40 24l4-5v10l-4-5z" fill="#DC2626" />
        <circle cx="16" cy="24" r="2.5" fill="#DC2626" />
        <path d="M22 17c2 4 2 10 0 14M28 17c2 4 2 10 0 14" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
        <circle cx="24" cy="9" r="2" fill="#F59E0B" />
        <circle cx="24" cy="39" r="2" fill="#F59E0B" />
      </svg>
    ),
  },
  {
    id: 'handwoven',
    name: 'Handloom Silks',
    shortName: 'Handloom',
    hiName: 'हथकरघा सिल्क',
    categoryParam: 'Handwoven Textiles',
    bgColor: '#FAF5FF',
    iconColor: '#9333EA',
    borderColor: '#E9D5FF',
    symbol: (
      // Traditional Loom Shuttle & Silk Fabric Drape
      <svg viewBox="0 0 48 48" width="32" height="32" fill="none">
        <path
          d="M6 24c0-5 12-14 18-14s18 9 18 14-12 14-18 14S6 29 6 24z"
          fill="#A855F7"
          fillOpacity="0.2"
          stroke="#9333EA"
          strokeWidth="2.5"
        />
        <rect x="18" y="18" width="12" height="12" rx="2" stroke="#9333EA" strokeWidth="2" fill="#FFFFFF" />
        <path d="M21 24h6M24 21v6" stroke="#9333EA" strokeWidth="2" strokeLinecap="round" />
        <path d="M12 24h3M33 24h3" stroke="#9333EA" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'wooden',
    name: 'Wooden Carvings',
    shortName: 'Woodcraft',
    hiName: 'काष्ठ शिल्प',
    categoryParam: 'Wooden Handicrafts',
    bgColor: '#FEFCE8',
    iconColor: '#A16207',
    borderColor: '#FEF08A',
    symbol: (
      // Teakwood Carved Artifact & Tarkashi Wire Inlay
      <svg viewBox="0 0 48 48" width="32" height="32" fill="none">
        <rect
          x="10"
          y="10"
          width="28"
          height="28"
          rx="6"
          fill="#FACC15"
          fillOpacity="0.25"
          stroke="#A16207"
          strokeWidth="2.5"
        />
        <path d="M10 24h28M24 10v28" stroke="#A16207" strokeWidth="2" strokeDasharray="2 3" />
        <path
          d="M17 17l14 14M31 17L17 31"
          stroke="#A16207"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="24" cy="24" r="5" fill="#FFFFFF" stroke="#A16207" strokeWidth="2" />
      </svg>
    ),
  },
  {
    id: 'brass',
    name: 'Brass Artefacts',
    shortName: 'Brass Art',
    hiName: 'पीतल शिल्प',
    categoryParam: 'Brass Art',
    bgColor: '#FFFBEB',
    iconColor: '#B45309',
    borderColor: '#FDE68A',
    symbol: (
      // Sacred Temple Diya Lamp & Dhokra Bell
      <svg viewBox="0 0 48 48" width="32" height="32" fill="none">
        <path
          d="M14 26c0 6 4.5 10 10 10s10-4 10-10H14z"
          fill="#F59E0B"
          fillOpacity="0.3"
          stroke="#B45309"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M24 36v5M18 41h12" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" />
        <path
          d="M24 9c0 4-4 8-4 12h8c0-4-4-8-4-12z"
          fill="#EA580C"
          stroke="#B45309"
          strokeWidth="2"
        />
        <circle cx="24" cy="18" r="1.5" fill="#FEF08A" />
      </svg>
    ),
  },
  {
    id: 'jewellery',
    name: 'Tribal Jewellery',
    shortName: 'Jewellery',
    hiName: 'आभूषण शिल्प',
    categoryParam: 'Handmade Jewellery',
    bgColor: '#F0FDFA',
    iconColor: '#0D9488',
    borderColor: '#99F6E4',
    symbol: (
      // Silver Filigree Jhumka & Traditional Ornament
      <svg viewBox="0 0 48 48" width="32" height="32" fill="none">
        <circle cx="24" cy="12" r="4" fill="#0D9488" fillOpacity="0.2" stroke="#0D9488" strokeWidth="2" />
        <path
          d="M14 22c0-3 4-5 10-5s10 2 10 5l-2 10H16l-2-10z"
          fill="#14B8A6"
          fillOpacity="0.25"
          stroke="#0D9488"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx="17" cy="36" r="2" fill="#0D9488" />
        <circle cx="24" cy="37" r="2" fill="#0D9488" />
        <circle cx="31" cy="36" r="2" fill="#0D9488" />
      </svg>
    ),
  },
  {
    id: 'terracotta',
    name: 'Terracotta Craft',
    shortName: 'Terracotta',
    hiName: 'टेराकोटा शिल्प',
    categoryParam: 'Terracotta Pottery',
    bgColor: '#FFF7ED',
    iconColor: '#C2410C',
    borderColor: '#FED7AA',
    symbol: (
      // Earthen Kalash Pot Shaped on Potter's Wheel
      <svg viewBox="0 0 48 48" width="32" height="32" fill="none">
        <path
          d="M17 12h14v3c0 2-3 4-3 6 4 3 8 7 8 13 0 4-4 6-12 6s-12-2-12-6c0-6 4-10 8-13 0-2-3-4-3-6v-3z"
          fill="#EA580C"
          fillOpacity="0.25"
          stroke="#C2410C"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <ellipse cx="24" cy="12" rx="7" ry="2" fill="#C2410C" />
        <path d="M16 28h16M14 34h20" stroke="#C2410C" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'all-crafts',
    name: 'Custom Order',
    shortName: 'Custom Craft',
    hiName: 'कस्टम शिल्प',
    categoryParam: 'All',
    bgColor: '#FFF1F2',
    iconColor: '#BE123C',
    borderColor: '#FECDD3',
    symbol: (
      // Bespoke Custom Commission Sparkles
      <svg viewBox="0 0 48 48" width="32" height="32" fill="none">
        <path
          d="M24 6l3.5 10.5L38 20l-10.5 3.5L24 34l-3.5-10.5L10 20l10.5-3.5L24 6z"
          fill="#F43F5E"
          fillOpacity="0.25"
          stroke="#BE123C"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx="36" cy="10" r="2.5" fill="#BE123C" />
        <circle cx="38" cy="34" r="2" fill="#BE123C" />
        <circle cx="10" cy="34" r="2" fill="#BE123C" />
      </svg>
    ),
  },
];

const CategoryBar = () => {
  const { isHindi } = useLanguage();

  const getTargetUrl = (cat) => {
    if (cat.id === 'all') return '/explore';
    if (cat.id === 'all-crafts') return '/custom-order';
    return `/explore?category=${encodeURIComponent(cat.categoryParam)}`;
  };

  return (
    <nav className="flipkart-category-bar" aria-label="Craft Categories Navigation">
      <div className="container category-bar-container">
        <div className="category-scroll-strip">
          {CRAFT_CATEGORIES.map((cat) => {
            const displayName = isHindi ? (cat.hiName || cat.shortName) : cat.shortName;
            const targetUrl = getTargetUrl(cat);

            return (
              <Link
                key={cat.id}
                to={targetUrl}
                className="category-item-card"
                title={isHindi ? `${displayName} संग्रह देखें` : `Explore ${cat.name}`}
              >
                <div
                  className="category-symbol-bubble"
                  style={{
                    backgroundColor: cat.bgColor,
                    borderColor: cat.borderColor,
                  }}
                >
                  {cat.symbol}
                </div>
                <span className="category-item-label">
                  {displayName}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <style>{`
        .flipkart-category-bar {
          background-color: var(--color-bg-card);
          border-bottom: 1px solid var(--color-border);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
          width: 100%;
          position: relative;
          z-index: 10;
          transition: background-color var(--transition-normal);
        }

        .category-bar-container {
          padding: 8px 16px;
        }

        .category-scroll-strip {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
          padding: 4px 2px;
        }

        .category-scroll-strip::-webkit-scrollbar {
          display: none;
        }

        .category-item-card {
          background: none;
          border: none;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          flex: 0 0 auto;
          padding: 4px 8px;
          border-radius: var(--radius-md);
          transition: transform 0.2s ease, color 0.2s ease;
          cursor: pointer;
          position: relative;
        }

        .category-item-card:hover {
          transform: translateY(-2px);
        }

        .category-symbol-bubble {
          width: 54px;
          height: 54px;
          border-radius: 50%;
          border: 1.5px solid transparent;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
        }

        .category-symbol-bubble.active-bubble {
          transform: scale(1.05);
        }

        .category-item-card:hover .category-symbol-bubble {
          transform: scale(1.08);
          box-shadow: 0 4px 12px rgba(140, 59, 36, 0.15);
        }

        .category-item-label {
          font-family: var(--font-body);
          font-size: 0.78rem;
          font-weight: 600;
          color: var(--color-text-main);
          white-space: nowrap;
          text-align: center;
          transition: color 0.2s ease;
        }

        .category-item-label.active-label {
          color: var(--color-primary);
          font-weight: 700;
        }

        .active-dot-indicator {
          width: 20px;
          height: 3px;
          border-radius: 999px;
          background-color: var(--color-primary);
          margin-top: -2px;
          animation: fadeIn 0.2s ease-out;
        }

        .category-item-card:hover .category-item-label {
          color: var(--color-primary);
        }

        /* Desktop view: evenly distributed across full container */
        @media (min-width: 1024px) {
          .category-bar-container {
            padding: 10px var(--space-6);
          }
          .category-scroll-strip {
            justify-content: space-around;
            gap: 16px;
          }
          .category-symbol-bubble {
            width: 58px;
            height: 58px;
          }
          .category-item-label {
            font-size: 0.82rem;
          }
        }

        /* Mobile view: smooth horizontal touch swipe */
        @media (max-width: 768px) {
          .category-bar-container {
            padding: 6px 8px;
          }
          .category-scroll-strip {
            justify-content: flex-start;
            gap: 10px;
          }
          .category-symbol-bubble {
            width: 48px;
            height: 48px;
          }
          .category-symbol-bubble svg {
            width: 26px;
            height: 26px;
          }
          .category-item-label {
            font-size: 0.72rem;
          }
        }
      `}</style>
    </nav>
  );
};

export default CategoryBar;
