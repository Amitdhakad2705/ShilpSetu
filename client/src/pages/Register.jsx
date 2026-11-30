import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';
import Login from './Login';
import { INITIAL_CATEGORIES } from '../data/mockData';
import { Store, MapPin, Award, Phone, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';

const Register = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, updateProfile } = useAuth();
  const { success, error } = useToast();
  const { language } = useLanguage();
  const isHindi = language === 'hi';

  const isArtisanRoleRequested = searchParams.get('role') === 'artisan';

  // If user is already an artisan, take them straight to artisan dashboard
  if (isAuthenticated && user?.role === 'artisan') {
    navigate('/artisan/dashboard');
    return null;
  }

  // If user is authenticated as a Customer and wants to become an Artisan:
  // Render the seamless 1-Click Studio Activation Form!
  if (isAuthenticated && user?.role === 'customer') {
    return (
      <ArtisanOnboarding
        user={user}
        updateProfile={updateProfile}
        navigate={navigate}
        success={success}
        error={error}
        isHindi={isHindi}
      />
    );
  }

  // Otherwise (Visitor / Guest), render the unified Split-Screen Auth form with Register tab pre-selected
  return <Login initialTab="register" />;
};

// Component for logged-in Customer upgrading to Artisan
const ArtisanOnboarding = ({ user, updateProfile, navigate, success, error, isHindi }) => {
  const [displayName, setDisplayName] = useState(user.name || '');
  const [craftType, setCraftType] = useState('Blue Pottery');
  const [city, setCity] = useState('Jaipur');
  const [state, setState] = useState('Rajasthan');
  const [experienceYears, setExperienceYears] = useState('5');
  const [phone, setPhone] = useState(user.phone || '');
  const [bio, setBio] = useState(
    isHindi
      ? 'भारतीय विरासत शिल्पों का संरक्षण करने वाले पारंपरिक मुख्य कारीगर।'
      : 'Traditional master craftsman preserving Indian heritage crafts.'
  );
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        displayName: displayName.trim(),
        craftTypes: [craftType],
        city: city.trim(),
        state: state.trim(),
        experienceYears: Number(experienceYears) || 1,
        phone: phone.trim(),
        bio: bio.trim(),
      };

      const res = await api.post('/artisans/onboard', payload);
      if (res && res.success) {
        updateProfile(res.user, res.profile);
        success(isHindi ? 'बधाई हो! आपका कारीगर स्टूडियो अब सक्रिय है।' : 'Congratulations! Your Artisan Studio is now active. Welcome to ShilpSetu!');
        navigate('/artisan/dashboard');
      } else {
        error(res?.message || (isHindi ? 'कारीगर स्टूडियो सक्रिय करने में विफल।' : 'Failed to activate artisan studio.'));
      }
    } catch (err) {
      error(err.message || (isHindi ? 'त्रुटि हुई।' : 'Error onboarding artisan studio.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="artisan-onboard-page">
      <div className="container onboard-container">
        <div className="onboard-card card">
          <div className="onboard-header">
            <div className="onboard-icon-wrap">
              <Store size={36} color="var(--color-primary)" />
            </div>
            <div className="onboard-badge">
              <Sparkles size={14} color="var(--color-gold)" />
              <span>{isHindi ? 'कारीगर सशक्तिकरण कार्यक्रम' : 'Artisan Empowerment Program'}</span>
            </div>
            <h1 className="onboard-title">
              {isHindi ? 'अपना कारीगर स्टूडियो सक्रिय करें' : 'Activate Your Artisan Studio'}
            </h1>
            <p className="onboard-subtitle">
              {isHindi ? 'नमस्ते' : 'Namaste'}, <strong>{user.name}</strong>!{' '}
              {isHindi
                ? `अपने मौजूदा खाते (${user.email}) का उपयोग करके अपनी शिल्प कार्यशाला पंजीकृत करें।`
                : `Register your craft workshop using your existing account (${user.email}).`}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="onboard-form">
            <div className="form-group">
              <label className="form-label">{isHindi ? 'स्टूडियो / मुख्य कारीगर का नाम' : 'Studio / Master Craftsperson Name'}</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Ramprasad Kumawat Pottery Studio"
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">{isHindi ? 'प्राथमिक शिल्प विशेषज्ञता' : 'Primary Craft Specialization'}</label>
              <select
                value={craftType}
                onChange={(e) => setCraftType(e.target.value)}
                className="form-input"
                required
              >
                {INITIAL_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label">{isHindi ? 'शहर / शिल्प केंद्र' : 'City / Craft Hub'}</label>
                <div className="input-with-icon">
                  <MapPin size={18} className="input-icon" />
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Jaipur"
                    className="form-input icon-padded"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">{isHindi ? 'राज्य / क्षेत्र' : 'State / Region'}</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="e.g. Rajasthan"
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label">{isHindi ? 'शिल्प अनुभव (वर्ष)' : 'Years of Craft Mastery'}</label>
                <div className="input-with-icon">
                  <Award size={18} className="input-icon" />
                  <input
                    type="number"
                    min="1"
                    max="65"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="form-input icon-padded"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">{isHindi ? 'व्हाट्सएप / संपर्क नंबर' : 'WhatsApp / Contact Number'}</label>
                <div className="input-with-icon">
                  <Phone size={18} className="input-icon" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 94140 12345"
                    className="form-input icon-padded"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">{isHindi ? 'संक्षिप्त स्टूडियो परिचय व पारिवारिक विरासत' : 'Brief Studio Description & Heritage Background'}</label>
              <textarea
                rows="3"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share about your family tradition, techniques, and authentic handmade crafts..."
                className="form-input"
              />
            </div>

            <div className="onboard-benefits-box">
              <div className="benefit-item">
                <CheckCircle2 size={16} color="var(--color-primary)" />
                <span>{isHindi ? 'शिल्प बिक्री पर शून्य दलाली / 0% कमीशन' : 'Zero brokerage / commission markups on craft sales'}</span>
              </div>
              <div className="benefit-item">
                <CheckCircle2 size={16} color="var(--color-primary)" />
                <span>{isHindi ? 'भारत भर से प्रमाणित कस्टम ऑर्डर प्राप्त करें' : 'Receive verified custom order commissions from across India'}</span>
              </div>
              <div className="benefit-item">
                <CheckCircle2 size={16} color="var(--color-primary)" />
                <span>{isHindi ? 'सच्चे कला प्रेमियों से सीधे व्हाट्सएप व फोन संपर्क' : 'Direct WhatsApp & phone enquiries from genuine patrons'}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-block btn-lg"
              style={{ marginTop: '12px' }}
            >
              {loading ? (isHindi ? 'स्टूडियो सक्रिय हो रहा है...' : 'Activating Studio...') : (isHindi ? 'कारीगर स्टूडियो सक्रिय करें' : 'Activate Artisan Studio (कारीगर स्टूडियो चालू करें)')}{' '}
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="onboard-footer">
            <Link to="/customer/dashboard" className="back-link">
              {isHindi ? '← ग्राहक डैशबोर्ड पर वापस जाएं' : '← Return to Customer Dashboard'}
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        .artisan-onboard-page {
          min-height: calc(100vh - var(--height-header-desktop));
          background-color: var(--color-bg-main);
          padding: 40px 16px 80px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .onboard-container {
          max-width: 680px;
        }
        .onboard-card {
          background-color: var(--color-bg-card);
          padding: 40px 36px;
          border-radius: var(--radius-2xl);
          border: 1px solid var(--color-border);
          box-shadow: 0 12px 36px rgba(0, 0, 0, 0.2);
          transition: background-color var(--transition-normal);
        }
        .onboard-header {
          text-align: center;
          margin-bottom: 28px;
        }
        .onboard-icon-wrap {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background-color: rgba(140, 59, 36, 0.08);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 16px;
        }
        .onboard-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background-color: #FAF5EE;
          border: 1px solid rgba(196, 151, 70, 0.4);
          color: var(--color-gold-dark);
          padding: 4px 12px;
          border-radius: var(--radius-full);
          font-size: 0.75rem;
          font-weight: 600;
          margin-bottom: 12px;
        }
        .onboard-title {
          font-family: var(--font-heading);
          font-size: 1.85rem;
          color: var(--color-text-main);
          margin-bottom: 8px;
        }
        .onboard-subtitle {
          font-size: 0.9rem;
          color: var(--color-text-muted);
          line-height: 1.5;
        }
        .onboard-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .form-row-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        @media (max-width: 600px) {
          .form-row-2 {
            grid-template-columns: 1fr;
          }
        }
        .onboard-benefits-box {
          background-color: #FAF6F0;
          border: 1px solid var(--color-border);
          padding: 16px 18px;
          border-radius: var(--radius-lg);
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-top: 4px;
        }
        .benefit-item {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.85rem;
          color: var(--color-text-main);
        }
        .onboard-footer {
          text-align: center;
          margin-top: 24px;
          padding-top: 18px;
          border-top: 1px solid var(--color-border-subtle);
        }
        .back-link {
          color: var(--color-primary);
          text-decoration: none;
          font-size: 0.88rem;
          font-weight: 600;
        }
        .back-link:hover {
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
};

export default Register;
