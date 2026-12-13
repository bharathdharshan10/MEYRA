import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { setUnauthorizedHandler } from '../services/apiClient';
import { tokenStorage } from '../services/tokenStorage';
import { getTokenExpiry, isTokenExpired } from '../utils/jwt';

const AuthContext = createContext(null);

const EXPIRED_NOTICE = 'Your session has expired. Please log in again.';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => tokenStorage.get());
  // 'loading' while we validate a stored token, then 'authenticated' | 'unauthenticated'
  const [status, setStatus] = useState(() => (tokenStorage.get() ? 'loading' : 'unauthenticated'));
  const [authNotice, setAuthNotice] = useState('');

  const clearSession = useCallback((notice = '') => {
    tokenStorage.clear();
    setToken(null);
    setUser(null);
    setStatus('unauthenticated');
    setAuthNotice(notice);
  }, []);

  // Restore the session on first load.
  useEffect(() => {
    const stored = tokenStorage.get();
    if (!stored) {
      setStatus('unauthenticated');
      return undefined;
    }
    if (isTokenExpired(stored)) {
      clearSession(EXPIRED_NOTICE);
      return undefined;
    }

    let cancelled = false;
    authService
      .me()
      .then((me) => {
        if (cancelled) return;
        setUser(me);
        setStatus('authenticated');
      })
      .catch((err) => {
        if (cancelled) return;
        // A 401 is already handled by the global handler (session cleared).
        // For anything else (e.g. backend offline) keep the stored token so a
        // reload can recover, but don't let the user into the dashboard unverified.
        if (err.status !== 401) {
          setStatus('unauthenticated');
          setAuthNotice(err.message);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  // Any 401 from a protected request ends the session.
  useEffect(() => {
    setUnauthorizedHandler(() => clearSession(EXPIRED_NOTICE));
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  // Sign the user out at the moment the JWT expires.
  useEffect(() => {
    if (status !== 'authenticated' || !token) return undefined;
    const exp = getTokenExpiry(token);
    if (!exp) return undefined;

    const remaining = exp * 1000 - Date.now();
    if (remaining <= 0) {
      clearSession(EXPIRED_NOTICE);
      return undefined;
    }
    // setTimeout overflows above ~24.8 days
    const timer = setTimeout(() => clearSession(EXPIRED_NOTICE), Math.min(remaining, 2 ** 31 - 1));
    return () => clearTimeout(timer);
  }, [status, token, clearSession]);

  // Logging out in one tab logs out the others.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === tokenStorage.KEY && !event.newValue) clearSession('');
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [clearSession]);

  const finishLogin = useCallback(async (accessToken) => {
    tokenStorage.set(accessToken);
    try {
      // The 401 handler is skipped here: a failure should surface as a form error, not a "session expired" redirect.
      const me = await authService.me({ handleUnauthorized: false });
      setToken(accessToken);
      setUser(me);
      setAuthNotice('');
      setStatus('authenticated');
    } catch (err) {
      tokenStorage.clear();
      throw err;
    }
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      const { accessToken } = await authService.login({ email, password });
      await finishLogin(accessToken);
    },
    [finishLogin],
  );

  const register = useCallback(
    async ({ fullName, email, password }) => {
      const result = await authService.register({ fullName, email, password });
      // Some backends return a token on registration; otherwise sign in with the same credentials.
      if (result.accessToken) {
        await finishLogin(result.accessToken);
      } else {
        await login({ email, password });
      }
    },
    [finishLogin, login],
  );

  const logout = useCallback(() => clearSession(''), [clearSession]);
  const clearNotice = useCallback(() => setAuthNotice(''), []);

  const value = useMemo(
    () => ({
      user,
      token,
      status,
      isAuthenticated: status === 'authenticated',
      isLoading: status === 'loading',
      authNotice,
      clearNotice,
      login,
      register,
      logout,
    }),
    [user, token, status, authNotice, clearNotice, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
