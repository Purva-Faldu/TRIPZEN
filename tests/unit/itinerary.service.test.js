'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { generateTripPlan } = require('../../backend/src/services/itinerary.service');

test('generateTripPlan adapts exact day count and preserves arrival/departure pacing', () => {
  const plan = generateTripPlan({
    budget: 15000,
    budgetBasis: 'total',
    destinationScope: 'domestic',
    destinationMode: 'specific',
    destinationSlug: 'rishikesh',
    categories: ['spiritual', 'mountains'],
    adults: 2,
    children: 0,
    groupType: 'couple',
    accommodationType: 'budget',
    roomType: 'double',
    foodPreference: 'vegetarian',
    diningStyles: ['local'],
    transportModes: ['train'],
    preferredTransport: 'train',
    durationDays: 4,
    travelStyles: ['relaxed'],
  });

  assert.equal(plan.itinerary.length, 4);
  assert.ok(plan.itinerary[0].activities.some((a) => a.activityType === 'checkin'));
  assert.ok(plan.itinerary[3].activities.some((a) => a.activityType === 'checkout'));
  // Relaxed middle days include explicit rest/leisure block
  assert.ok(plan.itinerary[1].activities.some((a) => a.activityType === 'leisure'));
  assert.equal(plan.budget.lineItems.length, 8);
});

test('generateTripPlan handles 1-day trip cleanly', () => {
  const plan = generateTripPlan({
    budget: 5000,
    budgetBasis: 'total',
    destinationScope: 'domestic',
    destinationMode: 'open',
    categories: ['historical'],
    adults: 1,
    children: 0,
    groupType: 'solo',
    accommodationType: 'hostel',
    roomType: 'single',
    foodPreference: 'jain',
    diningStyles: ['street_food', 'local'],
    transportModes: ['bus'],
    preferredTransport: 'bus',
    durationDays: 1,
    travelStyles: ['budget'],
  });

  assert.equal(plan.itinerary.length, 1);
  assert.ok(plan.itinerary[0].activities.length >= 4);
});
