import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/api.js';
import { useTheme } from './ThemeContext.jsx';
import { cleanLegacyStorage, createFreshUserProgress, saveUserProgress, PROGRESS_UPDATE_EVENT } from '../utils/gameProgression.js';

const TOKEN_STORAGE_KEY = 'sparkomind_token';

export const hasValidSession = () => {
  if (typeof window === 'undefined') return false;
  const tabActive = sessionStorage.getItem('sparkomind_active_session') === 'true' ||
                    sessionStorage.getItem('sparkomind_session_active') === 'true';
  const rememberMe = localStorage.getItem('sparkomind_remember_me') === 'true' ||
                     localStorage.getItem('sparkomind_remember_session') === 'true';
  return tabActive || rememberMe;
};

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      if (!hasValidSession()) return null;
      const stored = localStorage.getItem('sparkomind_user') || localStorage.getItem('user');
      if (!stored) return null;
      const parsed = JSON.parse(stored);
      if (parsed && (parsed.avatar === 'spark-brain-default' || !parsed.avatar || String(parsed.avatar).startsWith('spark-'))) {
        parsed.avatar = '🚀';
        try { localStorage.setItem('sparkomind_user', JSON.stringify(parsed)); } catch {}
      }
      return parsed;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    try {
      if (!hasValidSession()) return null;
      return localStorage.getItem(TOKEN_STORAGE_KEY) || localStorage.getItem('token');
    } catch {
      return null;
    }
  });

  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { setDemographic } = useTheme();

  // Validate or restore user session on mount
  useEffect(() => {
    let isMounted = true;

    const checkSession = async () => {
      try {
        if (!hasValidSession()) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          localStorage.removeItem('sparkomind_token');
          localStorage.removeItem('token');
          localStorage.removeItem('sparkomind_user');
          localStorage.removeItem('user');
          sessionStorage.removeItem('sparkomind_active_session');
          sessionStorage.removeItem('sparkomind_session_active');
          sessionStorage.removeItem('sparkomind_auth_timestamp');

          if (isMounted) {
            setUser(null);
            setToken(null);
            setProgress(null);
            setLoading(false);
          }
          return;
        }

        sessionStorage.setItem('sparkomind_active_session', 'true');
        sessionStorage.setItem('sparkomind_session_active', 'true');
        sessionStorage.setItem('sparkomind_auth_timestamp', String(Date.now()));

        const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY) || localStorage.getItem('token');
        const storedUser = localStorage.getItem('sparkomind_user') || localStorage.getItem('user');

        if (!storedUser) {
          if (isMounted) {
            setUser(null);
            setToken(null);
            setProgress(null);
            setLoading(false);
          }
          return;
        }

        let parsedUser = null;
        try {
          parsedUser = JSON.parse(storedUser);
          if (isMounted) {
            setUser(parsedUser);
            setToken(storedToken || 'authenticated');
          }
        } catch {
          // Handled below
        }

        // Fast-path: if authenticated within the last 5 minutes, use cached profile and sync in background
        const lastAuthTime = parseInt(sessionStorage.getItem('sparkomind_auth_timestamp'), 10) || 0;
        const isFresh = Date.now() - lastAuthTime < 5 * 60 * 1000;

        if (isFresh && parsedUser) {
          if (isMounted) setLoading(false);
          authApi.getMe().then((res) => {
            if (isMounted && res.success && res.data?.user) {
              setUser((prev) => ({ ...prev, ...res.data.user }));
            }
          }).catch(() => {});
          return;
        }

        // Verify with backend
        try {
          const res = await authApi.getMe();
          if (isMounted && res.success && res.data?.user) {
            const merged = { ...parsedUser, ...res.data.user };
            if (!merged.avatar || merged.avatar === 'spark-brain-default' || String(merged.avatar).startsWith('spark-')) {
              merged.avatar = '🚀';
            }
            setUser(merged);
            setProgress(res.data.progress);
            if (res.data.token) {
              setToken(res.data.token);
              localStorage.setItem(TOKEN_STORAGE_KEY, res.data.token);
            }
            localStorage.setItem('sparkomind_user', JSON.stringify(merged));

            const activeZone = localStorage.getItem('sparkomind_active_zone');
            if (activeZone) {
              setDemographic(activeZone);
            } else if (merged.demographic) {
              setDemographic(merged.demographic);
            }
          }
        } catch (apiErr) {
          if (apiErr.statusCode === 401 && isMounted) {
            setUser(null);
            setToken(null);
            setProgress(null);
            localStorage.removeItem(TOKEN_STORAGE_KEY);
            localStorage.removeItem('sparkomind_token');
            localStorage.removeItem('token');
            localStorage.removeItem('sparkomind_user');
            localStorage.removeItem('user');
            sessionStorage.removeItem('sparkomind_active_session');
            sessionStorage.removeItem('sparkomind_session_active');
          }
        }
      } catch {
        const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY) || localStorage.getItem('token');
        const storedUser = localStorage.getItem('sparkomind_user') || localStorage.getItem('user');
        if (storedToken && storedUser && isMounted && hasValidSession()) {
          try {
            setUser(JSON.parse(storedUser));
            setToken(storedToken);
          } catch {}
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    checkSession();
    return () => { isMounted = false; };
  }, []);

  // Listen for live profile updates from other components
  useEffect(() => {
    const handleProfileUpdate = (e) => {
      if (e.detail) {
        setUser((prev) => ({ ...prev, ...e.detail }));
      }
    };
    window.addEventListener('sparkomind-profile-updated', handleProfileUpdate);
    return () => {
      window.removeEventListener('sparkomind-profile-updated', handleProfileUpdate);
    };
  }, []);

  const updateUserDemographic = async (newDemographic) => {
    if (!['kids', 'adults', 'seniors'].includes(newDemographic)) return;
    setDemographic(newDemographic);
    localStorage.setItem('sparkomind_active_zone', newDemographic);
    localStorage.setItem('sparkomind_demographic', newDemographic);

    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, demographic: newDemographic };
      localStorage.setItem('sparkomind_user', JSON.stringify(updated));
      return updated;
    });

    try {
      if (authApi.updateProfile) {
        await authApi.updateProfile({ demographic: newDemographic });
      }
    } catch {
      // Fire-and-forget background update
    }
  };

  const login = async (credentials) => {
    setError(null);
    try {
      const res = await authApi.login(credentials);
      if (res.success && res.data?.user) {
        setUser(res.data.user);
        setProgress(res.data.progress);
        const authToken = res.data.token || 'authenticated';
        setToken(authToken);
        localStorage.setItem(TOKEN_STORAGE_KEY, authToken);
        localStorage.setItem('sparkomind_user', JSON.stringify(res.data.user));

        sessionStorage.setItem('sparkomind_active_session', 'true');
        sessionStorage.setItem('sparkomind_session_active', 'true');
        sessionStorage.setItem('sparkomind_auth_timestamp', String(Date.now()));

        if (credentials?.rememberMe) {
          localStorage.setItem('sparkomind_remember_me', 'true');
          localStorage.setItem('sparkomind_remember_session', 'true');
          localStorage.setItem('sparkomind_remembered_email', credentials.email || credentials.emailOrUsername || res.data.user.email);
        } else {
          localStorage.removeItem('sparkomind_remember_me');
          localStorage.removeItem('sparkomind_remember_session');
          localStorage.removeItem('sparkomind_remembered_email');
        }

        cleanLegacyStorage();

        if (res.data.user.demographic) {
          setDemographic(res.data.user.demographic);
        }
        window.dispatchEvent(new CustomEvent(PROGRESS_UPDATE_EVENT, { detail: { authChange: true } }));
        window.dispatchEvent(new CustomEvent('sparkomind-profile-updated'));
        return { success: true, user: res.data.user };
      }
      return { success: false, message: res.message || 'Login failed.', statusCode: res.statusCode || 400 };
    } catch (err) {
      const msg = err.message || 'Login failed. Please check your credentials.';
      setError(msg);
      return { success: false, message: msg, statusCode: err.statusCode || 500 };
    }
  };

  const register = async (userData) => {
    setError(null);
    try {
      const res = await authApi.register(userData);
      if (res.success && res.data?.user) {
        setUser(res.data.user);
        setProgress(res.data.progress);
        const authToken = res.data.token || 'authenticated';
        setToken(authToken);
        localStorage.setItem(TOKEN_STORAGE_KEY, authToken);
        localStorage.setItem('sparkomind_user', JSON.stringify(res.data.user));

        sessionStorage.setItem('sparkomind_active_session', 'true');
        sessionStorage.setItem('sparkomind_session_active', 'true');
        sessionStorage.setItem('sparkomind_auth_timestamp', String(Date.now()));
        localStorage.removeItem('sparkomind_remember_me');
        localStorage.removeItem('sparkomind_remember_session');
        cleanLegacyStorage();

        if (res.data.user.email) {
          const fresh = createFreshUserProgress();
          saveUserProgress(fresh, res.data.user.email);
        }

        if (res.data.user.demographic) {
          setDemographic(res.data.user.demographic);
        }
        window.dispatchEvent(new CustomEvent(PROGRESS_UPDATE_EVENT, { detail: { authChange: true } }));
        window.dispatchEvent(new CustomEvent('sparkomind-profile-updated'));
        return { success: true, user: res.data.user };
      }
      return { success: false, message: res.message || 'Registration failed.', statusCode: res.statusCode || 400 };
    } catch (err) {
      const msg = err.message || 'Registration failed.';
      setError(msg);
      return { success: false, message: msg, statusCode: err.statusCode || 500 };
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore network errors during logout
    } finally {
      setUser(null);
      setToken(null);
      setProgress(null);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem('sparkomind_token');
      localStorage.removeItem('token');
      localStorage.removeItem('sparkomind_user');
      localStorage.removeItem('user');
      localStorage.removeItem('sparkomind_remember_me');
      localStorage.removeItem('sparkomind_remember_session');
      localStorage.removeItem('sparkomind_remembered_email');
      sessionStorage.removeItem('sparkomind_active_session');
      sessionStorage.removeItem('sparkomind_session_active');
      sessionStorage.removeItem('sparkomind_auth_timestamp');
      cleanLegacyStorage();
      window.dispatchEvent(new CustomEvent(PROGRESS_UPDATE_EVENT, { detail: { authChange: true } }));
      window.dispatchEvent(new CustomEvent('sparkomind-profile-updated'));
    }
  };

  const updateProfileProgress = (newProgress) => {
    setProgress((prev) => ({ ...prev, ...newProgress }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        token,
        setToken,
        progress,
        loading,
        error,
        login,
        register,
        logout,
        updateUserDemographic,
        updateProfileProgress,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
