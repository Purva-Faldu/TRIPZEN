'use strict';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const userModel = require('../models/user.model');
const { AppError } = require('../middleware/errorHandler');
const { generateRandomToken, sha256 } = require('../utils/crypto');
const { sendPasswordResetEmail } = require('./email.service');

function signTokens(user) {
  const payload = {
    sub: user.id,
    email: user.email,
    role: user.role || 'user',
    fullName: user.fullName || '',
  };
  const accessToken = jwt.sign(payload, env.jwtAccessSecret, {
    algorithm: 'HS256',
    expiresIn: env.jwtAccessExpiresIn,
  });
  const refreshToken = jwt.sign({ sub: user.id, type: 'refresh' }, env.jwtRefreshSecret, {
    algorithm: 'HS256',
    expiresIn: env.jwtRefreshExpiresIn,
  });
  return { accessToken, refreshToken };
}

function setAuthCookies(res, accessToken, refreshToken) {
  const csrfToken = generateRandomToken(24);
  res.cookie('tripzen_access', accessToken, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge: 15 * 60 * 1000,
    path: '/',
  });
  res.cookie('tripzen_refresh', refreshToken, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/api/auth',
  });
  // Readable by frontend JS strictly for double-submit CSRF header
  res.cookie('tripzen_csrf', csrfToken, {
    httpOnly: false,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
  return csrfToken;
}

function clearAuthCookies(res) {
  res.clearCookie('tripzen_access', { path: '/' });
  res.clearCookie('tripzen_refresh', { path: '/api/auth' });
  res.clearCookie('tripzen_csrf', { path: '/' });
}

function safeUser(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
  };
}

async function register({ fullName, email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const existing = await userModel.findByEmail(cleanEmail);
  if (existing) {
    throw new AppError(409, 'An account with this email already exists. Please sign in instead.', 'EMAIL_EXISTS');
  }
  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
  const user = await userModel.createUser({ fullName, email: cleanEmail, passwordHash });
  const tokens = signTokens(user);
  return { user: safeUser(user), ...tokens };
}

async function login({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const user = await userModel.findByEmail(cleanEmail);
  if (!user || !user.isActive) {
    throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }
  await userModel.touchLastLogin(user.id);
  const tokens = signTokens(user);
  return { user: safeUser(user), ...tokens };
}

async function refreshSession(refreshToken) {
  if (!refreshToken) {
    throw new AppError(401, 'Session refresh token missing.', 'REFRESH_MISSING');
  }
  try {
    const decoded = jwt.verify(refreshToken, env.jwtRefreshSecret, { algorithms: ['HS256'] });
    if (decoded.type !== 'refresh') {
      throw new AppError(401, 'Invalid refresh token.', 'REFRESH_INVALID');
    }
    const user = await userModel.findById(decoded.sub);
    if (!user || !user.isActive) {
      throw new AppError(401, 'Account not found or inactive.', 'AUTH_INVALID');
    }
    const tokens = signTokens(user);
    return { user: safeUser(user), ...tokens };
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(401, 'Session expired. Please sign in again.', 'REFRESH_EXPIRED');
  }
}

async function requestPasswordReset(email) {
  // Always return a generic message to avoid email enumeration
  const user = await userModel.findByEmail(email);
  if (user) {
    const rawToken = generateRandomToken(32);
    const tokenHash = sha256(rawToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await userModel.storeResetToken(user.id, tokenHash, expiresAt);
    const resetLink = `${env.frontendUrl.replace(/\/+$/, '')}/pages/auth.html?mode=reset&token=${rawToken}`;
    const emailResult = await sendPasswordResetEmail(user.email, resetLink);
    return { sent: true, devPreviewLink: !env.isProd && !emailResult.delivered ? resetLink : undefined };
  }
  return { sent: true };
}

async function resetPassword({ token, password }) {
  const tokenHash = sha256(token);
  const userId = await userModel.consumeResetToken(tokenHash);
  if (!userId) {
    throw new AppError(400, 'This password reset link is invalid or has expired.', 'RESET_TOKEN_INVALID');
  }
  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
  await userModel.updatePassword(userId, passwordHash);
  return { updated: true };
}

module.exports = {
  register,
  login,
  refreshSession,
  requestPasswordReset,
  resetPassword,
  setAuthCookies,
  clearAuthCookies,
  signTokens,
  safeUser,
};
