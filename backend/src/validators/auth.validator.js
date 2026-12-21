'use strict';

const { z } = require('zod');

const passwordRule = z
  .string()
  .min(8, 'Password must be at least 8 characters long.')
  .max(128, 'Password is too long.')
  .regex(/[A-Za-z]/, 'Password must include at least one letter.')
  .regex(/[0-9]/, 'Password must include at least one number.');

const registerSchema = z.object({
  fullName: z.string().min(2, 'Please enter your full name.').max(120),
  email: z.string().email('Please enter a valid email address.').max(255).toLowerCase(),
  password: passwordRule,
});

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address.').max(255).toLowerCase(),
  password: z.string().min(1, 'Please enter your password.').max(128),
});

const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address.').max(255).toLowerCase(),
});

const resetPasswordSchema = z.object({
  token: z.string().min(20, 'Invalid reset token.').max(256),
  password: passwordRule,
});

const updateProfileSchema = z.object({
  fullName: z.string().min(2).max(120).optional(),
  phone: z.string().max(30).optional().nullable(),
  homeCity: z.string().max(100).optional().nullable(),
  homeCountry: z.string().max(100).optional().nullable(),
  preferredCurrency: z.enum(['INR', 'USD', 'EUR', 'GBP']).optional(),
  defaultFoodPreference: z
    .enum(['vegetarian', 'pure_veg', 'jain', 'non_veg', 'vegan', 'no_preference'])
    .optional(),
  defaultTravelStyle: z.enum(['relaxed', 'adventure', 'balanced', 'luxury', 'budget']).optional(),
  defaultBudgetTier: z.enum(['budget', 'standard', 'premium', 'luxury']).optional(),
  bio: z.string().max(400).optional().nullable(),
});

module.exports = {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
};
