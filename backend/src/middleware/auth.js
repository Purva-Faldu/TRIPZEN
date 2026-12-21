'use strict';

const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { AppError } = require('./errorHandler');

function extractToken(req) {
  const cookieToken = req.cookies?.tripzen_access;
  if (cookieToken) return cookieToken;

  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

function requireAuth(req, _res, next) {
  const token = extractToken(req);
  if (!token) {
    return next(new AppError(401, 'Please sign in to access this feature.', 'AUTH_REQUIRED'));
  }
  try {
    const decoded = jwt.verify(token, env.jwtAccessSecret, { algorithms: ['HS256'] });
    req.user = {
      id: decoded.sub,
      email: decoded.email,
      role: decoded.role || 'user',
      fullName: decoded.fullName || '',
    };
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError(401, 'Your session has expired. Please sign in again.', 'TOKEN_EXPIRED'));
    }
    return next(new AppError(401, 'Invalid authentication token.', 'TOKEN_INVALID'));
  }
}

function optionalAuth(req, _res, next) {
  const token = extractToken(req);
  if (!token) {
    req.user = null;
    return next();
  }
  try {
    const decoded = jwt.verify(token, env.jwtAccessSecret, { algorithms: ['HS256'] });
    req.user = {
      id: decoded.sub,
      email: decoded.email,
      role: decoded.role || 'user',
      fullName: decoded.fullName || '',
    };
  } catch (_) {
    req.user = null;
  }
  return next();
}

function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, 'Authentication required.', 'AUTH_REQUIRED'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError(403, 'You do not have permission to perform this action.', 'FORBIDDEN'));
    }
    return next();
  };
}

module.exports = { requireAuth, optionalAuth, requireRole, extractToken };
