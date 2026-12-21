'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { recommendRestaurants, recommendHotels, compareTransportOptions } = require('../../backend/src/services/recommendation.service');
const { calculateBudgetBreakdown } = require('../../backend/src/services/budget.service');
const { DESTINATIONS } = require('../../backend/src/models/catalog.data');

const jaipur = DESTINATIONS.find((d) => d.slug === 'jaipur');

test('recommendRestaurants strictly enforces Jain dietary rules and marks data as sample', () => {
  const res = recommendRestaurants(jaipur, { foodPreference: 'jain', diningStyles: ['local', 'budget'] });
  assert.equal(res.dataSource, 'sample');
  assert.ok(res.recommendations.length >= 3);
  const allText = JSON.stringify(res.recommendations).toLowerCase();
  for (const forbidden of ['chicken', 'fish', 'beef', 'pork', 'mutton', 'egg', 'garlic', 'onion']) {
    assert.ok(!allText.includes(forbidden), `Found disallowed word "${forbidden}" in Jain menu`);
  }
});

test('recommendHotels clearly tags sample data and returns valid tiers', () => {
  const budget = calculateBudgetBreakdown({ budget: 15000, budgetBasis: 'total', adults: 2, children: 0, durationDays: 3, accommodationType: 'budget', roomType: 'double', preferredTransport: 'train' }, jaipur);
  const res = recommendHotels(jaipur, { accommodationType: 'budget' }, budget);
  assert.equal(res.dataSource, 'sample');
  assert.ok(res.disclaimer.toLowerCase().includes('sample'));
  assert.ok(res.recommendations.every((h) => h.dataSource === 'sample'));
});

test('compareTransportOptions labels fares as estimated and flags no live availability', () => {
  const res = compareTransportOptions(jaipur, { adults: 2, children: 0, preferredTransport: 'train' });
  assert.equal(res.dataSource, 'estimated');
  assert.ok(res.options.length >= 3);
  assert.ok(res.options.every((o) => o.liveAvailabilityAvailable === false));
});
