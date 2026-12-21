'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateBudgetBreakdown, resolveTotalBudget, computeRoomsNeeded } = require('../../backend/src/services/budget.service');
const { DESTINATIONS } = require('../../backend/src/models/catalog.data');

test('resolveTotalBudget handles per_person and total basis accurately', () => {
  assert.equal(resolveTotalBudget(10000, 'total', 2), 10000);
  assert.equal(resolveTotalBudget(10000, 'per_person', 3), 30000);
});

test('computeRoomsNeeded scales rooms correctly', () => {
  assert.equal(computeRoomsNeeded(1, 0, 'single'), 1);
  assert.equal(computeRoomsNeeded(2, 0, 'double'), 1);
  assert.equal(computeRoomsNeeded(4, 0, 'multiple'), 2);
});

test('calculateBudgetBreakdown returns all 8 categories and never silently hides shortfalls', () => {
  const manali = DESTINATIONS.find((d) => d.slug === 'manali');
  const result = calculateBudgetBreakdown(
    {
      budget: 15000,
      budgetBasis: 'total',
      adults: 2,
      children: 0,
      durationDays: 4,
      accommodationType: 'budget',
      roomType: 'double',
      diningStyles: ['local', 'budget'],
      preferredTransport: 'train',
      travelStyles: ['relaxed'],
    },
    manali
  );

  assert.equal(result.lineItems.length, 8);
  const categories = result.lineItems.map((i) => i.category);
  assert.deepEqual(categories, [
    'transportation',
    'accommodation',
    'food',
    'sightseeing',
    'activities',
    'local_transport',
    'shopping',
    'emergency_buffer',
  ]);
  const sum = result.lineItems.reduce((s, i) => s + i.amountInr, 0);
  assert.equal(sum, result.estimatedTotalInr);
  assert.equal(result.isSufficient, result.estimatedTotalInr <= result.totalBudgetInr);
});

test('calculateBudgetBreakdown flags insufficient budget and proposes alternatives', () => {
  const dubai = DESTINATIONS.find((d) => d.slug === 'dubai');
  const result = calculateBudgetBreakdown(
    {
      budget: 15000,
      budgetBasis: 'total',
      adults: 2,
      children: 0,
      durationDays: 5,
      accommodationType: 'luxury',
      roomType: 'double',
      diningStyles: ['premium'],
      preferredTransport: 'flight',
      travelStyles: ['luxury'],
    },
    dubai
  );

  assert.equal(result.isSufficient, false);
  assert.ok(result.shortfallInr > 0);
  assert.equal(result.remainingBudgetInr, 0);
  assert.ok(result.alternatives.length > 0);
});
