import { API_BASE_URL } from '../config/env';
import { tokenStorage } from './tokenStorage';

export class ApiError extends Error {
  constructor(message, status = 0, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

// AuthContext registers a callback here so any 401 on a protected request
// clears the session and sends the user back to /login.
let unauthorizedHandler = null;
export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

const STATUS_FALLBACKS = {
  400: 'The request was not valid.',
  401: 'Your session is no longer valid.',
  403: 'You do not have permission to do that.',
  404: 'The requested resource was not found.',
  409: 'That already exists.',
  413: 'The file is too large.',
  422: 'Some of the details you entered are not valid.',
  429: 'Too many requests. Please wait a moment and try again.',
  500: 'The server ran into a problem. Please try again.',
  502: 'The server is unavailable. Please try again shortly.',
  503: 'The server is unavailable. Please try again shortly.',
};

/** Turns FastAPI error bodies ({detail: "..."} or {detail: [{loc, msg}]}) into one readable string. */
function extractMessage(data, status) {
  const detail = data?.detail ?? data?.message ?? data?.error;
  if (typeof detail === 'string' && detail.trim()) return detail;
  if (Array.isArray(detail) && detail.length) {
    return detail
      .map((item) => {
        if (typeof item === 'string') return item;
        const field = (item.loc || []).filter((p) => p !== 'body' && p !== 'query').join('.');
        return field ? `${field}: ${item.msg}` : item.msg;
      })
      .filter(Boolean)
      .join('. ');
  }
  return STATUS_FALLBACKS[status] || `Request failed (${status}).`;
}

/**
 * @param {string} path
 * @param {object} [options]
 * @param {string} [options.method]
 * @param {object} [options.body]            JSON body
 * @param {FormData} [options.formData]      multipart body (do not set Content-Type yourself)
 * @param {boolean} [options.auth=true]      attach the Bearer token
 * @param {boolean} [options.handleUnauthorized=true]  run the global 401 handler
 * @param {AbortSignal} [options.signal]
 */
export async function request(
  path,
  { method = 'GET', body, formData, auth = true, handleUnauthorized = true, signal } = {},
) {
  const headers = { Accept: 'application/json' };

  if (auth) {
    const token = tokenStorage.get();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let payload;
  if (formData) {
    payload = formData;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { method, headers, body: payload, signal });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new ApiError(
      `Can't reach the server at ${API_BASE_URL}. Check that the backend is running and that CORS allows this origin.`,
      0,
    );
  }

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    if (response.status === 401 && auth && handleUnauthorized && unauthorizedHandler) {
      unauthorizedHandler();
    }
    throw new ApiError(extractMessage(data, response.status), response.status, data);
  }

  return data;
}
