'use strict';

const express = require('express');
const healthCtrl = require('../controllers/health.controller');
const authCtrl = require('../controllers/auth.controller');
const destCtrl = require('../controllers/destination.controller');
const tripCtrl = require('../controllers/trip.controller');
const assistantCtrl = require('../controllers/assistant.controller');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { authLimiter, aiLimiter, tripGenerateLimiter } = require('../middleware/rateLimit');
const {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
} = require('../validators/auth.validator');
const { generateTripSchema, updateTripSchema, shareTripSchema } = require('../validators/trip.validator');
const { assistantChatSchema } = require('../validators/assistant.validator');

const router = express.Router();

// Health & safe public config
router.get('/health', healthCtrl.getHealth);
router.get('/config/public', healthCtrl.getPublicConfig);

// Auth routes
router.post('/auth/register', authLimiter, validate(registerSchema), authCtrl.register);
router.post('/auth/login', authLimiter, validate(loginSchema), authCtrl.login);
router.post('/auth/logout', authCtrl.logout);
router.post('/auth/refresh', authLimiter, authCtrl.refresh);
router.post('/auth/forgot-password', authLimiter, validate(forgotPasswordSchema), authCtrl.forgotPassword);
router.post('/auth/reset-password', authLimiter, validate(resetPasswordSchema), authCtrl.resetPassword);
router.get('/auth/session', optionalAuth, authCtrl.session);
router.get('/auth/me', requireAuth, authCtrl.me);
router.put('/auth/profile', requireAuth, validate(updateProfileSchema), authCtrl.updateProfile);

// Destinations & catalog routes (Redis-cached)
router.get('/categories', destCtrl.getCategories);
router.get('/destinations', optionalAuth, destCtrl.getDestinations);
router.get('/destinations/:slug', optionalAuth, destCtrl.getDestinationDetail);
router.post('/destinations/:slug/save', requireAuth, destCtrl.toggleSaveDestination);
router.get('/saved-destinations', requireAuth, destCtrl.getMySavedDestinations);
router.get('/testimonials', destCtrl.getTestimonials);

// Trip planner & dashboard routes (strictly require authentication to generate & save)
router.post('/trips/generate', requireAuth, tripGenerateLimiter, validate(generateTripSchema), tripCtrl.generateTrip);
router.post('/trips', requireAuth, validate(generateTripSchema), tripCtrl.saveTrip);
router.get('/trips', requireAuth, tripCtrl.listMyTrips);
router.get('/trips/:id', requireAuth, tripCtrl.getTripDetail);
router.patch('/trips/:id', requireAuth, validate(updateTripSchema), tripCtrl.updateTrip);
router.post('/trips/:id/regenerate', requireAuth, tripGenerateLimiter, tripCtrl.regenerateTrip);
router.delete('/trips/:id', requireAuth, tripCtrl.deleteTrip);
router.post('/trips/:id/share', requireAuth, validate(shareTripSchema), tripCtrl.shareTrip);
router.get('/shared/:token', tripCtrl.getSharedTrip);

// AI Travel Assistant (server-side API key or context-aware fallback)
router.post('/assistant/chat', aiLimiter, optionalAuth, validate(assistantChatSchema), assistantCtrl.chat);

module.exports = router;
