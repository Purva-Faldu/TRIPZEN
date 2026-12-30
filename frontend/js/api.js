/**
 * YatraSetu Fetch API Client
 * Uses HttpOnly cookies for JWT authentication + double-submit CSRF header.
 * Never stores tokens or secrets in localStorage.
 */
import { APP_CONFIG } from './config.js';
import { getCookie } from './utils.js';

export class ApiError extends Error {
  constructor(status, message, code = 'API_ERROR', details = null) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

let refreshPromise = null;

async function refreshSessionOnce() {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const res = await fetch(`${APP_CONFIG.apiBaseUrl}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });
      return res.ok;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

async function request(path, options = {}, _retried = false) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs || APP_CONFIG.defaultTimeoutMs);

  const method = (options.method || 'GET').toUpperCase();
  const headers = {
    Accept: 'application/json',
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  };

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrf = getCookie('tripzen_csrf');
    if (csrf) headers['X-CSRF-Token'] = csrf;
  }

  try {
    const res = await fetch(`${APP_CONFIG.apiBaseUrl}${path}`, {
      method,
      headers,
      credentials: 'include',
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    const contentType = res.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await res.json() : null;

    if (
      res.status === 401 &&
      !_retried &&
      !path.startsWith('/auth/login') &&
      !path.startsWith('/auth/register') &&
      !path.startsWith('/auth/refresh') &&
      !path.startsWith('/auth/logout')
    ) {
      const refreshed = await refreshSessionOnce();
      if (refreshed) {
        return request(path, options, true);
      }
    }

    if (!res.ok) {
      throw new ApiError(
        res.status,
        data?.error?.message || `Request failed (${res.status})`,
        data?.error?.code || 'REQUEST_FAILED',
        data?.error?.details || null
      );
    }

    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new ApiError(408, 'Request timed out. Please try again.', 'TIMEOUT');
    }
    if (err instanceof ApiError) throw err;
    throw new ApiError(0, 'Unable to reach YatraSetu server right now.', 'NETWORK_ERROR');
  } finally {
    clearTimeout(timeout);
  }
}

export const api = {
  get: (path) => request(path, { method: 'GET' }),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  del: (path) => request(path, { method: 'DELETE' }),
};
