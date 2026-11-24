import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Heart, Sparkles, MapPin, Mail, Phone } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="shilpsetu-footer">
      <div className="container footer-content">
        {/* Brand & Mission Column */}
        <div className="footer-col footer-brand-col">
          <div className="footer-logo-wrap">
            <img src="/logo.svg" alt="ShilpSetu Logo" className="footer-logo-img" />
            <span className="footer-brand-name">ShilpSetu</span>
          </div>
          <p className="footer-tagline">
            "Connecting Hands of Tradition to Hearts of the World."
          </p>
          <p className="footer-mission-text">
            A dedicated digital platform empowering India’s traditional master artisans through direct enquiry-based cultural commerce, preserving heritage craft genealogies.
          </p>
          <div className="artisan-badge-pill">
            <Sparkles size={16} color="var(--color-gold)" />
            <span>100% Verified Indian Artisans</span>
          </div>
        </div>

        {/* Heritage Craft Categories */}
        <div className="footer-col">
          <h4 className="footer-heading">Craft Categories</h4>
          <ul className="footer-links">
            <li><Link to="/explore?category=Blue Pottery">Jaipur Blue Pottery</Link></li>
            <li><Link to="/explore?category=Madhubani Painting">Mithila Madhubani Art</Link></li>
            <li><Link to="/explore?category=Handwoven Textiles">Banarasi Handloom Silks</Link></li>
            <li><Link to="/explore?category=Wooden Handicrafts">Saharanpur Wood Carvings</Link></li>
            <li><Link to="/explore?category=Brass Art">Bastar Dhokra Brass</Link></li>
            <li><Link to="/explore?category=Terracotta Pottery">Traditional Terracotta</Link></li>
            <li><Link to="/explore?category=Handmade Jewellery">Tribal Silver Filigree</Link></li>
          </ul>
        </div>

        {/* Quick Links & Community */}
        <div className="footer-col">
          <h4 className="footer-heading">Platform</h4>
          <ul className="footer-links">
            <li><Link to="/explore">Explore Catalogue</Link></li>
            <li><Link to="/artisans">Meet the Artisans</Link></li>
            <li><Link to="/custom-order">Request Custom Order</Link></li>
            <li><Link to="/register?role=artisan">Become a Verified Artisan</Link></li>
            <li><Link to="/about">Our Philosophy & Story</Link></li>
            <li><Link to="/contact">Help & Artisan Support</Link></li>
          </ul>
        </div>

        {/* Academic Project Accreditation & Contact */}
        <div className="footer-col footer-academic-col">
          <h4 className="footer-heading">Academic Accreditation</h4>
          <div className="academic-card">
            <p className="academic-title">B.Tech Final Year Capstone Project</p>
            <p className="academic-dept">Computer Science & Engineering (CSE)</p>
            <p className="academic-college">Truba Institute of Engineering and Information Technology, Bhopal</p>
            <p className="academic-univ">Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV)</p>
            <p className="academic-session">Academic Session: 2026–27</p>
          </div>

          <div className="footer-contact-items">
            <div className="contact-item">
              <Mail size={14} />
              <span>contact@shilpsetu.in</span>
            </div>
            <div className="contact-item">
              <MapPin size={14} />
              <span>Bhopal, Madhya Pradesh, India</span>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom-bar">
        <div className="container footer-bottom-inner">
          <p className="copyright-text">
            © {new Date().getFullYear()} ShilpSetu Platform. Developed for B.Tech Major Project (Truba / RGPV).
          </p>
          <div className="footer-legal-links">
            <Link to="/about">Privacy Policy</Link>
            <span>•</span>
            <Link to="/about">Terms & Conditions</Link>
            <span>•</span>
            <span className="made-with-love">
              Made with <Heart size={12} color="#D9381E" style={{ display: 'inline', margin: '0 2px' }} /> for Indian Heritage
            </span>
          </div>
        </div>
      </div>

      <style>{`
        .shilpsetu-footer {
          background-color: #201712;
          color: #E6DCD1;
          padding-top: var(--space-12);
          border-top: 3px solid var(--color-primary);
        }
        .footer-content {
          display: grid;
          grid-template-columns: repeat(1, 1fr);
          gap: var(--space-8);
          padding-bottom: var(--space-10);
        }
        @media (min-width: 640px) {
          .footer-content {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (min-width: 1024px) {
          .footer-content {
            grid-template-columns: 1.5fr 1fr 1fr 1.3fr;
          }
        }
        .footer-logo-wrap {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: var(--space-3);
        }
        .footer-logo-img {
          width: 36px;
          height: 36px;
        }
        .footer-brand-name {
          font-family: var(--font-heading);
          font-size: 1.75rem;
          color: #FFFFFF;
          font-weight: 700;
        }
        .footer-tagline {
          font-family: var(--font-heading);
          font-style: italic;
          color: var(--color-gold-light);
          font-size: 1.05rem;
          margin-bottom: var(--space-3);
        }
        .footer-mission-text {
          font-size: 0.85rem;
          line-height: 1.6;
          color: #B5A89E;
          margin-bottom: var(--space-4);
        }
        .artisan-badge-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(196, 151, 70, 0.15);
          border: 1px solid rgba(196, 151, 70, 0.3);
          color: var(--color-gold-light);
          padding: 6px 12px;
          border-radius: var(--radius-full);
          font-size: 0.8rem;
          font-weight: 600;
        }
        .footer-heading {
          font-family: var(--font-heading);
          color: #FFFFFF;
          font-size: 1.25rem;
          margin-bottom: var(--space-4);
          letter-spacing: 0.02em;
        }
        .footer-links {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .footer-links a {
          color: #B5A89E;
          font-size: 0.85rem;
          transition: color var(--transition-fast), transform var(--transition-fast);
          display: inline-block;
        }
        .footer-links a:hover {
          color: var(--color-gold-light);
          transform: translateX(3px);
        }
        .academic-card {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
          padding: 12px 14px;
          margin-bottom: var(--space-4);
          font-size: 0.8rem;
          line-height: 1.45;
        }
        .academic-title {
          font-weight: 700;
          color: var(--color-gold-light);
          margin-bottom: 2px;
        }
        .academic-dept {
          color: #E6DCD1;
        }
        .academic-college {
          color: #B5A89E;
          font-size: 0.75rem;
        }
        .academic-univ {
          color: #B5A89E;
          font-size: 0.75rem;
        }
        .academic-session {
          color: var(--color-gold);
          font-size: 0.75rem;
          font-weight: 600;
          margin-top: 4px;
        }
        .footer-contact-items {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .contact-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.8rem;
          color: #B5A89E;
        }
        .footer-bottom-bar {
          background-color: #17100B;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          padding: var(--space-4) 0;
        }
        .footer-bottom-inner {
          display: flex;
          flex-direction: column;
          gap: 8px;
          align-items: center;
          justify-content: space-between;
          font-size: 0.75rem;
          color: #8C7F75;
        }
        @media (min-width: 768px) {
          .footer-bottom-inner {
            flex-direction: row;
          }
        }
        .footer-legal-links {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .footer-legal-links a {
          color: #8C7F75;
        }
        .footer-legal-links a:hover {
          color: #E6DCD1;
        }
        .made-with-love {
          color: #B5A89E;
        }
      `}</style>
    </footer>
  );
};

export default Footer;
