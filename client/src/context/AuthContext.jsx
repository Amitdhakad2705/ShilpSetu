import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { INITIAL_ARTISANS } from '../data/mockData';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [artisanProfile, setArtisanProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearLocalSession = () => {
    localStorage.removeItem('shilpsetu_token');
    localStorage.removeItem('shilpsetu_user');
    localStorage.removeItem('shilpsetu_artisan');
    setUser(null);
    setArtisanProfile(null);
  };

  // Sync session state when any API call encounters an expired/invalid 401 token
  useEffect(() => {
    const handleAuthExpired = () => {
      clearLocalSession();
    };
    window.addEventListener('shilpsetu:auth-expired', handleAuthExpired);
    return () => window.removeEventListener('shilpsetu:auth-expired', handleAuthExpired);
  }, []);

  // Initialize auth state from local storage or verify with backend
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('shilpsetu_token');
      const savedUser = localStorage.getItem('shilpsetu_user');

      if (!token) {
        setLoading(false);
        return;
      }

      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          setUser(parsed);
          const savedArtisan = localStorage.getItem('shilpsetu_artisan');
          if (savedArtisan) setArtisanProfile(JSON.parse(savedArtisan));
        } catch (e) {
          console.error(e);
        }
      }

      // Verify token with backend
      try {
        const res = await api.get('/auth/me');
        if (res && res.success) {
          setUser(res.user);
          localStorage.setItem('shilpsetu_user', JSON.stringify(res.user));
          if (res.artisanProfile) {
            setArtisanProfile(res.artisanProfile);
            localStorage.setItem('shilpsetu_artisan', JSON.stringify(res.artisanProfile));
          } else {
            setArtisanProfile(null);
            localStorage.removeItem('shilpsetu_artisan');
          }
        }
      } catch (err) {
        if (err?.status === 401 || err?.status === 403 || token.startsWith('google_oauth_token_')) {
          clearLocalSession();
          console.warn('[Auth] Cleared expired or invalid session token.');
        } else {
          // Only retain offline demo session if backend server is unreachable
          console.warn('[Auth] Server unreachable; retaining offline demo session if available.');
        }
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email, password, demoRole = null) => {
    try {
      const payload = demoRole ? { email, password, demoRole } : { email, password };
      const res = await api.post('/auth/login', payload);
      if (res && res.success) {
        localStorage.setItem('shilpsetu_token', res.token);
        localStorage.setItem('shilpsetu_user', JSON.stringify(res.user));
        setUser(res.user);

        // If artisan, fetch their profile; otherwise clear any stale artisan state
        if (res.user.role === 'artisan') {
          try {
            const profileRes = await api.get('/artisans/me');
            if (profileRes.success) {
              setArtisanProfile(profileRes.profile);
              localStorage.setItem('shilpsetu_artisan', JSON.stringify(profileRes.profile));
            }
          } catch {
            // Artisan profile fallback
          }
        } else {
          setArtisanProfile(null);
          localStorage.removeItem('shilpsetu_artisan');
        }
        return { success: true, user: res.user };
      }
      throw new Error(res?.message || 'Login failed');
    } catch (err) {
      // Offline Demo Fallback only in dev when backend server is unreachable
      if (import.meta.env.DEV && !err.status) {
        return mockLogin(email);
      }
      throw err;
    }
  };

  const adminLogin = async (email, password, passcode) => {
    try {
      const res = await api.post('/auth/admin-login', { email, password, passcode });
      if (res && res.success) {
        localStorage.setItem('shilpsetu_token', res.token);
        localStorage.setItem('shilpsetu_user', JSON.stringify(res.user));
        localStorage.removeItem('shilpsetu_artisan');
        setArtisanProfile(null);
        setUser(res.user);
        return { success: true, user: res.user };
      }
      throw new Error(res?.message || 'Admin login failed');
    } catch (err) {
      if (
        import.meta.env.DEV &&
        !err.status &&
        passcode.trim() === 'SHILP-ADMIN-SECURE-2026'
      ) {
        return mockLogin(email);
      }
      throw err;
    }
  };

  // Mock login for seamless testing when backend is not active
  const mockLogin = (email) => {
    let mockUser;
    let mockProfile = null;

    if (email.includes('admin')) {
      mockUser = {
        id: 'admin_1',
        name: 'Platform Administrator',
        email: 'admin@shilpsetu.in',
        role: 'admin',
        accountStatus: 'active',
      };
    } else if (email.includes('artisan') || email.includes('ramprasad')) {
      mockUser = {
        id: 'artisan_1',
        name: 'Ramprasad Kumawat',
        email: 'ramprasad.artisan@shilpsetu.in',
        role: 'artisan',
        accountStatus: 'active',
        phone: '+91 9414012345',
      };
      mockProfile = INITIAL_ARTISANS[0];
    } else {
      mockUser = {
        id: 'customer_1',
        name: 'Ananya Verma',
        email: email || 'ananya.verma@gmail.com',
        role: 'customer',
        accountStatus: 'active',
        phone: '+91 9988776655',
      };
    }

    localStorage.setItem('shilpsetu_token', 'mock_jwt_token_demo_mode');
    localStorage.setItem('shilpsetu_user', JSON.stringify(mockUser));
    setUser(mockUser);

    if (mockProfile) {
      setArtisanProfile(mockProfile);
      localStorage.setItem('shilpsetu_artisan', JSON.stringify(mockProfile));
    } else {
      setArtisanProfile(null);
      localStorage.removeItem('shilpsetu_artisan');
    }

    return { success: true, user: mockUser };
  };

  const register = async (formData) => {
    try {
      const res = await api.post('/auth/register', formData);
      if (res && res.success) {
        localStorage.setItem('shilpsetu_token', res.token);
        localStorage.setItem('shilpsetu_user', JSON.stringify(res.user));
        setUser(res.user);
        return { success: true, user: res.user };
      }
      throw new Error(res?.message || 'Registration failed');
    } catch (err) {
      if (import.meta.env.DEV && !err.status) {
        return mockLogin(formData.email);
      }
      throw err;
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem('shilpsetu_token');
      localStorage.removeItem('shilpsetu_user');
      localStorage.removeItem('shilpsetu_artisan');
      setUser(null);
      setArtisanProfile(null);
    }
  };

  const updateProfile = (updatedUser, updatedProfile) => {
    if (updatedUser) {
      setUser(updatedUser);
      localStorage.setItem('shilpsetu_user', JSON.stringify(updatedUser));
    }
    if (updatedProfile) {
      setArtisanProfile(updatedProfile);
      localStorage.setItem('shilpsetu_artisan', JSON.stringify(updatedProfile));
    }
  };
  // Google Sign-In backed by /api/v1/auth/google (falls back to offline demo only in dev if server unreachable)
  const loginWithGoogle = async (googleData) => {
    try {
      const res = await api.post('/auth/google', googleData);
      if (res && res.success) {
        localStorage.setItem('shilpsetu_token', res.token);
        localStorage.setItem('shilpsetu_user', JSON.stringify(res.user));
        localStorage.removeItem('shilpsetu_artisan');
        setArtisanProfile(null);
        setUser(res.user);
        return { success: true, user: res.user };
      }
      throw new Error(res?.message || 'Google sign in failed');
    } catch (err) {
      if (import.meta.env.DEV && !err.status) {
        return mockLogin(googleData.email || 'ananya.verma@gmail.com');
      }
      throw err;
    }
  };

  const confirmPasswordReset = async ({ email, otp, newPassword }) => {
    const res = await api.post('/auth/reset-password', { email, otp, newPassword });
    if (res && res.success && res.token && res.user) {
      localStorage.setItem('shilpsetu_token', res.token);
      localStorage.setItem('shilpsetu_user', JSON.stringify(res.user));
      localStorage.removeItem('shilpsetu_artisan');
      setArtisanProfile(null);
      setUser(res.user);
    }
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        artisanProfile,
        loading,
        login,
        adminLogin,
        register,
        logout,
        mockLogin,
        updateProfile,
        loginWithGoogle,
        confirmPasswordReset,
        isAuthenticated: !!user,
        isCustomer: user?.role === 'customer',
        isArtisan: user?.role === 'artisan',
        isAdmin: user?.role === 'admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export default AuthContext;
