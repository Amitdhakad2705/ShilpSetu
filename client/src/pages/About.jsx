import React from 'react';
import { ShieldCheck, Heart, Sparkles, BookOpen, Award, Users, CheckCircle2 } from 'lucide-react';

const About = () => {
  return (
    <div className="about-page-view">
      <div className="about-hero-strip">
        <div className="container">
          <span className="about-eyebrow">The Story of ShilpSetu</span>
          <h1 className="about-title">Connecting Hands of Tradition to Hearts of the World</h1>
          <p className="about-tagline-sub">
            Empowering Indian heritage artisans through digital inclusion, enquiry-based ethical commerce, and cultural preservation.
          </p>
        </div>
      </div>

      <div className="container about-body">
        {/* Academic Project Accreditation Card */}
        <div className="academic-highlight-box card">
          <div className="academic-header">
            <BookOpen size={24} color="var(--color-primary)" />
            <h2 className="academic-box-title">Academic Project Credentials</h2>
          </div>
          <div className="academic-meta-grid">
            <div className="meta-block">
              <span className="meta-label">Degree Program</span>
              <span className="meta-val">Bachelor of Technology (B.Tech)</span>
            </div>
            <div className="meta-block">
              <span className="meta-label">Specialization</span>
              <span className="meta-val">Computer Science & Engineering (CSE)</span>
            </div>
            <div className="meta-block">
              <span className="meta-label">Institution</span>
              <span className="meta-val">Truba Institute of Engineering and Information Technology, Bhopal</span>
            </div>
            <div className="meta-block">
              <span className="meta-label">Affiliating University</span>
              <span className="meta-val">Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV)</span>
            </div>
            <div className="meta-block">
              <span className="meta-label">Academic Session</span>
              <span className="meta-val">2026–2027</span>
            </div>
            <div className="meta-block">
              <span className="meta-label">Project Type</span>
              <span className="meta-val">Full-Stack MERN Production Web Application</span>
            </div>
          </div>
        </div>

        {/* Mission & Purpose */}
        <section className="about-section">
          <h2 className="about-section-heading">The Problem We Solve</h2>
          <p className="about-text">
            Traditional Indian handicrafts represent an unbroken chain of living heritage spanning thousands of years—from the quartz pastes of Jaipur Blue Pottery to the intricate vegetable-dye brushstrokes of Mithila Madhubani art. However, master craftsmen frequently suffer from severe structural challenges:
          </p>
          <ul className="problem-points-list">
            <li>
              <strong>Multi-tiered Middlemen Exploitation:</strong> Brokers and urban retail boutiques often mark up authentic handicrafts by 400% to 600%, while transferring less than 20% of the sale value to the artisan household.
            </li>
            <li>
              <strong>Lack of Direct Customer Communication:</strong> Mass e-commerce platforms force handmade artifacts into rigid SKU listings, preventing customers from requesting bespoke dimensions, custom wedding nameplates, or specialized natural pigment combinations.
            </li>
            <li>
              <strong>Digital Divide & Onboarding Friction:</strong> Traditional artisans require accessible, touch-friendly interfaces with WhatsApp integration rather than convoluted corporate dashboards.
            </li>
          </ul>
        </section>

        {/* The ShilpSetu Solution */}
        <section className="about-section">
          <h2 className="about-section-heading">The ShilpSetu Solution</h2>
          <p className="about-text">
            <strong>ShilpSetu</strong> bridges this divide as an <em>enquiry-based digital marketplace</em>. Rather than treating heritage crafts as disposable retail items with automated cart checkouts, ShilpSetu facilitates meaningful cultural dialogue between art connoisseurs and registered craftsmen.
          </p>

          <div className="solution-pillars-grid">
            <div className="sol-pillar-card card">
              <CheckCircle2 size={24} color="var(--color-green)" />
              <h4>Admin Quality Moderation</h4>
              <p>Every craft submission undergoes verification to ensure genuine handmade origin and accurate material disclosures.</p>
            </div>
            <div className="sol-pillar-card card">
              <CheckCircle2 size={24} color="var(--color-primary)" />
              <h4>Direct Dialogue & WhatsApp</h4>
              <p>Customers can submit formal structured enquiries or immediately connect via WhatsApp with master craftsmen.</p>
            </div>
            <div className="sol-pillar-card card">
              <CheckCircle2 size={24} color="var(--color-gold-dark)" />
              <h4>Bespoke Custom Orders</h4>
              <p>Commission unique architectural woodwork, sacred temple brass bells, and personalized handloom sarees with custom requirements.</p>
            </div>
          </div>
        </section>

        {/* Ethical Transparency Statement */}
        <section className="about-section honesty-pledge-section card">
          <div className="pledge-icon-wrap">
            <ShieldCheck size={32} color="var(--color-primary)" />
          </div>
          <div>
            <h3 className="pledge-title">Our Transparency & Academic Integrity Pledge</h3>
            <p className="pledge-text">
              In accordance with academic research and ethical engineering standards, ShilpSetu is deployed as an enquiry-driven platform. We deliberately do not simulate automated payments, third-party logistics courier tracking, or fictitious warehouse fulfillment unless those systems are fully integrated and tested in live environments. Direct artisan empowerment and cultural preservation remain our guiding mandate.
            </p>
          </div>
        </section>
      </div>

      <style>{`
        .about-page-view {
          background-color: var(--color-bg-main);
          min-height: 80vh;
          padding-bottom: var(--space-16);
        }
        .about-hero-strip {
          background: linear-gradient(180deg, #F9F5EE 0%, #F5ECE0 100%);
          padding: var(--space-10) 0 var(--space-8);
          border-bottom: 1px solid var(--color-border);
          text-align: center;
        }
        .about-eyebrow {
          font-size: 0.75rem;
          text-transform: uppercase;
          color: var(--color-primary);
          font-weight: 700;
          letter-spacing: 0.1em;
          display: block;
          margin-bottom: 6px;
        }
        .about-title {
          font-family: var(--font-heading);
          font-size: clamp(2rem, 3.5vw + 1rem, 3.25rem);
          color: var(--color-text-main);
          max-width: 800px;
          margin: 0 auto var(--space-2);
          line-height: 1.15;
        }
        .about-tagline-sub {
          font-size: clamp(0.95rem, 1vw + 0.5rem, 1.15rem);
          color: var(--color-text-muted);
          max-width: 650px;
          margin: 0 auto;
          line-height: 1.6;
        }
        .about-body {
          max-width: 900px;
          margin-top: var(--space-8);
          display: flex;
          flex-direction: column;
          gap: var(--space-8);
        }
        .academic-highlight-box {
          background: #FFFFFF;
          border: 1px solid var(--color-gold-border);
          border-left: 5px solid var(--color-primary);
          padding: var(--space-6);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-sm);
        }
        .academic-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: var(--space-4);
          padding-bottom: var(--space-2);
          border-bottom: 1px solid var(--color-border);
        }
        .academic-box-title {
          font-family: var(--font-heading);
          font-size: 1.4rem;
          color: var(--color-text-main);
        }
        .academic-meta-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-3);
        }
        @media (min-width: 640px) {
          .academic-meta-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        .meta-block {
          display: flex;
          flex-direction: column;
        }
        .meta-label {
          font-size: 0.72rem;
          text-transform: uppercase;
          color: var(--color-text-muted);
          font-weight: 700;
        }
        .meta-val {
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--color-text-main);
        }
        .about-section {
          background: #FFFFFF;
          padding: var(--space-8);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
        }
        .about-section-heading {
          font-family: var(--font-heading);
          font-size: 1.75rem;
          color: var(--color-text-main);
          margin-bottom: var(--space-4);
        }
        .about-text {
          font-size: 0.95rem;
          line-height: 1.7;
          color: var(--color-text-secondary);
          margin-bottom: var(--space-4);
        }
        .problem-points-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .problem-points-list li {
          font-size: 0.9rem;
          line-height: 1.6;
          color: var(--color-text-secondary);
          padding-left: 20px;
          position: relative;
        }
        .problem-points-list li::before {
          content: '•';
          position: absolute;
          left: 0;
          color: var(--color-primary);
          font-size: 1.4rem;
          line-height: 1;
        }
        .solution-pillars-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-4);
          margin-top: var(--space-6);
        }
        @media (min-width: 640px) {
          .solution-pillars-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
        .sol-pillar-card {
          padding: var(--space-5);
          background-color: var(--color-bg-main);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .sol-pillar-card h4 {
          font-family: var(--font-heading);
          font-size: 1.15rem;
        }
        .sol-pillar-card p {
          font-size: 0.85rem;
          color: var(--color-text-muted);
          line-height: 1.5;
        }
        .honesty-pledge-section {
          background: #FCF9F5;
          border: 1px solid var(--color-gold-border);
          display: flex;
          align-items: flex-start;
          gap: var(--space-5);
        }
        .pledge-icon-wrap {
          flex-shrink: 0;
          background: var(--color-primary-50);
          padding: 12px;
          border-radius: 50%;
        }
        .pledge-title {
          font-family: var(--font-heading);
          font-size: 1.35rem;
          color: var(--color-text-main);
          margin-bottom: 6px;
        }
        .pledge-text {
          font-size: 0.875rem;
          line-height: 1.65;
          color: var(--color-text-secondary);
        }
      `}</style>
    </div>
  );
};

export default About;
