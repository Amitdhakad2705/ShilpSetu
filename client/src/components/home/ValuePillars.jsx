import React from 'react';
import { ShieldCheck, MessageCircle, Sparkles, Leaf } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const ValuePillars = () => {
  const { t } = useLanguage();

  const pillars = [
    {
      icon: <ShieldCheck size={28} color="var(--color-primary)" />,
      title: t('pillar1Title'),
      desc: t('pillar1Desc'),
    },
    {
      icon: <MessageCircle size={28} color="var(--color-gold-dark)" />,
      title: t('pillar2Title'),
      desc: t('pillar2Desc'),
    },
    {
      icon: <Sparkles size={28} color="var(--color-green)" />,
      title: t('pillar3Title'),
      desc: t('pillar3Desc'),
    },
    {
      icon: <Leaf size={28} color="var(--color-primary)" />,
      title: t('pillar4Title'),
      desc: t('pillar4Desc'),
    },
  ];

  return (
    <section className="pillars-section">
      <div className="container">
        <div className="pillars-grid">
          {pillars.map((p, idx) => (
            <div key={idx} className="pillar-card card">
              <div className="pillar-icon-box">{p.icon}</div>
              <h3 className="pillar-title">{p.title}</h3>
              <p className="pillar-desc">{p.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .pillars-section {
          padding: var(--space-10) 0;
          background-color: var(--color-bg-main);
          border-top: 1px solid var(--color-border);
          border-bottom: 1px solid var(--color-border);
        }
        .pillars-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-4);
        }
        @media (min-width: 640px) {
          .pillars-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (min-width: 1024px) {
          .pillars-grid {
            grid-template-columns: repeat(4, 1fr);
          }
        }
        .pillar-card {
          padding: var(--space-6);
          background-color: var(--color-bg-card);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
          transition: background-color var(--transition-normal);
        }
        .pillar-icon-box {
          width: 56px;
          height: 56px;
          background-color: var(--color-bg-secondary);
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: var(--space-4);
        }
        .pillar-title {
          font-family: var(--font-heading);
          font-size: 1.25rem;
          color: var(--color-text-main);
          margin-bottom: var(--space-2);
        }
        .pillar-desc {
          font-size: 0.85rem;
          color: var(--color-text-muted);
          line-height: 1.55;
        }
      `}</style>
    </section>
  );
};

export default ValuePillars;
