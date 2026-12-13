// The JWT access token is kept in localStorage so a refresh keeps the user signed in.
// Trade-off: any XSS bug could read it. If your backend can set an httpOnly cookie
// instead, switch to that and delete this file.
const KEY = 'meyra-access-token';

export const tokenStorage = {
  KEY,
  get() {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    try {
      localStorage.setItem(KEY, token);
    } catch {
      /* storage unavailable (private mode) */
    }
  },
  clear() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  },
};
