import { request } from './apiClient';
import { ENDPOINTS } from './endpoints';

function normalizeUser(data) {
  const u = data?.user ?? data ?? {};
  return {
    id: u.id ?? u.user_id ?? null,
    email: u.email ?? '',
    fullName: u.full_name ?? u.fullName ?? u.name ?? u.username ?? '',
  };
}

function readToken(data) {
  return data?.access_token ?? data?.token ?? data?.accessToken ?? null;
}

export const authService = {
  /**
   * POST /api/auth/register  { full_name, email, password }
   * Returns { accessToken | null, user | null } — some backends return a token on
   * registration, others only the created user; AuthContext handles both.
   */
  async register({ fullName, email, password }) {
    const data = await request(ENDPOINTS.auth.register, {
      method: 'POST',
      auth: false,
      body: { full_name: fullName, email, password },
    });
    return { accessToken: readToken(data), user: data?.user || data?.email ? normalizeUser(data) : null };
  },

  /**
   * POST /api/auth/login  { email, password }  ->  { access_token, token_type }
   * If your FastAPI route uses OAuth2PasswordRequestForm instead of JSON, change this
   * call to send a URL-encoded form with `username` (the email) and `password`.
   */
  async login({ email, password }) {
    const data = await request(ENDPOINTS.auth.login, {
      method: 'POST',
      auth: false,
      body: { email, password },
    });
    const accessToken = readToken(data);
    if (!accessToken) {
      throw new Error('The server did not return an access token.');
    }
    return { accessToken };
  },

  /** GET /api/auth/me  (Authorization: Bearer <token>) */
  async me({ handleUnauthorized = true } = {}) {
    const data = await request(ENDPOINTS.auth.me, { handleUnauthorized });
    return normalizeUser(data);
  },
};
