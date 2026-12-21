'use strict';

const { z } = require('zod');

const categoryEnum = z.enum([
  'beaches', 'mountains', 'forests', 'historical', 'deserts', 'adventure',
  'spiritual', 'wildlife', 'lakes', 'romantic', 'city', 'cultural', 'snow', 'islands',
]);

const accommodationEnum = z.enum([
  'budget', 'standard', 'premium', 'luxury', 'hostel', 'resort', 'homestay', 'camping',
]);

const foodEnum = z.enum([
  'vegetarian', 'pure_veg', 'jain', 'non_veg', 'vegan', 'no_preference',
]);

const diningStyleEnum = z.enum([
  'street_food', 'local', 'budget', 'premium', 'hotel_meals',
]);

const transportEnum = z.enum([
  'bus', 'train', 'flight', 'private_car', 'rental_car', 'bike', 'self_drive', 'public_transport',
]);

const travelStyleEnum = z.enum([
  'relaxed', 'adventure', 'balanced', 'luxury', 'budget',
  'photography', 'shopping', 'nightlife', 'local_culture', 'less_crowded',
]);

const generateTripSchema = z.object({
  budget: z.number().int().min(1000, 'Minimum budget is ₹1,000.').max(5000000, 'Maximum budget is ₹50,00,000.'),
  budgetBasis: z.enum(['per_person', 'total']).default('total'),
  destinationScope: z.enum(['domestic', 'international']).default('domestic'),
  destinationMode: z.enum(['specific', 'open']).default('open'),
  destinationSlug: z.string().max(100).optional().nullable(),
  destinationQuery: z.string().max(140).optional().nullable(),
  categories: z.array(categoryEnum).min(1, 'Select at least one travel experience category.').max(14),
  adults: z.number().int().min(1, 'At least 1 adult is required.').max(20).default(2),
  children: z.number().int().min(0).max(20).default(0),
  groupType: z.enum(['solo', 'couple', 'family', 'friends', 'group']).default('couple'),
  startDate: z.string().max(20).optional().nullable(),
  endDate: z.string().max(20).optional().nullable(),
  accommodationType: accommodationEnum.default('budget'),
  roomType: z.enum(['single', 'double', 'multiple']).default('double'),
  foodPreference: foodEnum.default('vegetarian'),
  diningStyles: z.array(diningStyleEnum).min(1).max(5).default(['local', 'budget']),
  transportModes: z.array(transportEnum).min(1).max(8).default(['train']),
  preferredTransport: transportEnum.default('train'),
  durationDays: z.number().int().min(1, 'Duration must be at least 1 day.').max(30, 'Maximum duration is 30 days.').default(4),
  travelStyles: z.array(travelStyleEnum).max(10).default(['balanced']),
  title: z.string().max(200).optional(),
  originCity: z.string().max(100).optional(),
});

const updateTripSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  status: z.enum(['draft', 'planned', 'completed', 'archived']).optional(),
  summaryNote: z.string().max(1000).optional().nullable(),
});

const shareTripSchema = z.object({
  expiresInDays: z.number().int().min(1).max(90).default(30),
});

module.exports = {
  generateTripSchema,
  updateTripSchema,
  shareTripSchema,
  categoryEnum,
  accommodationEnum,
  foodEnum,
  transportEnum,
};
