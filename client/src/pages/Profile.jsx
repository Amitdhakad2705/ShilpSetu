import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import {
  User,
  Mail,
  Phone,
  Camera,
  Trash2,
  Save,
  ArrowLeft,
  Store,
  MapPin,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
} from 'lucide-react';

const Profile = () => {
  const { user, artisanProfile, isArtisan, updateProfile } = useAuth();
  const { success, error, info } = useToast();
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const fileInputRef = useRef(null);

  // Personal info states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [avatar, setAvatar] = useState('');

  // Optional password states
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Artisan workshop states
  const [displayName, setDisplayName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [craftTypes, setCraftTypes] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [experienceYears, setExperienceYears] = useState('5');
  const [bio, setBio] = useState('');

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
      setAvatar(user.avatar || artisanProfile?.profileImage?.url || '');
    }
    if (artisanProfile) {
      setDisplayName(artisanProfile.displayName || user?.name || '');
      setWhatsappNumber(artisanProfile.whatsappNumber || user?.phone || '');
      setCraftTypes(
        Array.isArray(artisanProfile.craftTypes)
          ? artisanProfile.craftTypes.join(', ')
          : artisanProfile.craftTypes || ''
      );
      setCity(artisanProfile.location?.city || '');
      setStateName(artisanProfile.location?.state || '');
      setExperienceYears(String(artisanProfile.experienceYears ?? 5));
      setBio(artisanProfile.bio || '');
    }
  }, [user, artisanProfile]);

  const resizeToDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxSize = 280;
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      error(isHindi ? 'कृपया केवल इमेज फ़ाइल चुनें।' : 'Please select a valid image file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      error(isHindi ? 'फ़ोटो 5MB से कम होनी चाहिए।' : 'Photo must be smaller than 5MB.');
      return;
    }

    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await api.upload('/upload?type=avatar', formData);
      if (res && res.success && res.url) {
        setAvatar(res.url);
        success(isHindi ? 'डीपी अपलोड हो गई! बदलाव सेव करने के लिए Save दबाएं।' : 'Photo uploaded! Click Save Changes to apply.');
      } else {
        throw new Error('Upload failed');
      }
    } catch {
      try {
        const dataUrl = await resizeToDataUrl(file);
        setAvatar(dataUrl);
        info(isHindi ? 'डीपी प्रीव्यू तैयार है! सेव करने के लिए Save दबाएं।' : 'Photo preview ready! Click Save Changes to apply.');
      } catch {
        error(isHindi ? 'फ़ोटो प्रोसेस नहीं हो सकी।' : 'Could not process the selected photo.');
      }
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveAvatar = () => {
    setAvatar('');
    info(isHindi ? 'डीपी हटा दी गई। बदलाव सेव करने के लिए Save दबाएं।' : 'Photo removed. Click Save Changes to apply.');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim() || name.trim().length < 2) {
      error(isHindi ? 'कृपया कम से कम 2 अक्षरों का पूरा नाम दर्ज करें।' : 'Please enter a full name (at least 2 characters).');
      return;
    }

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      error(isHindi ? 'कृपया मान्य ईमेल पता दर्ज करें।' : 'Please enter a valid email address.');
      return;
    }

    if (phone.trim() && !/^[0-9+ -]{10,15}$/.test(phone.trim())) {
      error(isHindi ? 'कृपया 10 से 15 अंकों का मान्य फ़ोन नंबर दर्ज करें।' : 'Please enter a valid 10–15 digit phone number.');
      return;
    }

    if (changePasswordOpen && newPassword) {
      if (!currentPassword) {
        error(isHindi ? 'कृपया अपना वर्तमान पासवर्ड दर्ज करें।' : 'Please enter your current password.');
        return;
      }
      if (newPassword.length < 6) {
        error(isHindi ? 'नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।' : 'New password must be at least 6 characters.');
        return;
      }
      if (newPassword !== confirmPassword) {
        error(isHindi ? 'नया पासवर्ड और कन्फ़र्म पासवर्ड मेल नहीं खाते।' : 'New password and confirm password do not match.');
        return;
      }
    }

    setSaving(true);
    const token = localStorage.getItem('shilpsetu_token') || '';
    const isDemoToken =
      token.startsWith('mock_jwt_token') || token.startsWith('google_oauth_token');

    try {
      const userPayload = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        avatar,
      };

      if (changePasswordOpen && newPassword) {
        userPayload.currentPassword = currentPassword;
        userPayload.newPassword = newPassword;
      }

      if (isDemoToken) {
        throw { isDemoMode: true };
      }

      const userRes = await api.patch('/users/me', userPayload);
      let nextUser = userRes?.user || { ...user, ...userPayload };
      let nextArtisan = userRes?.artisanProfile || artisanProfile;

      if (isArtisan) {
        const parsedCrafts = craftTypes
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean);

        const artisanPayload = {
          displayName: displayName.trim() || name.trim(),
          whatsappNumber: whatsappNumber.trim() || phone.trim(),
          craftTypes: parsedCrafts.length > 0 ? parsedCrafts : ['Handicrafts'],
          location: {
            city: city.trim() || 'India',
            state: stateName.trim() || 'India',
          },
          experienceYears: Number(experienceYears) || 1,
          bio: bio.trim() || 'Traditional artisan preserving Indian heritage crafts.',
          profileImage: { url: avatar || '', publicId: '' },
        };

        const artisanRes = await api.patch('/artisans/me', artisanPayload);
        if (artisanRes?.profile) {
          nextArtisan = artisanRes.profile;
        }
      }

      updateProfile(nextUser, nextArtisan);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setChangePasswordOpen(false);
      success(isHindi ? 'आपकी प्रोफ़ाइल सफलतापूर्वक अपडेट हो गई!' : 'Your profile has been updated successfully!');
    } catch (err) {
      if (err?.status && err.status >= 400 && err.status < 500) {
        error(err.message || (isHindi ? 'प्रोफ़ाइल अपडेट करने में त्रुटि हुई।' : 'Could not update profile.'));
        setSaving(false);
        return;
      }

      // Demo / Offline session local persistence fallback
      const nextUser = {
        ...user,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        avatar,
      };
      let nextArtisan = artisanProfile;
      if (isArtisan) {
        const parsedCrafts = craftTypes
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean);
        nextArtisan = {
          ...(artisanProfile || {}),
          displayName: displayName.trim() || name.trim(),
          whatsappNumber: whatsappNumber.trim() || phone.trim(),
          craftTypes: parsedCrafts.length > 0 ? parsedCrafts : ['Handicrafts'],
          location: {
            city: city.trim() || 'Jaipur',
            state: stateName.trim() || 'Rajasthan',
          },
          experienceYears: Number(experienceYears) || 1,
          bio: bio.trim(),
          profileImage: { url: avatar || '' },
        };
      }

      updateProfile(nextUser, nextArtisan);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setChangePasswordOpen(false);
      success(isHindi ? 'प्रोफ़ाइल सफलतापूर्वक अपडेट हो गई!' : 'Profile updated successfully!');
    } finally {
      setSaving(false);
    }
  };

  const backLink = isArtisan ? '/artisan/dashboard' : '/customer/dashboard';

  return (
    <div className="manage-profile-page">
      <div className="container profile-container">
        <div className="profile-top-bar">
          <Link to={backLink} className="btn btn-secondary btn-sm">
            <ArrowLeft size={15} />{' '}
            {isHindi ? 'डैशबोर्ड पर वापस जाएं' : 'Back to Dashboard'}
          </Link>
          <span className="role-pill-tag">
            <Sparkles size={13} />{' '}
            {isArtisan
              ? isHindi ? 'शिल्पकार प्रोफ़ाइल' : 'Artisan Account'
              : isHindi ? 'ग्राहक प्रोफ़ाइल' : 'Customer Account'}
          </span>
        </div>

        <div className="profile-page-header">
          <h1 className="profile-main-title">
            {isHindi ? 'मेरी प्रोफ़ाइल प्रबंधित करें' : 'Manage Your Profile'}
          </h1>
          <p className="profile-main-sub">
            {isHindi
              ? 'अपनी प्रोफ़ाइल फ़ोटो (DP), नाम, फ़ोन नंबर, ईमेल और खाता विवरण अपडेट करें।'
              : 'Update your display picture (DP), full name, phone number, email address, and account details.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="profile-form-stack">
          {/* Avatar / DP Card */}
          <div className="profile-card card">
            <div className="avatar-editor-row">
              <div className="avatar-preview-frame">
                {avatar ? (
                  <img src={avatar} alt={name || 'Profile DP'} className="avatar-preview-img" />
                ) : (
                  <span className="avatar-preview-letter">
                    {(name || user?.name || 'U').charAt(0).toUpperCase()}
                  </span>
                )}
              </div>

              <div className="avatar-editor-meta">
                <h3 className="profile-card-heading">
                  {isHindi ? 'प्रोफ़ाइल फ़ोटो (DP)' : 'Profile Picture (DP)'}
                </h3>
                <p className="avatar-help-text">
                  {isHindi
                    ? 'JPG, PNG या WEBP फ़ॉर्मेट चुनें (अधिकतम 5MB)।'
                    : 'Upload a clear square portrait in JPG, PNG, or WEBP format (max 5MB).'}
                </p>
                <div className="avatar-action-btns">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    style={{ display: 'none' }}
                  />
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={uploadingAvatar}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Camera size={15} />
                    {uploadingAvatar
                      ? isHindi ? 'अपलोड हो रहा है...' : 'Uploading...'
                      : isHindi ? 'फ़ोटो बदलें / अपलोड करें' : 'Change / Upload Photo'}
                  </button>
                  {avatar && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm remove-dp-btn"
                      onClick={handleRemoveAvatar}
                    >
                      <Trash2 size={14} /> {isHindi ? 'हटाएं' : 'Remove'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Personal Details Card */}
          <div className="profile-card card">
            <div className="card-section-head">
              <User size={18} color="var(--color-primary)" />
              <h2 className="profile-card-heading">
                {isHindi ? 'व्यक्तिगत जानकारी' : 'Personal Information'}
              </h2>
            </div>

            <div className="profile-fields-grid">
              <div className="form-group">
                <label className="form-label">
                  {isHindi ? 'पूरा नाम' : 'Full Name'}
                </label>
                <div className="input-with-icon">
                  <User size={17} className="input-icon" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isHindi ? 'आपका पूरा नाम' : 'Enter your full name'}
                    className="form-input icon-padded"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  {isHindi ? 'फ़ोन / मोबाइल नंबर' : 'Phone / Mobile Number'}
                </label>
                <div className="input-with-icon">
                  <Phone size={17} className="input-icon" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className="form-input icon-padded"
                  />
                </div>
              </div>
            </div>

            <div className="form-group" style={{ marginTop: '14px' }}>
              <label className="form-label">
                {isHindi ? 'ईमेल पता' : 'Email Address'}
              </label>
              <div className="input-with-icon">
                <Mail size={17} className="input-icon" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="form-input icon-padded"
                  required
                />
              </div>
            </div>
          </div>

          {/* Workshop Details (Artisans Only) */}
          {isArtisan && (
            <div className="profile-card card">
              <div className="card-section-head">
                <Store size={18} color="var(--color-primary)" />
                <h2 className="profile-card-heading">
                  {isHindi ? 'शिल्पकार कार्यशाला विवरण' : 'Workshop & Storefront Details'}
                </h2>
              </div>

              <div className="profile-fields-grid">
                <div className="form-group">
                  <label className="form-label">
                    {isHindi ? 'कार्यशाला / स्टूडियो का नाम' : 'Workshop / Studio Name'}
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Kumawat Blue Art Studio"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {isHindi ? 'व्हाट्सएप बिज़नेस नंबर' : 'WhatsApp Business Number'}
                  </label>
                  <input
                    type="tel"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="+91 9414012345"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {isHindi ? 'शहर' : 'City / Town'}
                  </label>
                  <div className="input-with-icon">
                    <MapPin size={17} className="input-icon" />
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Jaipur"
                      className="form-input icon-padded"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {isHindi ? 'राज्य' : 'State'}
                  </label>
                  <input
                    type="text"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="e.g. Rajasthan"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {isHindi ? 'शिल्प विशेषज्ञता (कॉमा से अलग करें)' : 'Craft Specializations (comma-separated)'}
                  </label>
                  <input
                    type="text"
                    value={craftTypes}
                    onChange={(e) => setCraftTypes(e.target.value)}
                    placeholder="Blue Pottery, Terracotta"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {isHindi ? 'अनुभव (वर्षों में)' : 'Years of Experience'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginTop: '14px' }}>
                <label className="form-label">
                  {isHindi ? 'शिल्पकार परिचय व परंपरा की कहानी' : 'Artisan Bio & Heritage Craft Story'}
                </label>
                <textarea
                  rows="3"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder={isHindi ? 'अपनी पारंपरिक कला और अनुभव के बारे में लिखें...' : 'Tell buyers about your traditional lineage and craft mastery...'}
                  className="form-textarea"
                />
              </div>
            </div>
          )}

          {/* Security / Password Card */}
          <div className="profile-card card">
            <div className="password-head-row">
              <div className="card-section-head" style={{ marginBottom: 0 }}>
                <Lock size={18} color="var(--color-primary)" />
                <h2 className="profile-card-heading">
                  {isHindi ? 'पासवर्ड सुरक्षा' : 'Password & Security'}
                </h2>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setChangePasswordOpen(!changePasswordOpen)}
              >
                {changePasswordOpen
                  ? isHindi ? 'बंद करें' : 'Cancel'
                  : isHindi ? 'पासवर्ड बदलें' : 'Change Password'}
              </button>
            </div>

            {changePasswordOpen && (
              <div className="profile-fields-grid" style={{ marginTop: '16px' }}>
                <div className="form-group">
                  <label className="form-label">
                    {isHindi ? 'वर्तमान पासवर्ड' : 'Current Password'}
                  </label>
                  <div className="input-with-icon">
                    <Lock size={17} className="input-icon" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••"
                      className="form-input icon-padded has-eye"
                    />
                    <button
                      type="button"
                      className="password-toggle-eye"
                      onClick={() => setShowPass(!showPass)}
                    >
                      {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {isHindi ? 'नया पासवर्ड (न्यूनतम 6 अक्षर)' : 'New Password (min 6 chars)'}
                  </label>
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {isHindi ? 'नया पासवर्ड दोहराएं' : 'Confirm New Password'}
                  </label>
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••"
                    className="form-input"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="profile-save-bar">
            <button
              type="submit"
              disabled={saving || uploadingAvatar}
              className="btn btn-primary btn-lg save-profile-btn"
            >
              {saving ? (
                <span>{isHindi ? 'सेव हो रहा है...' : 'Saving Changes...'}</span>
              ) : (
                <>
                  <Save size={18} />
                  <span>{isHindi ? 'प्रोफ़ाइल बदलाव सेव करें' : 'Save Profile Changes'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .manage-profile-page {
          background-color: var(--color-bg-main);
          min-height: 80vh;
          padding: var(--space-6) 0 calc(var(--height-bottom-nav) + var(--safe-bottom) + 40px);
        }
        .profile-container {
          max-width: 820px;
        }
        .profile-top-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: var(--space-4);
        }
        .role-pill-tag {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background-color: var(--color-primary-50);
          color: var(--color-primary);
          border: 1px solid rgba(140, 59, 36, 0.25);
          padding: 4px 12px;
          border-radius: var(--radius-full);
          font-size: 0.78rem;
          font-weight: 700;
        }
        .profile-page-header {
          margin-bottom: var(--space-6);
        }
        .profile-main-title {
          font-family: var(--font-heading);
          font-size: clamp(1.6rem, 3vw, 2.15rem);
          color: var(--color-text-main);
          margin-bottom: 4px;
        }
        .profile-main-sub {
          font-size: 0.88rem;
          color: var(--color-text-muted);
        }
        .profile-form-stack {
          display: flex;
          flex-direction: column;
          gap: var(--space-5);
        }
        .profile-card {
          background-color: var(--color-bg-card);
          padding: var(--space-5);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
        }
        @media (min-width: 640px) {
          .profile-card {
            padding: var(--space-6);
          }
        }
        .card-section-head {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: var(--space-4);
        }
        .profile-card-heading {
          font-family: var(--font-heading);
          font-size: 1.2rem;
          color: var(--color-text-main);
          margin: 0;
        }
        .avatar-editor-row {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: var(--space-4);
        }
        @media (min-width: 640px) {
          .avatar-editor-row {
            flex-direction: row;
            text-align: left;
          }
        }
        .avatar-preview-frame {
          width: 92px;
          height: 92px;
          border-radius: 50%;
          overflow: hidden;
          background: var(--color-primary);
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 3px solid var(--color-gold);
          flex-shrink: 0;
          box-shadow: var(--shadow-sm);
        }
        .avatar-preview-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .avatar-preview-letter {
          font-family: var(--font-heading);
          font-size: 2.2rem;
          font-weight: 700;
        }
        .avatar-editor-meta {
          flex: 1;
          min-width: 0;
        }
        .avatar-help-text {
          font-size: 0.82rem;
          color: var(--color-text-muted);
          margin: 4px 0 12px;
        }
        .avatar-action-btns {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          justify-content: center;
        }
        @media (min-width: 640px) {
          .avatar-action-btns {
            justify-content: flex-start;
          }
        }
        .remove-dp-btn {
          color: #D32F2F;
        }
        .profile-fields-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 14px;
        }
        @media (min-width: 640px) {
          .profile-fields-grid {
            grid-template-columns: 1fr 1fr;
          }
        }
        .password-head-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }
        .profile-save-bar {
          display: flex;
          justify-content: flex-end;
        }
        .save-profile-btn {
          width: 100%;
        }
        @media (min-width: 640px) {
          .save-profile-btn {
            width: auto;
            min-width: 240px;
          }
        }
      `}</style>
    </div>
  );
};

export default Profile;
