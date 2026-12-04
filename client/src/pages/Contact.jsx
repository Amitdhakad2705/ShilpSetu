import React, { useState } from 'react';
import { Mail, Phone, Send } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';

const Contact = () => {
  const { success, error } = useToast();
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/contact', {
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: msg.trim(),
      });
      if (!res?.success) {
        throw new Error(res?.message || 'Could not send message.');
      }
      success(isHindi ? 'संदेश भेजा गया! शिल्पसेतु टीम शीघ्र संपर्क करेगी।' : 'Message sent! ShilpSetu team will respond shortly.');
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMsg('');
    } catch (err) {
      error(err.message || (isHindi ? 'संदेश भेजने में त्रुटि हुई।' : 'Could not send message. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="contact-page-view">
      <div className="contact-hero-strip">
        <div className="container">
          <span className="contact-eyebrow">{isHindi ? 'कारीगर व ग्राहक सहायता' : 'Artisan & Customer Support'}</span>
          <h1 className="contact-title">{isHindi ? 'शिल्पसेतु से संपर्क करें' : 'Get in Touch with ShilpSetu'}</h1>
          <p className="contact-sub">
            {isHindi
              ? 'शिल्प प्रामाणिकता, कारीगर पंजीकरण या कस्टम ऑर्डर के बारे में प्रश्न? हम आपकी सहायता के लिए उपस्थित हैं।'
              : 'Have questions regarding craft authenticity, artisan onboarding, or custom orders? We are here to help.'}
          </p>
        </div>
      </div>

      <div className="container contact-body-container">
        <div className="contact-layout-grid">
          {/* Contact Details Card */}
          <div className="contact-info-card card">
            <h2 className="info-card-title">{isHindi ? 'सीधी पूछताछ व विवरण' : 'Direct Inquiries'}</h2>
            <p className="info-card-text">
              {isHindi
                ? 'शिल्पसेतु पारंपरिक भारतीय शिल्प संरक्षण और प्रत्यक्ष कारीगर समावेशन के लिए समर्पित है।'
                : 'ShilpSetu is dedicated to traditional Indian craft preservation and direct artisan inclusion.'}
            </p>

            <div className="contact-details-list">
              <div className="detail-item">
                <div className="detail-icon"><Mail size={18} /></div>
                <div>
                  <span className="detail-label">{isHindi ? 'ईमेल सहायता' : 'Email Support'}</span>
                  <span className="detail-val">support@shilpsetu.in</span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon"><Phone size={18} /></div>
                <div>
                  <span className="detail-label">{isHindi ? 'कारीगर हेल्पलाइन' : 'Artisan Helpline'}</span>
                  <span className="detail-val">+91 9876543210</span>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="contact-form-card card">
            {submitted ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', marginBottom: '8px' }}>
                  {isHindi ? 'संदेश प्राप्त हुआ!' : 'Message Received!'}
                </h3>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: '20px' }}>
                  {isHindi ? 'संपर्क करने के लिए धन्यवाद। समन्वयक शीघ्र ही आपसे संपर्क करेंगे।' : 'Thank you for reaching out. Our team has logged your request and will connect shortly.'}
                </p>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSubmitted(false)}
                >
                  {isHindi ? 'एक और संदेश भेजें' : 'Send Another Message'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <h2 className="form-box-title">{isHindi ? 'हमें संदेश भेजें' : 'Send Us a Message'}</h2>

                <div className="form-group">
                  <label className="form-label">{isHindi ? 'आपका नाम' : 'Your Name'}</label>
                  <input
                    type="text"
                    placeholder={isHindi ? 'अपना नाम दर्ज करें' : 'Enter your name'}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{isHindi ? 'ईमेल पता' : 'Email Address'}</label>
                  <input
                    type="email"
                    placeholder={isHindi ? 'अपना ईमेल दर्ज करें' : 'Enter your email'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{isHindi ? 'विषय' : 'Subject'}</label>
                  <input
                    type="text"
                    placeholder={isHindi ? 'उदा. कारीगर पंजीकरण के संबंध में' : 'e.g. Inquiring about Artisan Onboarding'}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{isHindi ? 'संदेश' : 'Message'}</label>
                  <textarea
                    rows="4"
                    placeholder={isHindi ? 'हम आपकी किस प्रकार सहायता कर सकते हैं?' : 'How can we assist you?'}
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    className="form-textarea"
                    required
                  />
                </div>

                <button type="submit" disabled={submitting} className="btn btn-primary btn-block btn-lg">
                  <Send size={18} /> {submitting ? (isHindi ? 'भेजा जा रहा है...' : 'Sending...') : (isHindi ? 'संदेश भेजें' : 'Send Message')}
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
          background-color: var(--color-bg-secondary);
          padding: var(--space-8) 0 var(--space-6);
          border-bottom: 1px solid var(--color-border);
          text-align: center;
          transition: background-color var(--transition-normal);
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
          background-color: var(--color-bg-card);
          padding: var(--space-6);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          transition: background-color var(--transition-normal);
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
          background-color: var(--color-bg-card);
          padding: var(--space-6);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          transition: background-color var(--transition-normal);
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
