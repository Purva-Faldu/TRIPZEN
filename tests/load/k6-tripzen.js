/**
 * TRIPZEN k6 Load Testing Script
 * Staged concurrency ramp: 100 -> 250 -> 500 -> 750 virtual users.
 *
 * Run:
 *   k6 run --env BASE_URL=http://localhost:3000 tests/load/k6-tripzen.js
 *
 * Note: Do not claim 500+ concurrent user guarantees until this script is run
 * against a production-like PostgreSQL + Redis deployment and thresholds pass.
 */
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  stages: [
    { duration: '1m', target: 100 },
    { duration: '2m', target: 250 },
    { duration: '3m', target: 500 },
    { duration: '2m', target: 750 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.02'],     // <2% errors
    http_req_duration: ['p(95)<600'],   // 95% under 600ms
    http_req_duration: ['p(99)<1200'],  // 99% under 1.2s
  },
};

export default function () {
  // 1. Health check
  const health = http.get(`${BASE_URL}/api/health`);
  check(health, { 'health 200': (r) => r.status === 200 });

  // 2. Cached destination browsing
  const dests = http.get(`${BASE_URL}/api/destinations?featured=true&limit=6`);
  check(dests, { 'destinations 200': (r) => r.status === 200 });

  // 3. Trip itinerary generation
  const payload = JSON.stringify({
    budget: 15000,
    budgetBasis: 'total',
    destinationScope: 'domestic',
    destinationMode: 'open',
    categories: ['mountains', 'spiritual'],
    adults: 2,
    children: 0,
    groupType: 'couple',
    accommodationType: 'budget',
    roomType: 'double',
    foodPreference: 'vegetarian',
    diningStyles: ['local', 'budget'],
    transportModes: ['train'],
    preferredTransport: 'train',
    durationDays: 4,
    travelStyles: ['relaxed'],
  });
  const gen = http.post(`${BASE_URL}/api/trips/generate`, payload, {
    headers: { 'Content-Type': 'application/json' },
  });
  check(gen, { 'generate 200': (r) => r.status === 200 });

  sleep(1);
}
