import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, ShieldCheck, HeartHandshake, Compass } from 'lucide-react';

const HeroSection = () => {
  return (
    <section className="hero-section">
      <div className="container hero-container">
        <div className="hero-text-content">
          <div className="hero-badge">
            <Sparkles size={14} color="var(--color-gold)" />
            <span>Digital Marketplace for Traditional Indian Artisans</span>
          </div>

          <h1 className="hero-title">
            Connecting Hands of Tradition to <span className="highlight-text">Hearts of the World.</span>
          </h1>

          <p className="hero-description">
            Discover exquisite handcrafted Blue Pottery, Madhubani Art, Banarasi Handlooms, and Lost-Wax Brass Castings. Enquire directly with verified master artisans across India without middleman markups.
          </p>

          <div className="hero-cta-group">
            <Link to="/explore" className="btn btn-primary btn-lg hero-btn">
              <Compass size={18} /> Explore Crafts
            </Link>
            <Link to="/custom-order" className="btn btn-secondary btn-lg hero-btn">
              Request Custom Order <ArrowRight size={18} />
            </Link>
          </div>

          {/* Value Stats Pills */}
          <div className="hero-stats-row">
            <div className="hero-stat-item">
              <span className="stat-number">100%</span>
              <span className="stat-label">Handcrafted Origin</span>
            </div>
            <div className="stat-divider" />
            <div className="hero-stat-item">
              <span className="stat-number">7+</span>
              <span className="stat-label">Heritage Craft Hubs</span>
            </div>
            <div className="stat-divider" />
            <div className="hero-stat-item">
              <span className="stat-number">Direct</span>
              <span className="stat-label">Artisan Enquiries</span>
            </div>
          </div>
        </div>

        {/* Visual Showcase (Featured Heritage Collage) */}
        <div className="hero-visual-content">
          <div className="hero-image-card main-hero-card">
            <img
              src="/images/crafts/photo-1651388318722-adde69b08475.avif"
              alt="Jaipur Blue Pottery Masterpiece"
              className="hero-main-img"
            />
            <div className="floating-craft-tag">
              <span className="tag-origin">Jaipur, Rajasthan</span>
              <span className="tag-name">Cobalt Blue Pottery</span>
            </div>
          </div>

          <div className="hero-image-card secondary-hero-card">
            <img
              src="/images/crafts/photo-1692481642832-1952101f74ab.avif"
              alt="Mithila Madhubani Folk Art"
              className="hero-sub-img"
            />
            <div className="floating-craft-tag">
              <span className="tag-origin">Mithila, Bihar</span>
              <span className="tag-name">Kachni Folk Art</span>
            </div>
          </div>

          <div className="hero-artisan-trust-badge">
            <HeartHandshake size={24} color="var(--color-primary)" />
            <div>
              <span className="trust-title">Zero Brokerage</span>
              <span className="trust-sub">Direct Customer Connection</span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .hero-section {
          background: linear-gradient(180deg, #F9F5EE 0%, #F5ECE0 100%);
          padding: var(--space-8) 0 var(--space-12);
          border-bottom: 1px solid var(--color-border);
          position: relative;
          overflow: hidden;
        }
        .hero-container {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-8);
          align-items: center;
        }
        @media (min-width: 1024px) {
          .hero-container {
            grid-template-columns: 1.15fr 0.85fr;
            gap: var(--space-12);
            padding-top: var(--space-4);
          }
        }
        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background-color: #FFFFFF;
          border: 1px solid var(--color-gold-border);
          color: var(--color-gold-dark);
          padding: 6px 14px;
          border-radius: var(--radius-full);
          font-size: 0.8rem;
          font-weight: 600;
          box-shadow: var(--shadow-sm);
          margin-bottom: var(--space-4);
        }
        .hero-title {
          font-family: var(--font-heading);
          font-size: clamp(2.2rem, 3.5vw + 1rem, 3.75rem);
          line-height: 1.12;
          color: var(--color-text-main);
          margin-bottom: var(--space-4);
        }
        .highlight-text {
          color: var(--color-primary);
          font-style: italic;
          position: relative;
        }
        .hero-description {
          font-size: clamp(0.95rem, 1vw + 0.5rem, 1.125rem);
          color: var(--color-text-secondary);
          line-height: 1.65;
          margin-bottom: var(--space-6);
          max-width: 580px;
        }
        .hero-cta-group {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-3);
          margin-bottom: var(--space-8);
        }
        @media (max-width: 480px) {
          .hero-btn {
            width: 100%;
          }
        }
        .hero-stats-row {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          padding-top: var(--space-4);
          border-top: 1px solid rgba(140, 59, 36, 0.15);
        }
        .hero-stat-item {
          display: flex;
          flex-direction: column;
        }
        .stat-number {
          font-family: var(--font-heading);
          font-size: 1.45rem;
          font-weight: 700;
          color: var(--color-primary);
          line-height: 1.1;
        }
        .stat-label {
          font-size: 0.75rem;
          color: var(--color-text-muted);
          font-weight: 500;
        }
        .stat-divider {
          width: 1px;
          height: 32px;
          background-color: var(--color-border);
        }
        .hero-visual-content {
          position: relative;
          min-height: 340px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        @media (min-width: 768px) {
          .hero-visual-content {
            min-height: 420px;
          }
        }
        .hero-image-card {
          position: relative;
          border-radius: var(--radius-xl);
          overflow: hidden;
          box-shadow: var(--shadow-lg);
          border: 4px solid #FFFFFF;
        }
        .main-hero-card {
          width: 75%;
          aspect-ratio: 4 / 4.5;
          z-index: 1;
        }
        .hero-main-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .secondary-hero-card {
          position: absolute;
          width: 50%;
          aspect-ratio: 1 / 1;
          right: 0;
          bottom: -15px;
          z-index: 2;
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.15);
        }
        .hero-sub-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .floating-craft-tag {
          position: absolute;
          bottom: 12px;
          left: 12px;
          right: 12px;
          background: rgba(39, 30, 25, 0.85);
          backdrop-filter: blur(6px);
          color: #FFFFFF;
          padding: 6px 12px;
          border-radius: var(--radius-md);
          display: flex;
          flex-direction: column;
        }
        .tag-origin {
          font-size: 0.65rem;
          color: var(--color-gold-light);
          text-transform: uppercase;
        }
        .tag-name {
          font-size: 0.8rem;
          font-weight: 600;
        }
        .hero-artisan-trust-badge {
          position: absolute;
          top: 15px;
          left: -10px;
          background: #FFFFFF;
          padding: 8px 14px;
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-md);
          display: flex;
          align-items: center;
          gap: 10px;
          z-index: 3;
          border: 1px solid var(--color-border);
        }
        .trust-title {
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--color-text-main);
          display: block;
        }
        .trust-sub {
          font-size: 0.7rem;
          color: var(--color-text-muted);
          display: block;
        }
      `}</style>
    </section>
  );
};

export default HeroSection;
