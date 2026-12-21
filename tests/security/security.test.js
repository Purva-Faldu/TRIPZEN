'use strict';

process.env.NODE_ENV = 'test';
process.env.DATA_STORE = 'memory';
process.env.REDIS_ENABLED = 'false';

const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const createApp = require('../../backend/src/app');

const app = createApp();

test('Protected routes reject unauthenticated access with 401', async () => {
  const res = await request(app).get('/api/trips');
  assert.equal(res.status, 401);
});

test('CSRF protection blocks cookie-authenticated POST without matching token', async () => {
  const agent = request.agent(app);
  await agent.post('/api/auth/register').send({
    fullName: 'CSRF Check',
    email: `csrf_${Date.now()}@tripzen.example`,
    password: 'Password123',
  });

  const blocked = await agent.post('/api/trips').send({
    budget: 15000,
    categories: ['beaches'],
  });
  assert.equal(blocked.status, 403);
  assert.equal(blocked.body.error.code, 'CSRF_INVALID');
});

test('Public config endpoint never exposes secret keys', async () => {
  const res = await request(app).get('/api/config/public');
  assert.equal(res.status, 200);
  const raw = JSON.stringify(res.body).toLowerCase();
  assert.ok(!raw.includes('jwt'));
  assert.ok(!raw.includes('password'));
  assert.ok(!raw.includes('openai'));
  assert.ok(!raw.includes('gemini_api_key'));
});

test('Malformed trip validation payload returns structured 400 error', async () => {
  const res = await request(app).post('/api/trips/generate').send({
    budget: -500,
    categories: [],
    durationDays: 99,
  });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});
