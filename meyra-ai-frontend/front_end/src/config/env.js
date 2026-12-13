// Public, non-secret configuration only. Never put passwords or API keys here:
// everything in a Vite build is readable by anyone who opens the site.
const raw = import.meta.env.VITE_API_BASE_URL ||
  'https://meyra-ky5n.onrender.com';

export const API_BASE_URL = raw.replace(/\/+$/, '');
