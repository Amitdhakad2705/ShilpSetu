import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { INITIAL_CATEGORIES } from '../data/mockData';
import { User, Store, Mail, Lock, Phone, MapPin, ArrowRight, Sparkles } from 'lucide-react';

const Register = () => {
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') === 'artisan' ? 'artisan' : 'customer';

  const [role, setRole] = useState(defaultRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');

  // Artisan-specific fields
  const [displayName, setDisplayName] = useState('');
  const [craftType, setCraftType] = useState('Blue Pottery');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Rajasthan');
  const [experienceYears, setExperienceYears] = useState('5');
  const [bio, setBio] = useState('');

  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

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
        role,
        ...(role === 'artisan' && {
          displayName: displayName.trim() || name.trim(),
          craftTypes: [craftType],
          city: city.trim() || 'Jaipur',
          state: state.trim() || 'Rajasthan',
          experienceYears: Number(experienceYears) || 1,
          bio: bio.trim() || 'Master craftsman preserving Indian traditional craft heritage.',
        }),
      };

      const res = await register(payload);
      if (res && res.success) {
        success(`Welcome to ShilpSetu, ${res.user.name}!`);
        if (role === 'artisan') {
          navigate('/artisan/dashboard');
        } else {
          navigate('/customer/dashboard');
        }
      }
    } catch (err) {
      error(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page-view">
      <div className="container register-container">
        <div className="register-card card">
          <div className="register-header">
            <h1 className="register-title">Create Your ShilpSetu Account</h1>
            <p className="register-subtitle">
              Join India's dedicated digital marketplace for authentic handicrafts
            </p>

            {/* Role Switcher Tabs */}
            <div className="role-switcher-tabs">
              <button
                type="button"
                onClick={() => setRole('customer')}
                className={`role-tab-btn ${role === 'customer' ? 'active' : ''}`}
              >
                <User size={16} /> I am a Customer
              </button>
              <button
                type="button"
                onClick={() => setRole('artisan')}
                className={`role-tab-btn ${role === 'artisan' ? 'active' : ''}`}
              >
                <Store size={16} /> I am an Artisan
              </button>
            </div>
          </div>

          <form onSubmit={handleRegisterSubmit} className="register-form">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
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
                placeholder="e.g. yourname@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">WhatsApp / Phone Number</label>
              <input
                type="tel"
                placeholder="+91 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password (Min. 6 characters)</label>
              <input
                type="password"
                placeholder="Choose a secure password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input"
                required
                minLength={6}
              />
            </div>

            {/* Artisan Specific Fields */}
            {role === 'artisan' && (
              <div className="artisan-fields-box">
                <div className="artisan-fields-header">
                  <Sparkles size={16} color="var(--color-gold-dark)" />
                  <span>Artisan Workshop Details</span>
                </div>

                <div className="form-group">
                  <label className="form-label">Workshop / Studio Brand Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Kumawat Blue Art Studio"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-grid-2col">
                  <div className="form-group">
                    <label className="form-label">Primary Craft Specialization</label>
                    <select
                      value={craftType}
                      onChange={(e) => setCraftType(e.target.value)}
                      className="form-select"
                    >
                      {INITIAL_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Years of Experience</label>
                    <input
                      type="number"
                      min="1"
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-grid-2col">
                  <div className="form-group">
                    <label className="form-label">City / Hub</label>
                    <input
                      type="text"
                      placeholder="e.g. Jaipur"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">State</label>
                    <input
                      type="text"
                      placeholder="e.g. Rajasthan"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Craft Story & Tradition</label>
                  <textarea
                    rows="3"
                    placeholder="Describe your artisan lineage, traditional techniques, materials used, or state awards..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="form-textarea"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-block btn-lg"
              style={{ marginTop: '16px' }}
            >
              {loading
                ? 'Creating Account...'
                : role === 'artisan'
                ? 'Register as Artisan'
                : 'Create Customer Account'}
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="register-footer-line">
            <span>Already registered?</span>
            <Link to="/login" className="login-link">
              Sign In here
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        .register-page-view {
          background-color: var(--color-bg-main);
          min-height: calc(100vh - var(--height-header-desktop) - 200px);
          display: flex;
          align-items: center;
          padding: var(--space-8) 0 var(--space-16);
        }
        .register-container {
          max-width: 580px;
        }
        .register-card {
          background: #FFFFFF;
          padding: var(--space-8);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          box-shadow: var(--shadow-md);
        }
        .register-header {
          text-align: center;
          margin-bottom: var(--space-6);
        }
        .register-title {
          font-family: var(--font-heading);
          font-size: 1.85rem;
          color: var(--color-text-main);
          margin-bottom: 4px;
        }
        .register-subtitle {
          font-size: 0.85rem;
          color: var(--color-text-muted);
          margin-bottom: var(--space-4);
        }
        .role-switcher-tabs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          background-color: var(--color-bg-secondary);
          padding: 4px;
          border-radius: var(--radius-md);
        }
        .role-tab-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 8px 12px;
          border-radius: var(--radius-sm);
          font-size: 0.85rem;
          font-weight: 600;
          border: none;
          background: transparent;
          cursor: pointer;
          color: var(--color-text-secondary);
          transition: all var(--transition-fast);
        }
        .role-tab-btn.active {
          background-color: #FFFFFF;
          color: var(--color-primary);
          box-shadow: var(--shadow-sm);
        }
        .artisan-fields-box {
          background: var(--color-bg-main);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-4);
          margin-bottom: var(--space-4);
        }
        .artisan-fields-header {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--color-gold-dark);
          text-transform: uppercase;
          margin-bottom: var(--space-3);
        }
        .form-grid-2col {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-3);
        }
        @media (min-width: 640px) {
          .form-grid-2col {
            grid-template-columns: 1fr 1fr;
          }
        }
        .register-footer-line {
          margin-top: var(--space-6);
          text-align: center;
          font-size: 0.85rem;
          color: var(--color-text-muted);
          display: flex;
          justify-content: center;
          gap: 6px;
        }
        .login-link {
          color: var(--color-primary);
          font-weight: 600;
        }
      `}</style>
    </div>
  );
};

export default Register;
