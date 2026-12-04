import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const CRAFT_STATES = [
  {
    id: 'Kashmir',
    name: 'Jammu & Kashmir',
    nameHi: 'जम्मू और कश्मीर',
    hub: 'Srinagar • Budgam',
    crafts: ['Pashmina Shawls', 'Walnut Wood Carving', 'Paper Mache'],
    giTag: 'Kashmir Pashmina (GI)',
    summary: 'Famed for fine hand-spun Changthangi wool weaving and intricate walnut wood lattice carving.',
    summaryHi: 'महीन हस्त-निर्मित पश्मीना बुनाई और अखरोट की लकड़ी की बारीक नक्काशी के लिए प्रसिद्ध।',
    x: 112,
    y: 44,
  },
  {
    id: 'Rajasthan',
    name: 'Rajasthan',
    nameHi: 'राजस्थान',
    hub: 'Jaipur • Sanganer • Barmer',
    crafts: ['Blue Pottery', 'Sanganeri Block Print', 'Terracotta Pottery'],
    giTag: 'Jaipur Blue Pottery (GI)',
    summary: 'Quartz-based cobalt blue glazed pottery, hand-carved wooden blocks, and royal Rajasthani craftsmanship.',
    summaryHi: 'क्वार्ट्ज़ आधारित कोबाल्ट ब्लू पॉटरी, सांगानेरी ब्लॉक प्रिंट और पारंपरिक टेराकोटा कला।',
    x: 82,
    y: 130,
  },
  {
    id: 'Uttar Pradesh',
    name: 'Uttar Pradesh',
    nameHi: 'उत्तर प्रदेश',
    hub: 'Varanasi • Saharanpur • Moradabad',
    crafts: ['Banarasi Silk', 'Saharanpur Woodwork', 'Brass Engraving'],
    giTag: 'Banaras Brocades & Sarees (GI)',
    summary: 'Centuries-old Banarasi zari handloom brocade alongside sculpted sheesham woodwork and brassware.',
    summaryHi: 'बनारसी ज़री हथकरघा रेशम और सहारनपुर की शीशम काष्ठ नक्काशी की जीवंत परंपरा।',
    x: 158,
    y: 128,
  },
  {
    id: 'Bihar',
    name: 'Bihar',
    nameHi: 'बिहार',
    hub: 'Madhubani • Jitwarpur',
    crafts: ['Madhubani Painting', 'Sikki Grass Craft', 'Sujani Embroidery'],
    giTag: 'Madhubani Painting (GI)',
    summary: 'Natural pigment Mithila folk art created with bamboo nibs and centuries of storytelling tradition.',
    summaryHi: 'प्राकृतिक रंगों और बांस की कलम से बनी विश्व-प्रसिद्ध मिथिला मधुबनी लोक चित्रकला।',
    x: 215,
    y: 142,
  },
  {
    id: 'Gujarat',
    name: 'Gujarat',
    nameHi: 'गुजरात',
    hub: 'Bhuj • Patan • Kutch',
    crafts: ['Patola Silk', 'Kutch Embroidery', 'Rogan Painting'],
    giTag: 'Patan Patola & Kutch Craft (GI)',
    summary: 'Vibrant mirror-work textiles, double-ikat silk weaving, and arid-region earthen pottery.',
    summaryHi: 'चमकीली कच्छ कढ़ाई, डबल-इकत पटोला सिल्क और पारंपरिक मिट्टी कला।',
    x: 68,
    y: 186,
  },
  {
    id: 'Madhya Pradesh',
    name: 'Madhya Pradesh',
    nameHi: 'मध्य प्रदेश',
    hub: 'Chanderi • Bagh • Dindori',
    crafts: ['Chanderi Handloom', 'Bagh Print', 'Gond Art'],
    giTag: 'Chanderi Sarees & Bagh Print (GI)',
    summary: 'Featherlight Chanderi weaves, vegetable-dyed Bagh block prints, and expressive tribal Gond storytelling.',
    summaryHi: 'हल्के चंदेरी वस्त्र, प्राकृतिक बाघ प्रिंट और जनजातीय गोंड चित्रकला की धरोहर।',
    x: 136,
    y: 182,
  },
  {
    id: 'Chhattisgarh',
    name: 'Chhattisgarh',
    nameHi: 'छत्तीसगढ़',
    hub: 'Bastar • Kondagaon',
    crafts: ['Bastar Dhokra Brass', 'Wrought Iron Loha Shilp', 'Kosa Silk'],
    giTag: 'Bastar Dhokra (GI)',
    summary: '4,000-year-old lost-wax brass casting crafted by Bastar tribal artisans with zero modern machinery.',
    summaryHi: 'लॉस्ट-वैक्स तकनीक से निर्मित 4,000 वर्ष पुरानी बस्तर ढोकरा पीतल कला।',
    x: 180,
    y: 204,
  },
  {
    id: 'Odisha',
    name: 'Odisha',
    nameHi: 'ओडिशा',
    hub: 'Cuttack • Raghurajpur • Pipli',
    crafts: ['Silver Filigree (Tarakasi)', 'Pattachitra Art', 'Applique'],
    giTag: 'Cuttack Rupa Tarakasi (GI)',
    summary: 'Delicate twisted pure silver filigree jewellery and palm-leaf mythological scroll paintings.',
    summaryHi: 'बारीक चांदी तारकशी आभूषण और पारंपरिक पट्टचित्र कथा चित्रकला।',
    x: 212,
    y: 222,
  },
];

const IndiaCraftMap = () => {
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const [selectedId, setSelectedId] = useState('Rajasthan');

  const activeState = CRAFT_STATES.find((s) => s.id === selectedId) || CRAFT_STATES[0];

  return (
    <section className="craft-map-section">
      <div className="container">
        <div className="section-head-center">
          <span className="section-eyebrow">
            {isHindi ? 'भारत का हस्तशिल्प मानचित्र' : 'GEOGRAPHICAL INDICATION TRAIL'}
          </span>
          <h2 className="section-title">
            {isHindi ? 'भारत के पारंपरिक शिल्प केंद्र खोजें' : 'Interactive Heritage Craft Map of India'}
          </h2>
          <p className="section-subtext">
            {isHindi
              ? 'किसी भी राज्य पर क्लिक करें और वहां के प्रमाणित GI-टैग शिल्प व कारीगरों को देखें।'
              : 'Select any craft hub on the map to discover regional GI-protected traditions and authentic workshops.'}
          </p>
        </div>

        <div className="craft-map-grid">
          {/* Left: Stylized Interactive SVG Map of India */}
          <div className="craft-map-canvas-card">
            <svg viewBox="0 0 320 350" className="india-svg-map" role="img" aria-label="Interactive India Craft Map">
              <defs>
                <radialGradient id="mapGlow" cx="50%" cy="45%" r="55%">
                  <stop offset="0%" stopColor="rgba(196, 151, 70, 0.22)" />
                  <stop offset="100%" stopColor="rgba(161, 61, 34, 0.04)" />
                </radialGradient>
              </defs>

              {/* Stylized India Geographic Silhouette */}
              <path
                d="M112 18 L138 26 L152 48 L142 66 L160 88 L178 106 L216 118 L244 114 L268 106 L292 122 L286 144 L262 152 L252 174 L232 172 L222 198 L228 220 L204 242 L176 266 L158 298 L142 332 L126 322 L114 288 L98 252 L92 220 L74 214 L52 194 L46 176 L68 164 L60 140 L74 110 L96 84 L92 54 L96 32 Z"
                fill="url(#mapGlow)"
                stroke="var(--color-gold)"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />

              {/* Subtle Latitude/Longitude Heritage Grid */}
              <line x1="40" y1="140" x2="285" y2="140" stroke="var(--color-border)" strokeDasharray="3 4" strokeWidth="0.8" />
              <line x1="40" y1="215" x2="265" y2="215" stroke="var(--color-border)" strokeDasharray="3 4" strokeWidth="0.8" />
              <line x1="145" y1="25" x2="145" y2="330" stroke="var(--color-border)" strokeDasharray="3 4" strokeWidth="0.8" />

              {/* Interactive State Pins */}
              {CRAFT_STATES.map((st) => {
                const isSelected = st.id === activeState.id;
                return (
                  <g
                    key={st.id}
                    className="map-pin-node"
                    onClick={() => setSelectedId(st.id)}
                    onMouseEnter={() => setSelectedId(st.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    {isSelected && (
                      <circle cx={st.x} cy={st.y} r="15" fill="rgba(161, 61, 34, 0.22)" />
                    )}
                    <circle
                      cx={st.x}
                      cy={st.y}
                      r={isSelected ? 7.5 : 5.5}
                      fill={isSelected ? 'var(--color-primary)' : 'var(--color-gold)'}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <text
                      x={st.x + 10}
                      y={st.y + 4}
                      fontSize={isSelected ? '10.5' : '9'}
                      fontWeight={isSelected ? '700' : '600'}
                      fill={isSelected ? 'var(--color-primary)' : 'var(--color-text-secondary)'}
                    >
                      {st.id === 'Jammu & Kashmir' || st.id === 'Kashmir' ? 'Kashmir' : st.id}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Quick Mobile/Touch State Switcher Chips */}
            <div className="map-quick-chips">
              {CRAFT_STATES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedId(st.id)}
                  className={`map-state-chip ${st.id === activeState.id ? 'active' : ''}`}
                >
                  {isHindi ? st.nameHi : st.name}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Active State Craft Dossier */}
          <div className="craft-dossier-card card">
            <div className="dossier-top-badges">
              <span className="dossier-state-pill">
                <MapPin size={13} /> {isHindi ? activeState.nameHi : activeState.name}
              </span>
              <span className="dossier-gi-pill">
                <ShieldCheck size={13} /> {activeState.giTag}
              </span>
            </div>

            <h3 className="dossier-title">
              {isHindi ? `${activeState.nameHi} की शिल्प विरासत` : `${activeState.name} Craft Clusters`}
            </h3>
            <p className="dossier-hubs">
              <Sparkles size={14} color="var(--color-gold-dark)" /> {isHindi ? 'प्रमुख केंद्र:' : 'Master Hubs:'}{' '}
              <strong>{activeState.hub}</strong>
            </p>

            <p className="dossier-summary">{isHindi ? activeState.summaryHi : activeState.summary}</p>

            <div className="dossier-crafts-block">
              <span className="dossier-label">{isHindi ? 'प्रसिद्ध हस्तशिल्प:' : 'Signature Heritage Crafts:'}</span>
              <div className="dossier-craft-tags">
                {activeState.crafts.map((craft) => (
                  <Link
                    key={craft}
                    to={`/explore?q=${encodeURIComponent(craft.split(' ')[0])}`}
                    className="dossier-craft-link"
                  >
                    {craft}
                  </Link>
                ))}
              </div>
            </div>

            <div className="dossier-cta-row">
              <Link
                to={`/explore?region=${encodeURIComponent(activeState.id)}`}
                className="btn btn-primary"
              >
                {isHindi ? `${activeState.nameHi} के शिल्प देखें` : `Explore ${activeState.name} Crafts`}{' '}
                <ArrowRight size={16} />
              </Link>
              <Link to="/artisans" className="btn btn-secondary">
                {isHindi ? 'शिल्पकार देखें' : 'Meet Artisans'}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .craft-map-section {
          padding: var(--space-12) 0;
          background: var(--color-bg-secondary);
          border-top: 1px solid var(--color-border-subtle);
          border-bottom: 1px solid var(--color-border-subtle);
        }
        .craft-map-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-6);
          align-items: center;
        }
        @media (min-width: 900px) {
          .craft-map-grid {
            grid-template-columns: 1.05fr 1fr;
          }
        }
        .craft-map-canvas-card {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          padding: var(--space-5);
          text-align: center;
        }
        .india-svg-map {
          width: 100%;
          max-width: 360px;
          height: auto;
          margin: 0 auto 14px;
          display: block;
        }
        .map-quick-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          justify-content: center;
        }
        .map-state-chip {
          padding: 5px 10px;
          border-radius: var(--radius-full);
          border: 1px solid var(--color-border);
          background: var(--color-bg-main);
          color: var(--color-text-secondary);
          font-size: 0.74rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s;
        }
        .map-state-chip.active {
          background: var(--color-primary);
          color: #FFFFFF;
          border-color: var(--color-primary);
        }
        .craft-dossier-card {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          padding: var(--space-6);
        }
        .dossier-top-badges {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 12px;
        }
        .dossier-state-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          border-radius: var(--radius-full);
          background: rgba(161, 61, 34, 0.12);
          color: var(--color-primary);
          font-size: 0.75rem;
          font-weight: 700;
        }
        .dossier-gi-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          border-radius: var(--radius-full);
          background: rgba(196, 151, 70, 0.16);
          color: var(--color-gold-dark);
          font-size: 0.75rem;
          font-weight: 700;
        }
        .dossier-title {
          font-family: var(--font-heading);
          font-size: 1.6rem;
          color: var(--color-text-main);
          margin: 0 0 6px;
        }
        .dossier-hubs {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.85rem;
          color: var(--color-text-secondary);
          margin-bottom: 12px;
        }
        .dossier-summary {
          font-size: 0.92rem;
          color: var(--color-text-secondary);
          line-height: 1.65;
          margin-bottom: 18px;
        }
        .dossier-label {
          display: block;
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--color-text-muted);
          font-weight: 700;
          margin-bottom: 8px;
        }
        .dossier-craft-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 20px;
        }
        .dossier-craft-link {
          padding: 6px 12px;
          border-radius: var(--radius-md);
          border: 1px solid var(--color-border);
          background: var(--color-bg-main);
          color: var(--color-text-main);
          font-size: 0.8rem;
          font-weight: 600;
          text-decoration: none;
        }
        .dossier-craft-link:hover {
          border-color: var(--color-primary);
          color: var(--color-primary);
        }
        .dossier-cta-row {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }
      `}</style>
    </section>
  );
};

export default IndiaCraftMap;
