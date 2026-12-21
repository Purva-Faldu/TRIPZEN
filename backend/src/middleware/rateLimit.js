'use strict';

const rateLimit = require('express-rate-limit');
const env = require('../config/env');

function makeLimiter(max, windowMs, message) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message,
        },
      });
    },
  });
}

const apiLimiter = makeLimiter(
  env.rateLimitMaxRequests,
  env.rateLimitWindowMs,
  'Too many requests from this client. Please wait a few minutes and try again.'
);

const authLimiter = makeLimiter(
  env.authRateLimitMax,
  15 * 60 * 1000,
  'Too many authentication attempts. Please try again after 15 minutes.'
);

const aiLimiter = makeLimiter(
  env.aiRateLimitMax,
  15 * 60 * 1000,
  'AI assistant limit reached for now. Please try again shortly.'
);

const tripGenerateLimiter = makeLimiter(
  60,
  15 * 60 * 1000,
  'Too many itinerary generations in a short time. Please wait a moment.'
);

module.exports = { apiLimiter, authLimiter, aiLimiter, tripGenerateLimiter };
