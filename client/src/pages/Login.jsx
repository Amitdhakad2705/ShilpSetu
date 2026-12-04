import React, { useState } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Lock,
  Mail,
  User,
  Phone,
  ArrowRight,
  Sparkles,
  Eye,
  EyeOff,
  Store,
  MapPin,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { INITIAL_CATEGORIES } from '../data/mockData';

const Login = ({ initialTab = 'login' }) => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { login, register, loginWithGoogle, confirmPasswordReset } = useAuth();
  const { success, error, info } = useToast();
  const { language, t } = useLanguage();
  const isHindi = language === 'hi';

  const redirectPath = searchParams.get('redirect') || null;
  const urlRole = searchParams.get('role');

  // Active tab: 'login' or 'register'
  const [activeTab, setActiveTab] = useState(
    location.pathname === '/register' || initialTab === 'register' ? 'register' : 'login'
  );

  // Common State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [demoRole, setDemoRole] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showGoogleModal, setShowGoogleModal] = useState(false);

  // Forgot / Reset Password Modal State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState('request'); // 'request' | 'verify'
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [devOtpHint, setDevOtpHint] = useState('');

  // Register State
  const [registerRole, setRegisterRole] = useState(urlRole === 'artisan' ? 'artisan' : 'customer');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [craftType, setCraftType] = useState('Blue Pottery');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Rajasthan');
  const [experienceYears, setExperienceYears] = useState('5');

  // Handle Login Submit
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      error('Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await login(email.trim(), password, demoRole);
      if (res && res.success) {
        success(`Welcome back, ${res.user.name}!`);

        if (redirectPath) {
          navigate(redirectPath);
          return;
        }

        if (res.user.role === 'admin') {
          navigate('/admin/dashboard');
        } else if (res.user.role === 'artisan') {
          navigate('/artisan/dashboard');
        } else {
          navigate('/');
        }
      }
    } catch (err) {
      error(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Register Submit
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password) {
      error('Please fill in all mandatory fields.');
      return;
    }

    if (password.length < 6) {
      error('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
        role: registerRole,
        ...(registerRole === 'artisan' && {
          displayName: name.trim(),
          craftTypes: [craftType],
          city: city.trim() || 'Jaipur',
          state: state.trim() || 'Rajasthan',
          experienceYears: Number(experienceYears) || 1,
          bio: 'Master craftsman preserving Indian traditional craft heritage.',
        }),
      };

      const res = await register(payload);
      if (res && res.success) {
        success('Account created successfully! Welcome to ShilpSetu.');
        if (redirectPath) {
          navigate(redirectPath);
          return;
        }
        if (registerRole === 'artisan') {
          navigate('/artisan/dashboard');
        } else {
          navigate('/');
        }
      }
    } catch (err) {
      error(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // 1-Click Demo Fill for Customer, Artisan, and Admin
  const handleDemoFill = (role) => {
    setDemoRole(role);
    if (role === 'customer') {
      setEmail('ananya.verma@gmail.com');
      setPassword('Artisan@12345');
      info('Customer demo credentials filled.');
    } else if (role === 'artisan') {
      setEmail('ramprasad.artisan@shilpsetu.in');
      setPassword('Artisan@12345');
      info('Artisan demo credentials filled.');
    } else if (role === 'admin') {
      setEmail('admin@shilpsetu.in');
      setPassword('AdminSecure@ShilpSetu2026');
      info('Admin credentials filled.');
    }
  };

  const handleForgotPassword = () => {
    setForgotEmail(email || '');
    setResetOtp('');
    setResetNewPassword('');
    setDevOtpHint('');
    setForgotStep('request');
    setShowForgotModal(true);
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      error('Please enter your registered email address.');
      return;
    }
    setForgotLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email: forgotEmail.trim() });
      if (!res?.success) throw new Error(res?.message || 'Could not generate reset code.');
      if (res.devOtp) {
        setDevOtpHint(res.devOtp);
      }
      success(res.message || 'Verification code sent!');
      setForgotStep('verify');
    } catch (err) {
      error(err.message || 'Could not send reset code.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    if (!resetOtp.trim() || resetNewPassword.length < 6) {
      error('Enter the 6-digit OTP and a password of at least 6 characters.');
      return;
    }
    setForgotLoading(true);
    try {
      const res = await confirmPasswordReset({
        email: forgotEmail.trim(),
        otp: resetOtp.trim(),
        newPassword: resetNewPassword,
      });
      if (res?.success) {
        success('Password reset successful! Welcome back.');
        setShowForgotModal(false);
        if (res.user?.role === 'admin') navigate('/admin/dashboard');
        else if (res.user?.role === 'artisan') navigate('/artisan/dashboard');
        else navigate('/');
      }
    } catch (err) {
      error(err.message || 'Invalid or expired reset code.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    setShowGoogleModal(true);
  };

  const handleSelectGoogleAccount = async (accountData) => {
    setShowGoogleModal(false);
    try {
      const res = await loginWithGoogle(accountData);
      if (res && res.success) {
        success(`Signed in with Google as ${res.user.name}!`);
        navigate('/customer/dashboard');
      }
    } catch (err) {
      error(err.message || 'Google sign in failed. Please try again.');
    }
  };

  return (
    <div className="auth-split-page">
      <div className="auth-split-container">
        {/* Left Column: Visual Heritage Editorial Showcase */}
        <div className="auth-visual-col hidden-mobile">
          <div className="auth-visual-overlay" />
          <div className="auth-visual-content">
            <div className="auth-visual-badge">
              <Sparkles size={14} color="var(--color-gold)" />
              <span>Digital Marketplace for Traditional Indian Artisans</span>
            </div>

            <h2 className="auth-visual-heading">
              Connecting Hands of Tradition to <em>Hearts of the World.</em>
            </h2>

            <p className="auth-visual-quote">
              "Every handicraft carries the heartbeat of generations. Discover genuine master crafts without middlemen."
            </p>

            <div className="auth-highlights-list">
              <div className="auth-highlight-item">
                <CheckCircle2 size={16} color="var(--color-gold)" />
                <span>Direct Artisan Connection & Custom Commissions</span>
              </div>
              <div className="auth-highlight-item">
                <CheckCircle2 size={16} color="var(--color-gold)" />
                <span>Zero Commission Markups for Rural Karigars</span>
              </div>
              <div className="auth-highlight-item">
                <CheckCircle2 size={16} color="var(--color-gold)" />
                <span>100% Verified Indian Cultural Heritage</span>
              </div>
            </div>

            <div className="auth-academic-credit">
              <span>B.Tech CSE Capstone Project • Truba / RGPV 2026–27</span>
            </div>
          </div>
        </div>

        {/* Right Column: Unified Auth Card */}
        <div className="auth-form-col">
          <div className="auth-form-wrapper">
            {/* Brand Header */}
            <div className="auth-header-block">
              <Link to="/" className="auth-brand-link">
                <img src="/logo.svg" alt="ShilpSetu Logo" className="auth-logo-img" />
                <span className="auth-brand-title">ShilpSetu</span>
              </Link>
              <h1 className="auth-main-title">
                {activeTab === 'login'
                  ? (isHindi ? 'वापसी पर स्वागत है' : 'Welcome Back')
                  : (isHindi ? 'अपना खाता बनाएं' : 'Create Your Account')}
              </h1>
              <p className="auth-main-sub">
                {activeTab === 'login'
                  ? (isHindi
                      ? 'अपनी पूछताछ, पसंदीदा सूची और डैशबोर्ड तक पहुंचने के लिए साइन इन करें'
                      : 'Sign in to access your enquiries, wishlist, and dashboard')
                  : (isHindi
                      ? 'ग्राहक के रूप में जुड़ें या अपनी शिल्पकार कार्यशाला पंजीकृत करें'
                      : 'Join ShilpSetu as a customer or register your artisan studio')}
              </p>
            </div>

            {/* Seamless Tab Switcher: Sign In vs Create Account */}
            <div className="auth-nav-tabs">
              <button
                type="button"
                className={`auth-tab-btn ${activeTab === 'login' ? 'active' : ''}`}
                onClick={() => setActiveTab('login')}
              >
                {isHindi ? 'साइन इन' : 'Sign In'}
              </button>
              <button
                type="button"
                className={`auth-tab-btn ${activeTab === 'register' ? 'active' : ''}`}
                onClick={() => setActiveTab('register')}
              >
                {isHindi ? 'खाता बनाएं' : 'Create Account'}
              </button>
            </div>

            {/* ───────────── TAB 1: SIGN IN FORM ───────────── */}
            {activeTab === 'login' && (
              <>
                {/* 1-Click Quick Demo Fill (Development / Local Evaluation only) */}
                {import.meta.env.DEV && (
                  <div className="auth-demo-bar">
                    <span className="demo-label">{isHindi ? 'त्वरित डेमो लॉगिन:' : 'Demo Quick Fill:'}</span>
                    <div className="demo-pill-group">
                      <button
                        type="button"
                        onClick={() => handleDemoFill('customer')}
                        className="demo-pill-btn customer"
                      >
                        <User size={13} /> {isHindi ? 'खरीदार' : 'Buyer'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDemoFill('artisan')}
                        className="demo-pill-btn artisan"
                      >
                        <Store size={13} /> {isHindi ? 'कारीगर' : 'Artisan'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDemoFill('admin')}
                        className="demo-pill-btn admin"
                      >
                        <ShieldCheck size={13} /> {isHindi ? 'एडमिन' : 'Admin'}
                      </button>
                    </div>
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} className="auth-inputs-form">
                  <div className="form-group">
                    <label className="form-label">{isHindi ? 'ईमेल पता' : 'Email Address'}</label>
                    <div className="input-with-icon">
                      <Mail size={18} className="input-icon" />
                      <input
                        type="email"
                        placeholder="e.g. ananya.verma@gmail.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setDemoRole(null);
                        }}
                        className="form-input icon-padded"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <div className="form-label-row">
                      <label className="form-label">{isHindi ? 'पासवर्ड' : 'Password'}</label>
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        className="forgot-link-btn"
                      >
                        {isHindi ? 'पासवर्ड भूल गए?' : 'Forgot password?'}
                      </button>
                    </div>
                    <div className="input-with-icon">
                      <Lock size={18} className="input-icon" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        placeholder={isHindi ? 'अपना खाता पासवर्ड दर्ज करें' : 'Enter your account password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="form-input icon-padded has-eye"
                        required
                      />
                      <button
                        type="button"
                        className="password-toggle-eye"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label="Toggle password view"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div className="auth-checkbox-row">
                    <label className="checkbox-container">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                      />
                      <span className="checkbox-text">
                        {isHindi ? 'मुझे 30 दिनों तक याद रखें' : 'Remember me for 30 days'}
                      </span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary btn-block btn-lg auth-submit-btn"
                  >
                    {loading ? (isHindi ? 'प्रमाणीकरण हो रहा है...' : 'Authenticating...') : (isHindi ? 'साइन इन करें' : 'Sign In')}{' '}
                    <ArrowRight size={18} />
                  </button>
                </form>

                {/* Google Sign-In Social Option (Dev demo or configured Google OAuth) */}
                {(import.meta.env.DEV || import.meta.env.VITE_GOOGLE_CLIENT_ID) && (
                  <>
                    <div className="auth-divider-line">
                      <span>{isHindi ? 'या इसके साथ जारी रखें' : 'OR CONTINUE WITH'}</span>
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      className="google-signin-btn"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                      </svg>
                      <span>{isHindi ? 'Google के साथ जारी रखें' : 'Continue with Google'}</span>
                    </button>
                  </>
                )}
              </>
            )}

            {/* ───────────── TAB 2: REGISTER FORM ───────────── */}
            {activeTab === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="auth-inputs-form">
                {/* Role Selector: Customer vs Artisan */}
                <div className="role-selector-group">
                  <label className="form-label">{isHindi ? 'मैं इस रूप में जुड़ना चाहता हूँ:' : 'I want to join as:'}</label>
                  <div className="role-pill-options">
                    <button
                      type="button"
                      className={`role-choice-pill ${registerRole === 'customer' ? 'active' : ''}`}
                      onClick={() => setRegisterRole('customer')}
                    >
                      <User size={16} />
                      <div>
                        <strong>{isHindi ? 'ग्राहक' : 'Customer'}</strong>
                        <span>{isHindi ? 'प्रामाणिक शिल्प खोजें व खरीदें' : 'Browse & buy authentic crafts'}</span>
                      </div>
                    </button>
                    <button
                      type="button"
                      className={`role-choice-pill ${registerRole === 'artisan' ? 'active' : ''}`}
                      onClick={() => setRegisterRole('artisan')}
                    >
                      <Store size={16} />
                      <div>
                        <strong>{isHindi ? 'शिल्पकार' : 'Artisan'}</strong>
                        <span>{isHindi ? 'हस्तनिर्मित शिल्प प्रदर्शित करें व बेचें' : 'Showcase & sell handmade crafts'}</span>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">{isHindi ? 'पूरा नाम' : 'Full Name'}</label>
                  <div className="input-with-icon">
                    <User size={18} className="input-icon" />
                    <input
                      type="text"
                      placeholder={isHindi ? 'उदा. रमेश चंद्र' : 'e.g. Ramesh Chandra'}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="form-input icon-padded"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">{isHindi ? 'ईमेल पता' : 'Email Address'}</label>
                  <div className="input-with-icon">
                    <Mail size={18} className="input-icon" />
                    <input
                      type="email"
                      placeholder="e.g. ramesh.artisan@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="form-input icon-padded"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">{isHindi ? 'फोन / व्हाट्सएप नंबर' : 'Phone / WhatsApp Number'}</label>
                  <div className="input-with-icon">
                    <Phone size={18} className="input-icon" />
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="form-input icon-padded"
                    />
                  </div>
                </div>

                {/* Artisan Specific Fields */}
                {registerRole === 'artisan' && (
                  <div className="artisan-register-box">
                    <div className="form-group">
                      <label className="form-label">{isHindi ? 'मुख्य शिल्प श्रेणी' : 'Primary Craft Category'}</label>
                      <select
                        value={craftType}
                        onChange={(e) => setCraftType(e.target.value)}
                        className="form-input"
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
                        <label className="form-label">{isHindi ? 'शहर' : 'City / Hub'}</label>
                        <input
                          type="text"
                          placeholder={isHindi ? 'उदा. जयपुर' : 'e.g. Jaipur'}
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="form-input"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">{isHindi ? 'राज्य' : 'State'}</label>
                        <input
                          type="text"
                          placeholder={isHindi ? 'उदा. राजस्थान' : 'e.g. Rajasthan'}
                          value={state}
                          onChange={(e) => setState(e.target.value)}
                          className="form-input"
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">{isHindi ? 'शिल्प अनुभव (वर्ष)' : 'Years of Craft Mastery'}</label>
                      <input
                        type="number"
                        min="1"
                        max="60"
                        value={experienceYears}
                        onChange={(e) => setExperienceYears(e.target.value)}
                        className="form-input"
                      />
                    </div>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">{isHindi ? 'पासवर्ड बनाएं' : 'Create Password'}</label>
                  <div className="input-with-icon">
                    <Lock size={18} className="input-icon" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder={isHindi ? 'न्यूनतम 6 अक्षर' : 'Minimum 6 characters'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="form-input icon-padded has-eye"
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle-eye"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password view"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary btn-block btn-lg auth-submit-btn"
                >
                  {loading ? (isHindi ? 'खाता बनाया जा रहा है...' : 'Creating Account...') : (isHindi ? 'पंजीकरण पूरा करें' : 'Complete Registration')}{' '}
                  <ArrowRight size={18} />
                </button>
              </form>
            )}

            {/* Bottom Security Trust Badges */}
            <div className="auth-trust-badges">
              <div className="trust-badge-item">
                <ShieldCheck size={14} color="var(--color-primary)" />
                <span>256-bit SSL Encrypted</span>
              </div>
              <div className="trust-dot">•</div>
              <div className="trust-badge-item">
                <span>🇮🇳 Vocal for Local</span>
              </div>
              <div className="trust-dot">•</div>
              <div className="trust-badge-item">
                <span>Direct Artisan Support</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 🟢 Realistic Google Account Chooser Modal */}
      {showGoogleModal && (
        <div className="google-modal-overlay" onClick={() => setShowGoogleModal(false)}>
          <div className="google-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="google-modal-header">
              <svg width="24" height="24" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <div>
                <h3 className="google-modal-title">Sign in with Google</h3>
                <p className="google-modal-sub">Choose an account for <strong>ShilpSetu</strong></p>
              </div>
            </div>

            <div className="google-accounts-list">
              {/* Account 1: Amit Dhakad */}
              <button
                type="button"
                className="google-account-item"
                onClick={() =>
                  handleSelectGoogleAccount({
                    name: 'Amit Dhakad',
                    email: 'amitdhakad206@gmail.com',
                  })
                }
              >
                <div className="google-user-circle">A</div>
                <div className="google-user-meta">
                  <span className="google-user-name">Amit Dhakad</span>
                  <span className="google-user-email">amitdhakad206@gmail.com</span>
                </div>
              </button>

              {/* Account 2: Ananya Verma */}
              <button
                type="button"
                className="google-account-item"
                onClick={() =>
                  handleSelectGoogleAccount({
                    name: 'Ananya Verma',
                    email: 'ananya.verma@gmail.com',
                  })
                }
              >
                <div className="google-user-circle avatar-ananya">AV</div>
                <div className="google-user-meta">
                  <span className="google-user-name">Ananya Verma</span>
                  <span className="google-user-email">ananya.verma@gmail.com</span>
                </div>
              </button>
            </div>

            <div className="google-modal-footer">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setShowGoogleModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🔐 Forgot / Reset Password Modal */}
      {showForgotModal && (
        <div className="google-modal-overlay" onClick={() => setShowForgotModal(false)}>
          <div className="google-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
            <div className="google-modal-header">
              <Lock size={22} color="var(--color-primary)" />
              <div>
                <h3 className="google-modal-title">
                  {forgotStep === 'request'
                    ? (isHindi ? 'पासवर्ड रीसेट करें' : 'Reset Your Password')
                    : (isHindi ? 'OTP और नया पासवर्ड दर्ज करें' : 'Verify OTP & Set Password')}
                </h3>
                <p className="google-modal-sub">
                  {forgotStep === 'request'
                    ? (isHindi ? 'अपना पंजीकृत ईमेल दर्ज करें' : 'Enter your registered email to receive a 6-digit code')
                    : `${forgotEmail}`}
                </p>
              </div>
            </div>

            {forgotStep === 'request' ? (
              <form onSubmit={handleRequestOtp} className="auth-inputs-form" style={{ marginTop: '12px' }}>
                <div className="form-group">
                  <label className="form-label">{isHindi ? 'ईमेल पता' : 'Email Address'}</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="you@example.com"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    required
                  />
                </div>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '14px' }}>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowForgotModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" disabled={forgotLoading} className="btn btn-primary btn-sm">
                    {forgotLoading ? 'Sending...' : 'Send 6-Digit OTP'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleConfirmReset} className="auth-inputs-form" style={{ marginTop: '12px' }}>
                {devOtpHint && (
                  <div
                    style={{
                      background: 'rgba(196, 151, 70, 0.14)',
                      border: '1px solid rgba(196, 151, 70, 0.35)',
                      color: 'var(--color-gold-dark)',
                      borderRadius: '8px',
                      padding: '8px 12px',
                      fontSize: '0.78rem',
                      marginBottom: '10px',
                    }}
                  >
                    Dev OTP Preview: <strong>{devOtpHint}</strong>
                  </div>
                )}
                <div className="form-group">
                  <label className="form-label">6-Digit OTP</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. 482910"
                    value={resetOtp}
                    onChange={(e) => setResetOtp(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{isHindi ? 'नया पासवर्ड (कम से कम 6 अक्षर)' : 'New Password (min 6 chars)'}</label>
                  <input
                    type="password"
                    className="form-input"
                    placeholder="Enter new password"
                    value={resetNewPassword}
                    onChange={(e) => setResetNewPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                </div>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'space-between', marginTop: '14px' }}>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForgotStep('request')}>
                    ← Change Email
                  </button>
                  <button type="submit" disabled={forgotLoading} className="btn btn-primary btn-sm">
                    {forgotLoading ? 'Resetting...' : 'Reset & Sign In'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <style>{`
        .auth-split-page {
          min-height: calc(100vh - var(--height-header-desktop));
          background-color: var(--color-bg-main);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 32px 16px 64px;
        }
        .auth-split-container {
          width: 100%;
          max-width: 1100px;
          background-color: var(--color-bg-card);
          border-radius: var(--radius-2xl);
          border: 1px solid var(--color-border);
          box-shadow: 0 12px 36px rgba(0, 0, 0, 0.2);
          overflow: hidden;
          display: grid;
          grid-template-columns: 1fr;
          transition: background-color var(--transition-normal);
        }
        @media (min-width: 900px) {
          .auth-split-container {
            grid-template-columns: 460px 1fr;
          }
        }

        /* Left Visual Section */
        .auth-visual-col {
          position: relative;
          background: url('/images/crafts/blue_pottery_bowl.jpg') center center/cover no-repeat;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 44px 36px;
          color: #FFFFFF;
        }
        .auth-visual-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(39, 30, 25, 0.4) 0%, rgba(39, 30, 25, 0.92) 100%);
          z-index: 1;
        }
        .auth-visual-content {
          position: relative;
          z-index: 2;
        }
        .auth-visual-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background-color: rgba(196, 151, 70, 0.25);
          border: 1px solid rgba(196, 151, 70, 0.5);
          color: #E2B96F;
          padding: 4px 10px;
          border-radius: var(--radius-full);
          font-size: 0.72rem;
          font-weight: 600;
          margin-bottom: 16px;
        }
        .auth-visual-heading {
          font-family: var(--font-heading);
          font-size: 1.85rem;
          line-height: 1.25;
          margin-bottom: 14px;
          color: #FFFFFF;
        }
        .auth-visual-heading em {
          font-style: italic;
          color: #E2B96F;
        }
        .auth-visual-quote {
          font-size: 0.9rem;
          color: #DDD6CE;
          line-height: 1.5;
          margin-bottom: 24px;
          font-style: italic;
        }
        .auth-highlights-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 28px;
        }
        .auth-highlight-item {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.85rem;
          color: #FFFFFF;
        }
        .auth-academic-credit {
          font-size: 0.72rem;
          color: #A89F9A;
          border-top: 1px solid rgba(255, 255, 255, 0.15);
          padding-top: 14px;
        }

        /* Right Form Section */
        .auth-form-col {
          padding: 36px 32px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .auth-form-wrapper {
          width: 100%;
          max-width: 460px;
        }
        .auth-header-block {
          text-align: center;
          margin-bottom: 20px;
        }
        .auth-brand-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
          margin-bottom: 8px;
        }
        .auth-logo-img {
          width: 36px;
          height: 36px;
        }
        .auth-brand-title {
          font-family: var(--font-heading);
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--color-primary);
        }
        .auth-main-title {
          font-family: var(--font-heading);
          font-size: 1.55rem;
          color: var(--color-text-main);
          margin-bottom: 4px;
        }
        .auth-main-sub {
          font-size: 0.85rem;
          color: var(--color-text-muted);
        }

        /* Nav Tabs Switcher */
        .auth-nav-tabs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6px;
          background-color: var(--color-bg-secondary);
          padding: 4px;
          border-radius: var(--radius-lg);
          margin-bottom: 20px;
        }
        .auth-tab-btn {
          border: none;
          background: none;
          padding: 10px;
          border-radius: var(--radius-md);
          font-size: 0.88rem;
          font-weight: 600;
          color: var(--color-text-muted);
          cursor: pointer;
          transition: all 0.2s;
        }
        .auth-tab-btn.active {
          background-color: var(--color-bg-card);
          color: var(--color-primary);
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
        }

        /* Demo Pill Bar */
        .auth-demo-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background-color: var(--color-bg-secondary);
          border: 1px dashed rgba(196, 151, 70, 0.5);
          padding: 6px 12px;
          border-radius: var(--radius-md);
          margin-bottom: 16px;
        }
        .demo-label {
          font-size: 0.72rem;
          font-weight: 600;
          color: var(--color-text-secondary);
        }
        .demo-pill-group {
          display: flex;
          gap: 6px;
        }
        .demo-pill-btn {
          background-color: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-full);
          padding: 3px 10px;
          font-size: 0.72rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 4px;
          color: var(--color-text-main);
        }
        .demo-pill-btn:hover {
          border-color: var(--color-primary);
          color: var(--color-primary);
        }

        /* Form Controls */
        .auth-inputs-form {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .form-label-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 4px;
        }
        .forgot-link-btn {
          background: none;
          border: none;
          font-size: 0.75rem;
          color: var(--color-primary);
          cursor: pointer;
          font-weight: 600;
        }
        .forgot-link-btn:hover {
          text-decoration: underline;
        }
        .input-with-icon {
          position: relative !important;
          display: flex !important;
          align-items: center !important;
          width: 100% !important;
        }
        .input-with-icon .input-icon {
          position: absolute !important;
          left: 14px !important;
          top: 50% !important;
          transform: translateY(-50%) !important;
          color: var(--color-text-muted) !important;
          pointer-events: none !important;
          z-index: 2 !important;
          width: 18px !important;
          height: 18px !important;
        }
        .input-with-icon .form-input {
          width: 100% !important;
        }
        .input-with-icon .form-input.icon-padded {
          padding-left: 42px !important;
        }
        .has-eye {
          padding-right: 44px !important;
        }
        .password-toggle-eye {
          position: absolute !important;
          right: 12px !important;
          top: 50% !important;
          transform: translateY(-50%) !important;
          background: transparent !important;
          border: none !important;
          color: var(--color-text-muted) !important;
          cursor: pointer !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          padding: 6px !important;
          z-index: 3 !important;
          border-radius: var(--radius-sm) !important;
          line-height: 1 !important;
          transition: color var(--transition-fast) !important;
        }
        .password-toggle-eye:hover {
          color: var(--color-primary) !important;
        }
        .auth-checkbox-row {
          display: flex;
          align-items: center;
          margin-top: -2px;
        }
        .checkbox-container {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.82rem;
          color: var(--color-text-secondary);
          cursor: pointer;
        }
        .auth-submit-btn {
          margin-top: 6px;
        }

        /* Social Sign In */
        .auth-divider-line {
          position: relative;
          text-align: center;
          margin: 18px 0 14px;
        }
        .auth-divider-line::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 0;
          right: 0;
          height: 1px;
          background-color: var(--color-border);
        }
        .auth-divider-line span {
          position: relative;
          background-color: var(--color-bg-card);
          padding: 0 12px;
          font-size: 0.6875rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          color: var(--color-text-muted);
        }
        .google-signin-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 10px 14px;
          border-radius: var(--radius-md);
          border: 1px solid var(--color-border);
          background-color: var(--color-bg-card);
          color: var(--color-text-main);
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s, box-shadow 0.2s;
        }
        .google-signin-btn:hover {
          background-color: var(--color-bg-secondary);
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
        }

        /* Role Selector in Register */
        .role-selector-group {
          margin-bottom: 4px;
        }
        .role-pill-options {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-top: 6px;
        }
        .role-choice-pill {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 10px;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          background-color: var(--color-bg-card);
          cursor: pointer;
          text-align: left;
          transition: all 0.2s;
        }
        .role-choice-pill strong {
          display: block;
          font-size: 0.85rem;
          color: var(--color-text-main);
        }
        .role-choice-pill span {
          display: block;
          font-size: 0.68rem;
          color: var(--color-text-muted);
          line-height: 1.2;
          margin-top: 2px;
        }
        .role-choice-pill.active {
          border-color: var(--color-primary);
          background-color: rgba(140, 59, 36, 0.04);
        }
        .role-choice-pill.active strong {
          color: var(--color-primary);
        }
        .artisan-register-box {
          background-color: var(--color-bg-secondary);
          border: 1px solid var(--color-border);
          padding: 14px;
          border-radius: var(--radius-md);
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .form-row-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        /* Trust Badges */
        .auth-trust-badges {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 22px;
          padding-top: 14px;
          border-top: 1px solid var(--color-border-subtle);
          font-size: 0.72rem;
          color: var(--color-text-muted);
          flex-wrap: wrap;
        }
        .trust-badge-item {
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .trust-dot {
          color: var(--color-border);
        }

        /* Google Account Chooser Modal */
        .google-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(30, 20, 15, 0.6);
          backdrop-filter: blur(4px);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        .google-modal-card {
          width: 100%;
          max-width: 400px;
          background-color: var(--color-bg-card);
          color: var(--color-text-main);
          border-radius: 16px;
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.4);
          padding: 24px 20px;
          border: 1px solid var(--color-border);
        }
        .google-modal-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding-bottom: 16px;
          border-bottom: 1px solid var(--color-border);
          margin-bottom: 12px;
        }
        .google-modal-title {
          font-size: 1.05rem;
          font-weight: 600;
          color: var(--color-text-main);
          margin: 0;
        }
        .google-modal-sub {
          font-size: 0.8rem;
          color: var(--color-text-muted);
          margin: 2px 0 0;
        }
        .google-accounts-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .google-account-item {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 10px 12px;
          border-radius: 8px;
          border: 1px solid transparent;
          background-color: var(--color-bg-card);
          cursor: pointer;
          text-align: left;
          transition: background 0.15s;
        }
        .google-account-item:hover {
          background-color: var(--color-bg-secondary);
        }
        .google-user-circle {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: #1A73E8;
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 0.95rem;
          flex-shrink: 0;
        }
        .google-user-circle.avatar-ananya {
          background: #E37400;
        }
        .google-user-meta {
          display: flex;
          flex-direction: column;
        }
        .google-user-name {
          font-size: 0.88rem;
          font-weight: 600;
          color: #202124;
        }
        .google-user-email {
          font-size: 0.75rem;
          color: #5F6368;
        }
        .google-modal-footer {
          margin-top: 16px;
          display: flex;
          justify-content: flex-end;
          padding-top: 10px;
          border-top: 1px solid #EAEAEA;
        }
      `}</style>
    </div>
  );
};

export default Login;
