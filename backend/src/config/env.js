'use strict';

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

// Generate ephemeral dev secrets only outside production so local dev starts safely.
const crypto = require('crypto');
const devFallbackAccess = crypto.createHash('sha256').update('tripzen-dev-access').digest('hex');
const devFallbackRefresh = crypto.createHash('sha256').update('tripzen-dev-refresh').digest('hex');

const env = {
  nodeEnv,
  isProd,
  port: Number(process.env.PORT || 3000),
  appUrl: process.env.APP_URL || 'http://localhost:3000',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  trustProxy: Number(process.env.TRUST_PROXY || 1),
  dataStore: (process.env.DATA_STORE || 'postgres').toLowerCase(),

  // MongoDB
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tripzen',

  // PostgreSQL
  databaseUrl: process.env.DATABASE_URL || '',
  pgHost: process.env.PG_HOST || 'localhost',
  pgPort: Number(process.env.PG_PORT || 5432),
  pgDatabase: process.env.PG_DATABASE || 'tripzen',
  pgUser: process.env.PG_USER || 'tripzen_user',
  pgPassword: process.env.PG_PASSWORD || '',
  pgSsl: process.env.PG_SSL === 'true',
  pgPoolMin: Number(process.env.PG_POOL_MIN || 2),
  pgPoolMax: Number(process.env.PG_POOL_MAX || 20),
  pgIdleTimeoutMs: Number(process.env.PG_IDLE_TIMEOUT_MS || 30000),
  pgConnectionTimeoutMs: Number(process.env.PG_CONNECTION_TIMEOUT_MS || 5000),

  // Redis
  redisEnabled: process.env.REDIS_ENABLED !== 'false',
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  redisTtlSeconds: Number(process.env.REDIS_TTL_SECONDS || 300),

  // Auth & Security
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || (isProd ? '' : devFallbackAccess),
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || (isProd ? '' : devFallbackRefresh),
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  cookieSecret: process.env.COOKIE_SECRET || (isProd ? '' : 'tripzen-dev-cookie-secret'),
  cookieSecure: process.env.COOKIE_SECURE === 'true' || isProd,
  cookieSameSite: process.env.COOKIE_SAME_SITE || 'lax',
  bcryptRounds: Math.min(Math.max(Number(process.env.BCRYPT_ROUNDS || 12), 10), 14),

  // Rate limits
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
  rateLimitMaxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS || 300),
  authRateLimitMax: Number(process.env.AUTH_RATE_LIMIT_MAX || 20),
  aiRateLimitMax: Number(process.env.AI_RATE_LIMIT_MAX || 30),

  // Email
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpSecure: process.env.SMTP_SECURE === 'true',
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  emailFrom: process.env.EMAIL_FROM || 'no-reply@tripzen.example',

  // AI Travel Assistant (Server-side only)
  aiProvider: (process.env.AI_PROVIDER || 'none').toLowerCase(),
  aiApiKey: process.env.AI_API_KEY || '',
  aiModel: process.env.AI_MODEL || 'gpt-4o-mini',
  aiBaseUrl: process.env.AI_BASE_URL || 'https://api.openai.com/v1',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.0-flash',

  // Optional external providers
  googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '',
  hotelApiProvider: (process.env.HOTEL_API_PROVIDER || 'none').toLowerCase(),
  hotelApiKey: process.env.HOTEL_API_KEY || '',
  transportApiProvider: (process.env.TRANSPORT_API_PROVIDER || 'none').toLowerCase(),
  transportApiKey: process.env.TRANSPORT_API_KEY || '',

  logLevel: (process.env.LOG_LEVEL || 'info').toLowerCase(),
};

if (isProd) {
  const missing = [];
  if (!env.jwtAccessSecret || env.jwtAccessSecret.length < 32) missing.push('JWT_ACCESS_SECRET');
  if (!env.jwtRefreshSecret || env.jwtRefreshSecret.length < 32) missing.push('JWT_REFRESH_SECRET');
  if (env.dataStore === 'postgres' && !env.databaseUrl && !env.pgPassword) missing.push('DATABASE_URL or PG_PASSWORD');
  if (missing.length > 0) {
    throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);
  }
}

module.exports = env;
