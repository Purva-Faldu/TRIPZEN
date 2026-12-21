'use strict';

process.env.NODE_ENV = 'test';
process.env.DATA_STORE = 'memory';
process.env.REDIS_ENABLED = 'false';

const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const createApp = require('../../backend/src/app');

const app = createApp();

test('GET /api/health returns healthy status', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.status, 'ok');
});

test('POST /api/trips/generate works without authentication', async () => {
  const res = await request(app).post('/api/trips/generate').send({
    budget: 15000,
    budgetBasis: 'total',
    destinationScope: 'domestic',
    destinationMode: 'specific',
    destinationSlug: 'manali',
    categories: ['mountains'],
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
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.itinerary.length, 4);
  assert.equal(res.body.data.budget.lineItems.length, 8);
});

test('Full auth -> save trip -> share -> delete flow', async () => {
  const agent = request.agent(app);
  const email = `tester_${Date.now()}@tripzen.example`;

  const reg = await agent.post('/api/auth/register').send({
    fullName: 'Tripzen Tester',
    email,
    password: 'Password123',
  });
  assert.equal(reg.status, 201);
  const csrfToken = reg.body.data.csrfToken;
  assert.ok(csrfToken);

  const saved = await agent
    .post('/api/trips')
    .set('X-CSRF-Token', csrfToken)
    .send({
      budget: 20000,
      budgetBasis: 'total',
      destinationScope: 'domestic',
      destinationMode: 'specific',
      destinationSlug: 'jaipur',
      categories: ['historical'],
      adults: 2,
      children: 0,
      groupType: 'couple',
      accommodationType: 'standard',
      roomType: 'double',
      foodPreference: 'jain',
      diningStyles: ['local'],
      transportModes: ['train'],
      preferredTransport: 'train',
      durationDays: 3,
      travelStyles: ['balanced'],
    });
  assert.equal(saved.status, 201);
  const tripId = saved.body.data.id;

  const share = await agent
    .post(`/api/trips/${tripId}/share`)
    .set('X-CSRF-Token', csrfToken)
    .send({ expiresInDays: 7 });
  assert.equal(share.status, 201);
  const token = share.body.data.shareToken;

  const pubView = await request(app).get(`/api/shared/${token}`);
  assert.equal(pubView.status, 200);
  assert.equal(pubView.body.data.trip.destination.slug, 'jaipur');

  const del = await agent.delete(`/api/trips/${tripId}`).set('X-CSRF-Token', csrfToken);
  assert.equal(del.status, 200);
});
