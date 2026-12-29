/**
 * TRIPZEN Public Frontend Configuration
 * No API keys or secrets are ever placed in frontend JavaScript.
 */
const isLocalOrSameOrigin =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname.endsWith('.onrender.com'));

export const APP_CONFIG = {
  brandName: 'TRIPZEN',
  tagline: 'Your Journey. Your Budget. Your Perfect Plan.',
  apiBaseUrl: isLocalOrSameOrigin ? '/api' : 'https://tripzen-vsut.onrender.com/api',
  currencySymbol: '₹',
  defaultTimeoutMs: 15000,
};
