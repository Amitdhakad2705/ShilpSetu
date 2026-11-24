import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Lock, Mail, ArrowRight, Shield, Store, User, Sparkles } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = new URLSearchParams(location.search).get('redirect') || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      error('Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await login(email, password);
      if (res && res.success) {
        success(`Welcome back, ${res.user.name}!`);

        if (redirectPath) {
          navigate(redirectPath);
          return;
        }

        // Role-based route redirection
        if (res.user.role === 'admin') {
          navigate('/admin/dashboard');
        } else if (res.user.role === 'artisan') {
          navigate('/artisan/dashboard');
        } else {
          navigate('/customer/dashboard');
        }
      }
    } catch (err) {
      error(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  // Quick Demo Auto-fill for Examiner & Mentor Testing
  const handleDemoFill = (role) => {
    if (role === 'customer') {
      setEmail('ananya.verma@gmail.com');
      setPassword('Artisan@12345');
    } else if (role === 'artisan') {
      setEmail('ramprasad.artisan@shilpsetu.in');
      setPassword('Artisan@12345');
    } else if (role === 'admin') {
      setEmail('admin@shilpsetu.in');
      setPassword('AdminSecure@ShilpSetu2026');
    }
  };

  return (
    <div className="auth-page-view">
      <div className="container auth-container">
        <div className="auth-card card">
          <div className="auth-header">
            <Link to="/" className="auth-logo-link">
              <img src="/logo.svg" alt="ShilpSetu" className="auth-logo-img" />
              <span className="auth-brand-name">ShilpSetu</span>
            </Link>
            <h1 className="auth-title">Welcome Back</h1>
            <p className="auth-subtitle">Sign in to manage your crafts, wishlist, and enquiries</p>
          </div>

          {/* Quick Demo Credentials Autofill Pill Bar */}
          <div className="demo-credentials-box">
            <div className="demo-header">
              <Sparkles size={14} color="var(--color-gold-dark)" />
              <span>Quick Demo Sign-In (One-Click Auto-Fill)</span>
            </div>
            <div className="demo-buttons-row">
              <button
                type="button"
                onClick={() => handleDemoFill('customer')}
                className="demo-btn customer"
              >
                <User size={13} /> Customer
              </button>
              <button
                type="button"
                onClick={() => handleDemoFill('artisan')}
                className="demo-btn artisan"
              >
                <Store size={13} /> Artisan
              </button>
              <button
                type="button"
                onClick={() => handleDemoFill('admin')}
                className="demo-btn admin"
              >
                <Shield size={13} /> Admin
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="input-with-icon">
                <Mail size={18} className="input-icon" />
                <input
                  type="email"
                  placeholder="e.g. yourname@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-input icon-padded"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-input icon-padded"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-block btn-lg"
              style={{ marginTop: '12px' }}
            >
              {loading ? 'Authenticating...' : 'Sign In'} <ArrowRight size={18} />
            </button>
          </form>

          <div className="auth-footer-line">
            <span>Don't have an account yet?</span>
            <Link to="/register" className="auth-link">
              Register here
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        .auth-page-view {
          background-color: var(--color-bg-main);
          min-height: calc(100vh - var(--height-header-desktop) - 200px);
          display: flex;
          align-items: center;
          padding: var(--space-8) 0 var(--space-16);
        }
        .auth-container {
          max-width: 480px;
        }
        .auth-card {
          background: #FFFFFF;
          padding: var(--space-8);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          box-shadow: var(--shadow-md);
        }
        .auth-header {
          text-align: center;
          margin-bottom: var(--space-6);
        }
        .auth-logo-link {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-bottom: var(--space-3);
          text-decoration: none;
        }
        .auth-logo-img {
          width: 42px;
          height: 42px;
        }
        .auth-brand-name {
          font-family: var(--font-heading);
          font-size: 1.6rem;
          color: var(--color-primary);
          font-weight: 700;
        }
        .auth-title {
          font-family: var(--font-heading);
          font-size: 1.85rem;
          color: var(--color-text-main);
          margin-bottom: 4px;
        }
        .auth-subtitle {
          font-size: 0.85rem;
          color: var(--color-text-muted);
        }
        .demo-credentials-box {
          background-color: var(--color-bg-main);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: 10px 12px;
          margin-bottom: var(--space-6);
        }
        .demo-header {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.72rem;
          color: var(--color-text-secondary);
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: 8px;
        }
        .demo-buttons-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 6px;
        }
        .demo-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          padding: 6px 8px;
          font-size: 0.75rem;
          font-weight: 600;
          border-radius: var(--radius-sm);
          border: 1px solid var(--color-border);
          background-color: #FFFFFF;
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        .demo-btn:hover {
          transform: translateY(-1px);
        }
        .demo-btn.customer:hover {
          border-color: var(--color-primary);
          color: var(--color-primary);
        }
        .demo-btn.artisan:hover {
          border-color: var(--color-gold-dark);
          color: var(--color-gold-dark);
        }
        .demo-btn.admin:hover {
          border-color: #D9381E;
          color: #D9381E;
        }
        .input-with-icon {
          position: relative;
        }
        .input-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-text-muted);
        }
        .icon-padded {
          padding-left: 42px !important;
        }
        .auth-footer-line {
          margin-top: var(--space-6);
          text-align: center;
          font-size: 0.85rem;
          color: var(--color-text-muted);
          display: flex;
          justify-content: center;
          gap: 6px;
        }
        .auth-link {
          color: var(--color-primary);
          font-weight: 600;
        }
      `}</style>
    </div>
  );
};

export default Login;
