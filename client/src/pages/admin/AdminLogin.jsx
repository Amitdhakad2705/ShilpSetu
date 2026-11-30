import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ShieldCheck, Lock, Mail, KeyRound, AlertTriangle, ArrowRight, Eye, EyeOff, Sparkles } from 'lucide-react';

const ADMIN_MASTER_PASSCODE = 'SHILP-ADMIN-SECURE-2026';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showPasscode, setShowPasscode] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { success, error, info } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password || !passcode) {
      error('Please enter administrator email, password, and master security passcode.');
      return;
    }

    // Verify Master Security Passcode
    if (passcode.trim() !== ADMIN_MASTER_PASSCODE) {
      error('Access Denied: Invalid Administrative Master Security Passcode.');
      return;
    }

    setLoading(true);
    try {
      const res = await login(email.trim(), password);
      if (res && res.success) {
        if (res.user.role !== 'admin') {
          error('Security Alert: Your account does not have Administrative privileges.');
          navigate('/');
          return;
        }

        success('Administrative Access Granted. Welcome to ShilpSetu Governance Console.');
        navigate('/admin/dashboard');
      }
    } catch (err) {
      error(err.message || 'Authentication failed. Please verify administrative credentials.');
    } finally {
      setLoading(false);
    }
  };

  // 1-Click Auto-fill for College Viva / Examiner Demonstration
  const handleAutoFillAdmin = () => {
    setEmail('admin@shilpsetu.in');
    setPassword('AdminSecure@ShilpSetu2026');
    setPasscode('SHILP-ADMIN-SECURE-2026');
    info('Admin credentials and Master Passcode auto-filled for presentation.');
  };

  return (
    <div className="admin-login-view">
      <div className="admin-login-wrapper">
        {/* Security Alert Header */}
        <div className="admin-sec-banner">
          <AlertTriangle size={16} />
          <span>Restricted Portal • Authorized ShilpSetu Personnel Only • All Access IP-Monitored</span>
        </div>

        <div className="admin-login-card">
          <div className="admin-login-header">
            <div className="admin-shield-icon">
              <ShieldCheck size={36} color="var(--color-gold)" />
            </div>
            <h1 className="admin-portal-title">ShilpSetu Governance Console</h1>
            <p className="admin-portal-sub">Central Platform Administration, Moderation & Verification</p>
          </div>

          {/* Quick Presentation Demo Fill Button */}
          <div className="admin-demo-fill-box">
            <button
              type="button"
              onClick={handleAutoFillAdmin}
              className="admin-fill-btn"
            >
              <Sparkles size={14} /> One-Click Fill Examiner Demo Credentials
            </button>
          </div>

          <form onSubmit={handleSubmit} className="admin-form">
            {/* Email Field */}
            <div className="form-group">
              <label className="admin-label">Administrator Email</label>
              <div className="admin-input-wrap">
                <Mail size={18} className="admin-input-icon" />
                <input
                  type="email"
                  placeholder="admin@shilpsetu.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="admin-input"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="form-group">
              <label className="admin-label">Administrative Password</label>
              <div className="admin-input-wrap">
                <Lock size={18} className="admin-input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter administrative password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="admin-input has-toggle"
                  required
                />
                <button
                  type="button"
                  className="admin-toggle-eye"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Private Master Security Passcode */}
            <div className="form-group">
              <div className="admin-label-row">
                <label className="admin-label">Master Security Passcode</label>
                <span className="admin-key-hint">2FA Security Layer</span>
              </div>
              <div className="admin-input-wrap">
                <KeyRound size={18} className="admin-input-icon key-icon" />
                <input
                  type={showPasscode ? 'text' : 'password'}
                  placeholder="e.g. SHILP-ADMIN-SECURE-2026"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="admin-input has-toggle"
                  required
                />
                <button
                  type="button"
                  className="admin-toggle-eye"
                  onClick={() => setShowPasscode(!showPasscode)}
                  aria-label="Toggle passcode visibility"
                >
                  {showPasscode ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="admin-submit-btn"
            >
              {loading ? 'Validating Security Layer...' : 'Authenticate & Enter Console'}
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="admin-login-footer">
            <Link to="/" className="admin-back-link">
              ← Return to ShilpSetu Public Marketplace
            </Link>
            <p className="admin-viva-tag">Academic Capstone • Truba / RGPV 2026–27</p>
          </div>
        </div>
      </div>

      <style>{`
        .admin-login-view {
          min-height: 100vh;
          background: linear-gradient(145deg, #1A1412 0%, #2B1D19 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px 16px;
          color: #FBF8F5;
          font-family: var(--font-sans);
        }
        .admin-login-wrapper {
          width: 100%;
          max-width: 500px;
        }
        .admin-sec-banner {
          background-color: rgba(196, 151, 70, 0.15);
          border: 1px solid rgba(196, 151, 70, 0.35);
          color: #E2B96F;
          padding: 10px 14px;
          border-radius: var(--radius-md);
          font-size: 0.75rem;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 16px;
          line-height: 1.3;
        }
        .admin-login-card {
          background-color: #231916;
          border: 1px solid rgba(196, 151, 70, 0.25);
          border-radius: var(--radius-xl);
          padding: 36px 32px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.45);
        }
        .admin-login-header {
          text-align: center;
          margin-bottom: 24px;
        }
        .admin-shield-icon {
          width: 64px;
          height: 64px;
          background-color: rgba(196, 151, 70, 0.12);
          border: 2px solid rgba(196, 151, 70, 0.4);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 16px;
        }
        .admin-portal-title {
          font-family: var(--font-heading);
          font-size: 1.5rem;
          color: #FFFFFF;
          margin-bottom: 6px;
          font-weight: 700;
        }
        .admin-portal-sub {
          font-size: 0.85rem;
          color: #A89F9A;
        }
        .admin-demo-fill-box {
          margin-bottom: 22px;
        }
        .admin-fill-btn {
          width: 100%;
          padding: 9px 14px;
          background-color: rgba(196, 151, 70, 0.15);
          border: 1px dashed rgba(196, 151, 70, 0.6);
          color: #E2B96F;
          border-radius: var(--radius-md);
          font-size: 0.82rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.2s;
        }
        .admin-fill-btn:hover {
          background-color: rgba(196, 151, 70, 0.25);
        }
        .admin-form {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }
        .admin-label {
          display: block;
          font-size: 0.82rem;
          font-weight: 600;
          color: #DDD6CE;
          margin-bottom: 6px;
        }
        .admin-label-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .admin-key-hint {
          font-size: 0.7rem;
          color: #E2B96F;
          font-weight: 600;
        }
        .admin-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }
        .admin-input-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #8C7F78;
          pointer-events: none;
        }
        .admin-input-icon.key-icon {
          color: #C49746;
        }
        .admin-input {
          width: 100%;
          background-color: #17100E;
          border: 1px solid #45342F;
          color: #FFFFFF;
          padding: 12px 14px 12px 42px;
          border-radius: var(--radius-md);
          font-size: 0.9rem;
          outline: none;
          transition: border-color 0.2s;
        }
        .admin-input:focus {
          border-color: #C49746;
          box-shadow: 0 0 0 2px rgba(196, 151, 70, 0.2);
        }
        .admin-input.has-toggle {
          padding-right: 42px;
        }
        .admin-toggle-eye {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: #8C7F78;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .admin-toggle-eye:hover {
          color: #E2B96F;
        }
        .admin-submit-btn {
          margin-top: 8px;
          background: linear-gradient(135deg, #8C3B24 0%, #A94A2D 100%);
          border: 1px solid rgba(255, 255, 255, 0.15);
          color: #FFFFFF;
          font-weight: 700;
          font-size: 0.95rem;
          padding: 13px;
          border-radius: var(--radius-md);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          box-shadow: 0 4px 14px rgba(140, 59, 36, 0.4);
          transition: transform 0.15s, opacity 0.15s;
        }
        .admin-submit-btn:hover {
          transform: translateY(-1px);
          opacity: 0.95;
        }
        .admin-login-footer {
          text-align: center;
          margin-top: 24px;
          padding-top: 18px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }
        .admin-back-link {
          color: #C49746;
          text-decoration: none;
          font-size: 0.85rem;
          font-weight: 500;
        }
        .admin-back-link:hover {
          text-decoration: underline;
        }
        .admin-viva-tag {
          font-size: 0.72rem;
          color: #7A6F69;
          margin-top: 8px;
        }
      `}</style>
    </div>
  );
};

export default AdminLogin;
