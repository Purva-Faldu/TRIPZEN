'use strict';

const helmet = require('helmet');
const cors = require('cors');
const crypto = require('crypto');
const env = require('../config/env');

function requestIdMiddleware(req, res, next) {
  const id = req.headers['x-request-id'] || crypto.randomUUID();
  req.requestId = String(id).slice(0, 64);
  res.setHeader('X-Request-Id', req.requestId);
  next();
}

function buildHelmet() {
  return helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", 'https://unpkg.com', 'https://maps.googleapis.com', 'https://cdnjs.cloudflare.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://unpkg.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://images.unsplash.com', 'https://upload.wikimedia.org', 'https://thumb.wikimedia.org', 'https://*.tile.openstreetmap.org', 'https://maps.gstatic.com', 'https://maps.googleapis.com'],
        connectSrc: ["'self'", 'https://maps.googleapis.com'],
        frameAncestors: ["'none'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false,
    hsts: env.isProd ? { maxAge: 31536000, includeSubDomains: true } : false,
  });
}

function buildCors() {
  const extraFrontendOrigins = String(env.frontendUrl || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const allowedOrigins = new Set([
    ...extraFrontendOrigins,
    env.appUrl,
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:5500',
    'http://127.0.0.1:5500',
  ]);
  return cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin) || (!env.isProd && origin.startsWith('http://localhost:'))) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Request-Id'],
  });
}

// Double-submit cookie CSRF protection for state-changing requests authenticated via cookies
function csrfProtection(req, res, next) {
  const method = req.method.toUpperCase();
  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) return next();

  // Only enforce when a session cookie is present (Bearer/anonymous API calls bypass)
  const hasAuthCookie = Boolean(req.cookies?.tripzen_access);
  if (!hasAuthCookie) return next();

  // Allow auth endpoints that issue cookies fresh
  if (req.path === '/auth/login' || req.path === '/auth/register' || req.path === '/auth/forgot-password' || req.path === '/auth/reset-password') {
    return next();
  }

  const cookieToken = req.cookies?.tripzen_csrf;
  const headerToken = req.headers['x-csrf-token'];
  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return res.status(403).json({
      success: false,
      error: {
        code: 'CSRF_INVALID',
        message: 'Security validation failed (invalid or missing CSRF token). Please refresh and try again.',
      },
    });
  }
  return next();
}

// Recursively strip dangerous control chars and neutralize script-like strings in plain text inputs
function sanitizeValue(val) {
  if (typeof val === 'string') {
    return val
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
      .replace(/<\s*script[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, '')
      .trim();
  }
  if (Array.isArray(val)) return val.map(sanitizeValue);
  if (val && typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = sanitizeValue(v);
    }
    return out;
  }
  return val;
}

function sanitizeInput(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeValue(req.query);
  }
  next();
}

module.exports = { requestIdMiddleware, buildHelmet, buildCors, csrfProtection, sanitizeInput };
