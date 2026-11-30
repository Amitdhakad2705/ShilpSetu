import React, { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { INITIAL_ARTISANS, INITIAL_CATEGORIES } from '../data/mockData';
import { Sparkles, Send, CheckCircle2, Calendar, Phone, ArrowLeft } from 'lucide-react';

const CATEGORY_NAMES_MAP = {
  'Pottery & Ceramics': 'मिट्टी के बर्तन',
  'Textiles & Weaving': 'वस्त्र व हथकरघा',
  'Woodwork': 'काष्ठ शिल्प',
  'Metal Crafts': 'धातु शिल्प',
  'Paintings & Art': 'चित्रकला व कला',
  'Jewelry': 'पारंपरिक आभूषण',
  'Stone Craft': 'प्रस्तर शिल्प',
  'Leather': 'चर्म शिल्प',
  'Home Decor': 'गृह सज्जा',
  'All Crafts': 'सभी शिल्प'
};

const CustomOrder = () => {
  const [searchParams] = useSearchParams();
  const preselectedArtisanId = searchParams.get('artisan') || '';
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { success, error, info } = useToast();
  const { language, t } = useLanguage();
  const isHindi = language === 'hi';

  const [selectedArtisanId, setSelectedArtisanId] = useState(preselectedArtisanId);
  const [selectedCategory, setSelectedCategory] = useState('Blue Pottery');
  const [dimensions, setDimensions] = useState('');
  const [preferredColors, setPreferredColors] = useState('');
  const [deadlineDate, setDeadlineDate] = useState('');
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');
  const [contactPref, setContactPref] = useState('whatsapp');
  const [phone, setPhone] = useState(user?.phone || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      info('Please log in or create an account to submit a custom order.');
      navigate('/login?redirect=/custom-order');
      return;
    }

    if (!message.trim()) {
      error('Please write a brief description of what you wish to create.');
      return;
    }

    setIsSubmitting(true);
    try {
      const artisanTarget = selectedArtisanId || INITIAL_ARTISANS[0]._id;

      const payload = {
        artisanId: artisanTarget,
        type: 'custom_order',
        message: message.trim(),
        budget: budget ? Number(budget) : undefined,
        contactPreference: contactPref,
        customerPhone: phone.trim(),
        customRequirements: {
          category: selectedCategory,
          dimensions: dimensions.trim(),
          preferredColors: preferredColors.trim(),
          deadlineDate: deadlineDate || null,
        },
      };

      const res = await api.post('/enquiries', payload);
      if (res && res.success) {
        setIsSubmitted(true);
        success('Custom order request submitted successfully!');
      } else {
        throw new Error(res?.message || 'Failed to submit order');
      }
    } catch {
      // Offline fallback: save locally
      const existing = JSON.parse(localStorage.getItem('shilpsetu_demo_enquiries') || '[]');
      existing.unshift({
        _id: 'custom_enq_' + Date.now(),
        type: 'custom_order',
        category: selectedCategory,
        message,
        budget,
        status: 'new',
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('shilpsetu_demo_enquiries', JSON.stringify(existing));
      setIsSubmitted(true);
      success('Custom order submitted! The artisan will review your custom craft request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="container" style={{ padding: '80px 0', maxWidth: '600px', textAlign: 'center' }}>
        <div className="card" style={{ padding: '40px', background: 'var(--color-bg-card)' }}>
          <CheckCircle2 size={56} color="var(--color-green)" style={{ margin: '0 auto 16px' }} />
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', marginBottom: '8px' }}>
            {isHindi ? 'कस्टम ऑर्डर अनुरोध प्राप्त हुआ!' : 'Commission Request Received!'}
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '24px', lineHeight: 1.6 }}>
            {isHindi
              ? 'धन्यवाद! आपकी आवश्यकताएं सीधे मुख्य शिल्पकार को भेज दी गई हैं। आप अपने ग्राहक डैशबोर्ड में प्रगति और चैट अपडेट देख सकते हैं।'
              : 'Thank you! Your custom order specifications have been forwarded directly to the master craftsman. You can monitor progress and chat updates in your customer dashboard.'}
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link to="/customer/enquiries" className="btn btn-primary">
              {isHindi ? 'मेरी पूछताछ देखें' : 'View My Enquiries'}
            </Link>
            <Link to="/explore" className="btn btn-secondary">
              {isHindi ? 'ब्राउज़िंग जारी रखें' : 'Continue Browsing'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="custom-order-page">
      <div className="custom-header-strip">
        <div className="container">
          <div className="custom-badge-pill">
            <Sparkles size={14} /> {isHindi ? 'अनुकूलित शिल्प निर्माण' : 'Bespoke Commissioning'}
          </div>
          <h1 className="custom-title">
            {isHindi ? 'कस्टम पारंपरिक शिल्प का ऑर्डर दें' : 'Commission a Custom Heritage Masterpiece'}
          </h1>
          <p className="custom-subtitle">
            {isHindi
              ? 'विवाह उपहार, मंदिर सज्जा, पैतृक पेंटिंग्स या काष्ठ नक्काशी के लिए भारतीय पारंपरिक शिल्पकारों से सीधे संपर्क करें।'
              : 'Collaborate directly with traditional Indian artisans for customized bridal sets, bespoke temple decor, ancestral portrait paintings, or architectural wood carvings.'}
          </p>
        </div>
      </div>

      <div className="container form-body-container">
        <form onSubmit={handleSubmit} className="custom-order-form card">
          <h2 className="form-legend-title">{isHindi ? 'शिल्प विनिर्देश व आवश्यकताएं' : 'Craft Specifications'}</h2>

          <div className="form-grid-2col">
            {/* Craft Category */}
            <div className="form-group">
              <label className="form-label">{isHindi ? 'शिल्प श्रेणी' : 'Craft Category'}</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="form-select"
                required
              >
                {INITIAL_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.name}>
                    {isHindi ? (CATEGORY_NAMES_MAP[c.name] || c.name) : c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Artisan Choice */}
            <div className="form-group">
              <label className="form-label">{isHindi ? 'पसंदीदा शिल्पकार कार्यशाला' : 'Preferred Artisan Workshop'}</label>
              <select
                value={selectedArtisanId}
                onChange={(e) => setSelectedArtisanId(e.target.value)}
                className="form-select"
              >
                <option value="">{isHindi ? 'कोई भी प्रमाणित मुख्य शिल्पकार' : 'Any Verified Master Artisan'}</option>
                {INITIAL_ARTISANS.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.displayName} ({a.location.city})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description of Requirements */}
          <div className="form-group">
            <label className="form-label">
              {isHindi ? 'विस्तृत शिल्प विवरण व विचार' : 'Detailed Craft Description & Concept'}
              <span className="form-help">
                {isHindi ? ' (डिज़ाइन, आकार, उद्देश्य व विशेष सांस्कृतिक आवश्यकताएं बताएं)' : ' (Explain motifs, purpose, and special cultural requirements)'}
              </span>
            </label>
            <textarea
              rows="5"
              placeholder={
                isHindi
                  ? 'उदा. हमें अपने मुख्य द्वार के लिए मोर व कमल रूपांकनों और पीतल के तार की जड़ाई वाले 12 शीशम की लकड़ी के नक्काशीदार पैनल चाहिए...'
                  : 'e.g. We require a set of 12 hand-carved Sheesham wood panels featuring peacock and lotus motifs with brass wire inlay for our living room entrance...'
              }
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="form-textarea"
              required
            />
          </div>

          <div className="form-grid-2col">
            {/* Dimensions */}
            <div className="form-group">
              <label className="form-label">{isHindi ? 'आयाम / आकार (वैकल्पिक)' : 'Dimensions / Sizing (Optional)'}</label>
              <input
                type="text"
                placeholder={isHindi ? 'उदा. 24 x 18 इंच / ऊंचाई 15 सेमी' : 'e.g. 24 x 18 inches / Height 15 cm'}
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                className="form-input"
              />
            </div>

            {/* Colors */}
            <div className="form-group">
              <label className="form-label">{isHindi ? 'पसंदीदा प्राकृतिक रंग (वैकल्पिक)' : 'Preferred Natural Colors (Optional)'}</label>
              <input
                type="text"
                placeholder={isHindi ? 'उदा. फ़िरोज़ा नीला, गेरू पीला, प्राचीन स्वर्ण' : 'e.g. Turquoise blue, ochre yellow, antique gold'}
                value={preferredColors}
                onChange={(e) => setPreferredColors(e.target.value)}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-grid-2col">
            {/* Target Budget */}
            <div className="form-group">
              <label className="form-label">{isHindi ? 'अनुमानित बजट INR (₹) में' : 'Estimated Budget in INR (₹)'}</label>
              <input
                type="number"
                placeholder={isHindi ? '₹ उदा. 5000' : '₹ e.g. 5000'}
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="form-input"
              />
            </div>

            {/* Deadline */}
            <div className="form-group">
              <label className="form-label">{isHindi ? 'अपेक्षित पूर्णता तिथि (वैकल्पिक)' : 'Target Completion Date (Optional)'}</label>
              <input
                type="date"
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
                className="form-input"
              />
            </div>
          </div>

          {/* Contact Details */}
          <div className="form-grid-2col">
            <div className="form-group">
              <label className="form-label">{isHindi ? 'व्हाट्सएप संपर्क नंबर' : 'WhatsApp Contact Number'}</label>
              <input
                type="tel"
                placeholder="+91 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">{isHindi ? 'पसंदीदा संपर्क माध्यम' : 'Preferred Communication Mode'}</label>
              <select
                value={contactPref}
                onChange={(e) => setContactPref(e.target.value)}
                className="form-select"
              >
                <option value="whatsapp">{isHindi ? 'व्हाट्सएप सीधा संदेश' : 'WhatsApp Direct Message'}</option>
                <option value="phone">{isHindi ? 'सीधा फोन कॉल' : 'Direct Phone Call'}</option>
                <option value="email">{isHindi ? 'ईमेल' : 'Email'}</option>
              </select>
            </div>
          </div>

          <div className="form-actions-bar">
            <Link to="/explore" className="btn btn-secondary">
              <ArrowLeft size={16} /> {isHindi ? 'कैटलॉग पर वापस' : 'Back to Catalogue'}
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary btn-lg"
              style={{ flex: 1 }}
            >
              <Send size={18} /> {isSubmitting ? (isHindi ? 'अनुरोध भेजा जा रहा है...' : 'Submitting Request...') : (isHindi ? 'कस्टम ऑर्डर अनुरोध भेजें' : 'Submit Custom Order Request')}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .custom-order-page {
          background-color: var(--color-bg-main);
          min-height: 80vh;
          padding-bottom: var(--space-16);
        }
        .custom-header-strip {
          background-color: var(--color-bg-secondary);
          padding: var(--space-8) 0 var(--space-6);
          border-bottom: 1px solid var(--color-border);
          text-align: center;
          transition: background-color var(--transition-normal);
        }
        .custom-badge-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--color-gold-dark);
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-gold-border);
          padding: 4px 12px;
          border-radius: var(--radius-full);
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: var(--space-3);
        }
        .custom-title {
          font-family: var(--font-heading);
          font-size: clamp(1.8rem, 3vw + 0.5rem, 2.75rem);
          color: var(--color-text-main);
          margin-bottom: var(--space-2);
        }
        .custom-subtitle {
          font-size: var(--text-sm);
          color: var(--color-text-muted);
          max-width: 650px;
          margin: 0 auto;
          line-height: 1.6;
        }
        .form-body-container {
          max-width: 760px;
          margin-top: var(--space-8);
        }
        .custom-order-form {
          background-color: var(--color-bg-card);
          padding: var(--space-8);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          transition: background-color var(--transition-normal);
        }
        .form-legend-title {
          font-family: var(--font-heading);
          font-size: 1.5rem;
          color: var(--color-text-main);
          margin-bottom: var(--space-6);
          padding-bottom: var(--space-2);
          border-bottom: 1px solid var(--color-border);
        }
        .form-grid-2col {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-4);
        }
        @media (min-width: 640px) {
          .form-grid-2col {
            grid-template-columns: 1fr 1fr;
          }
        }
        .form-actions-bar {
          display: flex;
          gap: var(--space-4);
          margin-top: var(--space-6);
          align-items: center;
        }
      `}</style>
    </div>
  );
};

export default CustomOrder;
