import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageCircle, Sparkles } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const Contact = () => {
  const { success } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [msg, setMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    success('Message sent! ShilpSetu team will respond within 24 hours.');
    setSubmitted(true);
  };

  return (
    <div className="contact-page-view">
      <div className="contact-hero-strip">
        <div className="container">
          <span className="contact-eyebrow">Artisan & Customer Support</span>
          <h1 className="contact-title">Get in Touch with ShilpSetu</h1>
          <p className="contact-sub">
            Have questions regarding craft authenticity, artisan onboarding, or custom orders? We are here to help.
          </p>
        </div>
      </div>

      <div className="container contact-body-container">
        <div className="contact-layout-grid">
          {/* Contact Details Card */}
          <div className="contact-info-card card">
            <h2 className="info-card-title">Direct Inquiries</h2>
            <p className="info-card-text">
              ShilpSetu is dedicated to traditional Indian craft preservation and direct artisan inclusion.
            </p>

            <div className="contact-details-list">
              <div className="detail-item">
                <div className="detail-icon"><Mail size={18} /></div>
                <div>
                  <span className="detail-label">Email Support</span>
                  <span className="detail-val">support@shilpsetu.in</span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon"><Phone size={18} /></div>
                <div>
                  <span className="detail-label">Artisan Helpline</span>
                  <span className="detail-val">+91 9876543210</span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon"><MapPin size={18} /></div>
                <div>
                  <span className="detail-label">Project Origin</span>
                  <span className="detail-val">Truba Institute of Engineering & IT, Bhopal (MP)</span>
                </div>
              </div>
            </div>

            <div className="academic-note-box">
              <Sparkles size={16} color="var(--color-gold-dark)" />
              <p>Academic Capstone Project (B.Tech CSE 2026–27, RGPV)</p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="contact-form-card card">
            {submitted ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', marginBottom: '8px' }}>
                  Message Received!
                </h3>
                <p style={{ color: 'var(--color-text-muted)' }}>
                  Thank you for reaching out. A coordinator will connect with you shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <h2 className="form-box-title">Send Us a Message</h2>

                <div className="form-group">
                  <label className="form-label">Your Name</label>
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <input
                    type="text"
                    placeholder="e.g. Inquiring about Artisan Onboarding"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Message</label>
                  <textarea
                    rows="4"
                    placeholder="How can we assist you?"
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    className="form-textarea"
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-block btn-lg">
                  <Send size={18} /> Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .contact-page-view {
          background-color: var(--color-bg-main);
          min-height: 80vh;
          padding-bottom: var(--space-16);
        }
        .contact-hero-strip {
          background: linear-gradient(180deg, #F9F5EE 0%, #F5ECE0 100%);
          padding: var(--space-8) 0 var(--space-6);
          border-bottom: 1px solid var(--color-border);
          text-align: center;
        }
        .contact-eyebrow {
          font-size: 0.72rem;
          text-transform: uppercase;
          color: var(--color-primary);
          font-weight: 700;
          letter-spacing: 0.08em;
          display: block;
          margin-bottom: 4px;
        }
        .contact-title {
          font-family: var(--font-heading);
          font-size: clamp(1.8rem, 3vw + 0.5rem, 2.75rem);
          color: var(--color-text-main);
          margin-bottom: 4px;
        }
        .contact-sub {
          font-size: var(--text-sm);
          color: var(--color-text-muted);
          max-width: 580px;
          margin: 0 auto;
        }
        .contact-body-container {
          margin-top: var(--space-8);
          max-width: 960px;
        }
        .contact-layout-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-6);
        }
        @media (min-width: 768px) {
          .contact-layout-grid {
            grid-template-columns: 1fr 1.3fr;
          }
        }
        .contact-info-card {
          background: #FFFFFF;
          padding: var(--space-6);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
        }
        .info-card-title {
          font-family: var(--font-heading);
          font-size: 1.4rem;
          margin-bottom: 8px;
        }
        .info-card-text {
          font-size: 0.85rem;
          color: var(--color-text-secondary);
          margin-bottom: var(--space-6);
          line-height: 1.6;
        }
        .contact-details-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
          margin-bottom: var(--space-6);
        }
        .detail-item {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .detail-icon {
          width: 38px;
          height: 38px;
          background: var(--color-primary-50);
          color: var(--color-primary);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .detail-label {
          font-size: 0.72rem;
          text-transform: uppercase;
          color: var(--color-text-muted);
          display: block;
        }
        .detail-val {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--color-text-main);
        }
        .academic-note-box {
          background: var(--color-gold-light);
          border: 1px solid var(--color-gold-border);
          border-radius: var(--radius-md);
          padding: 10px 14px;
          font-size: 0.75rem;
          color: var(--color-gold-dark);
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .contact-form-card {
          background: #FFFFFF;
          padding: var(--space-6);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
        }
        .form-box-title {
          font-family: var(--font-heading);
          font-size: 1.4rem;
          margin-bottom: var(--space-4);
        }
      `}</style>
    </div>
  );
};

export default Contact;
