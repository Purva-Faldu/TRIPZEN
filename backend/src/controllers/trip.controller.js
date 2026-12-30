'use strict';

const env = require('../config/env');
const { generateTripPlan } = require('../services/itinerary.service');
const { recommendHotels, recommendRestaurants, compareTransportOptions } = require('../services/recommendation.service');
const { calculateBudgetBreakdown } = require('../services/budget.service');
const destModel = require('../models/destination.model');
const tripModel = require('../models/trip.model');
const { generateRandomToken } = require('../utils/crypto');
const { generateTripSchema } = require('../validators/trip.validator');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

function enrichTrip(trip) {
  if (!trip) return null;
  if (trip.hotels && trip.restaurants && trip.transport) return trip;
  const dest = destModel.getDestinationBySlug(trip.destination?.slug) || destModel.listDestinations({ limit: 1 }).items[0];
  if (!dest) return trip;
  const fullDest = destModel.getDestinationBySlug(dest.slug) || dest;
  const budget = trip.budget?.lineItems?.length ? trip.budget : calculateBudgetBreakdown(trip.preferences, fullDest);
  return {
    ...trip,
    budget,
    hotels: trip.hotels || recommendHotels(fullDest, trip.preferences, budget),
    restaurants: trip.restaurants || recommendRestaurants(fullDest, trip.preferences),
    transport: trip.transport || compareTransportOptions(fullDest, trip.preferences),
  };
}

// Public endpoint: users can generate a complete trip plan without forced registration!
const generateTrip = asyncHandler(async (req, res) => {
  const plan = generateTripPlan(req.body);
  res.json({
    success: true,
    message: plan.budget.isSufficient
      ? 'Your personalized YatraSetu itinerary is ready.'
      : 'Itinerary generated with budget warnings and cost-saving alternatives.',
    data: plan,
  });
});

// Save a generated trip to the authenticated user's account
const saveTrip = asyncHandler(async (req, res) => {
  const plan = generateTripPlan(req.body);
  const saved = await tripModel.createTrip(req.user.id, plan);
  res.status(201).json({
    success: true,
    message: 'Trip saved to your dashboard.',
    data: saved,
  });
});

// Regenerate an existing saved trip (or preview a regenerated one) with updated params
const regenerateTrip = asyncHandler(async (req, res) => {
  const existing = await tripModel.getTripById(req.params.id);
  if (!existing || existing.userId !== req.user.id) {
    throw new AppError(404, 'Saved trip not found.', 'TRIP_NOT_FOUND');
  }
  const mergedRaw = {
    ...existing.preferences,
    destinationSlug: req.body.destinationSlug || existing.destination.slug,
    destinationMode: 'specific',
    ...req.body,
  };
  const parsed = generateTripSchema.safeParse(mergedRaw);
  if (!parsed.success) {
    throw new AppError(
      400,
      'Invalid trip update parameters.',
      'VALIDATION_ERROR',
      parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
    );
  }
  const plan = generateTripPlan(parsed.data);
  await tripModel.deleteTrip(existing.id, req.user.id);
  const saved = await tripModel.createTrip(req.user.id, plan);
  res.json({
    success: true,
    message: 'Trip regenerated and updated.',
    data: saved,
  });
});

const listMyTrips = asyncHandler(async (req, res) => {
  const trips = await tripModel.listUserTrips(req.user.id);
  res.json({ success: true, data: trips });
});

const getTripDetail = asyncHandler(async (req, res) => {
  const trip = await tripModel.getTripById(req.params.id);
  if (!trip || trip.userId !== req.user.id) {
    throw new AppError(404, 'Trip not found.', 'TRIP_NOT_FOUND');
  }
  res.json({ success: true, data: enrichTrip(trip) });
});

const updateTrip = asyncHandler(async (req, res) => {
  const updated = await tripModel.updateTripMeta(req.params.id, req.user.id, req.body);
  if (!updated) throw new AppError(404, 'Trip not found.', 'TRIP_NOT_FOUND');
  res.json({ success: true, message: 'Trip updated.', data: updated });
});

const deleteTrip = asyncHandler(async (req, res) => {
  const ok = await tripModel.deleteTrip(req.params.id, req.user.id);
  if (!ok) throw new AppError(404, 'Trip not found.', 'TRIP_NOT_FOUND');
  res.json({ success: true, message: 'Trip deleted.' });
});

const shareTrip = asyncHandler(async (req, res) => {
  const trip = await tripModel.getTripById(req.params.id);
  if (!trip || trip.userId !== req.user.id) {
    throw new AppError(404, 'Trip not found.', 'TRIP_NOT_FOUND');
  }
  const shareToken = generateRandomToken(24);
  const expiresInDays = req.body.expiresInDays || 30;
  const expiresAt = new Date(Date.now() + expiresInDays * 86400000);
  await tripModel.createShareLink(trip.id, req.user.id, shareToken, expiresAt);
  const shareUrl = `${env.frontendUrl.replace(/\/+$/, '')}/pages/shared.html?token=${shareToken}`;
  res.status(201).json({
    success: true,
    message: 'Secure share link created.',
    data: { shareToken, shareUrl, expiresAt: expiresAt.toISOString() },
  });
});

const getSharedTrip = asyncHandler(async (req, res) => {
  const token = String(req.params.token || '');
  if (token.length < 20) throw new AppError(400, 'Invalid share link.', 'INVALID_SHARE_TOKEN');
  const result = await tripModel.getSharedTrip(token);
  if (!result) throw new AppError(404, 'This shared trip link is invalid, revoked, or expired.', 'SHARE_NOT_FOUND');
  res.json({
    success: true,
    data: {
      trip: enrichTrip(result.trip),
      viewCount: result.viewCount,
      expiresAt: result.expiresAt,
    },
  });
});

module.exports = {
  generateTrip,
  saveTrip,
  regenerateTrip,
  listMyTrips,
  getTripDetail,
  updateTrip,
  deleteTrip,
  shareTrip,
  getSharedTrip,
};
