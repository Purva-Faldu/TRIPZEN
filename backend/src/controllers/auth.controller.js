'use strict';

const authService = require('../services/auth.service');
const userModel = require('../models/user.model');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

const register = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.register(req.body);
  const csrfToken = authService.setAuthCookies(res, accessToken, refreshToken);
  res.status(201).json({
    success: true,
    message: 'Welcome to YatraSetu! Your account has been created.',
    data: { user, csrfToken },
  });
});

const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.login(req.body);
  const csrfToken = authService.setAuthCookies(res, accessToken, refreshToken);
  res.json({
    success: true,
    message: 'Signed in successfully.',
    data: { user, csrfToken },
  });
});

const logout = asyncHandler(async (_req, res) => {
  authService.clearAuthCookies(res);
  res.json({ success: true, message: 'Signed out safely.' });
});

const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.tripzen_refresh;
  const { user, accessToken, refreshToken } = await authService.refreshSession(token);
  const csrfToken = authService.setAuthCookies(res, accessToken, refreshToken);
  res.json({ success: true, data: { user, csrfToken } });
});

const session = asyncHandler(async (req, res) => {
  if (!req.user?.id) {
    return res.json({
      success: true,
      data: { authenticated: false, user: null, profile: null },
    });
  }
  const user = await userModel.findById(req.user.id);
  if (!user) {
    return res.json({
      success: true,
      data: { authenticated: false, user: null, profile: null },
    });
  }
  const profile = await userModel.getProfile(req.user.id);
  return res.json({
    success: true,
    data: { authenticated: true, user: authService.safeUser(user), profile },
  });
});

const me = asyncHandler(async (req, res) => {
  const user = await userModel.findById(req.user.id);
  if (!user) throw new AppError(404, 'Account not found.', 'USER_NOT_FOUND');
  const profile = await userModel.getProfile(req.user.id);
  res.json({
    success: true,
    data: { user: authService.safeUser(user), profile },
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const result = await userModel.updateProfile(req.user.id, req.body);
  res.json({
    success: true,
    message: 'Profile updated.',
    data: result,
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.requestPasswordReset(req.body.email);
  res.json({
    success: true,
    message: 'If an account matches that email, we have prepared a password reset link.',
    ...(result.devPreviewLink ? { devPreviewLink: result.devPreviewLink } : {}),
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body);
  res.json({
    success: true,
    message: 'Password updated successfully. You can now sign in with your new password.',
  });
});

module.exports = { register, login, logout, refresh, session, me, updateProfile, forgotPassword, resetPassword };
