import React from 'react';
import { Link } from 'react-router-dom';
import HeroSection from '../components/home/HeroSection';
import CategoryScroll from '../components/home/CategoryScroll';
import FeaturedProducts from '../components/home/FeaturedProducts';
import ValuePillars from '../components/home/ValuePillars';
import { INITIAL_ARTISANS } from '../data/mockData';
import { MapPin, Award, ArrowRight, Store } from 'lucide-react';

const Home = () => {
  return (
    <div className="home-page-view">
      {/* 1. Hero Section */}
      <HeroSection />

      {/* 2. Horizontally scrollable Craft Categories */}
      <CategoryScroll />

      {/* 3. Featured Masterpiece Products */}
      <FeaturedProducts />

      {/* 4. Value Pillars & Direct Impact */}
      <ValuePillars />

      {/* 5. Master Artisan Spotlight */}
      <section className="artisan-spotlight-section">
        <div className="container">
          <div className="section-head-center">
            <span className="section-eyebrow">The Living Traditions</span>
            <h2 className="section-title">Meet Master Artisans Behind the Crafts</h2>
            <p className="section-subtext">
              Preserving sacred techniques passed down across generations. Connect directly with their registered studios.
            </p>
          </div>

          <div className="artisans-grid">
            {INITIAL_ARTISANS.map((artisan) => (
              <div key={artisan._id} className="artisan-card card card-elevated">
                <div className="artisan-card-header">
                  <img
                    src={artisan.avatar}
                    alt={artisan.name}
                    className="artisan-avatar-img"
                    loading="lazy"
                  />
                  <div className="artisan-basic-meta">
                    <h3 className="artisan-display-name">{artisan.displayName}</h3>
                    <p className="artisan-real-name">{artisan.name}</p>
                    <div className="artisan-location-pill">
                      <MapPin size={12} />
                      <span>{artisan.location.city}, {artisan.location.state}</span>
                    </div>
                  </div>
                </div>

                <div className="artisan-card-body">
                  <p className="artisan-short-bio">{artisan.bio}</p>

                  <div className="artisan-craft-tags">
                    {artisan.craftTypes.map((c, i) => (
                      <span key={i} className="craft-tag-pill">{c}</span>
                    ))}
                  </div>

                  <div className="artisan-stats-line">
                    <div className="artisan-exp">
                      <Award size={14} color="var(--color-gold-dark)" />
                      <span>{artisan.experienceYears}+ Years Craft Mastery</span>
                    </div>
                    <span className="artisan-works-count">{artisan.productCount} Creations</span>
                  </div>
                </div>

                <div className="artisan-card-footer">
                  <Link to={`/artisans/${artisan._id}`} className="btn btn-secondary btn-block btn-sm">
                    View Studio & Works
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Become an Artisan CTA Banner */}
      <section className="artisan-join-banner">
        <div className="container">
          <div className="join-banner-box">
            <div className="join-banner-text">
              <span className="join-eyebrow">Artisan Empowerment Program</span>
              <h2 className="join-title">Are you a traditional Indian artisan?</h2>
              <p className="join-desc">
                Showcase your handmade crafts directly to heritage admirers across India. Receive genuine custom commissions with zero commission fees.
              </p>
            </div>
            <div className="join-banner-action">
              <Link to="/register?role=artisan" className="btn btn-gold btn-lg">
                <Store size={20} /> Register Your Workshop
              </Link>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .artisan-spotlight-section {
          padding: var(--space-12) 0;
          background-color: var(--color-bg-main);
        }
        .artisans-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-6);
        }
        @media (min-width: 768px) {
          .artisans-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
        .artisan-card {
          background-color: #FFFFFF;
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
        }
        .artisan-card-header {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          padding: var(--space-5);
          border-bottom: 1px solid var(--color-border-subtle);
        }
        .artisan-avatar-img {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid var(--color-gold);
        }
        .artisan-display-name {
          font-family: var(--font-heading);
          font-size: 1.15rem;
          color: var(--color-text-main);
          line-height: 1.2;
        }
        .artisan-real-name {
          font-size: 0.8rem;
          color: var(--color-text-muted);
        }
        .artisan-location-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 0.72rem;
          color: var(--color-primary);
          margin-top: 2px;
        }
        .artisan-card-body {
          padding: var(--space-5);
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .artisan-short-bio {
          font-size: 0.85rem;
          color: var(--color-text-secondary);
          line-height: 1.5;
          margin-bottom: var(--space-4);
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .artisan-craft-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-bottom: var(--space-4);
        }
        .craft-tag-pill {
          background-color: var(--color-bg-secondary);
          color: var(--color-text-main);
          font-size: 0.7rem;
          font-weight: 600;
          padding: 3px 8px;
          border-radius: var(--radius-sm);
        }
        .artisan-stats-line {
          margin-top: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.75rem;
          color: var(--color-text-muted);
          padding-top: var(--space-2);
          border-top: 1px solid var(--color-border-subtle);
        }
        .artisan-exp {
          display: flex;
          align-items: center;
          gap: 4px;
          color: var(--color-text-main);
          font-weight: 500;
        }
        .artisan-card-footer {
          padding: 0 var(--space-5) var(--space-5);
        }
        .artisan-join-banner {
          padding: var(--space-10) 0;
          background: linear-gradient(135deg, var(--color-primary-dark) 0%, var(--color-primary) 100%);
        }
        .join-banner-box {
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
          align-items: flex-start;
          color: #FFFFFF;
        }
        @media (min-width: 768px) {
          .join-banner-box {
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
          }
        }
        .join-eyebrow {
          font-size: 0.75rem;
          text-transform: uppercase;
          color: var(--color-gold-light);
          font-weight: 700;
          letter-spacing: 0.08em;
          display: block;
          margin-bottom: 4px;
        }
        .join-title {
          font-family: var(--font-heading);
          color: #FFFFFF;
          font-size: clamp(1.6rem, 2vw + 1rem, 2.5rem);
          margin-bottom: var(--space-2);
        }
        .join-desc {
          font-size: 0.95rem;
          color: #F8EFEA;
          max-width: 600px;
          line-height: 1.5;
        }
      `}</style>
    </div>
  );
};

export default Home;
