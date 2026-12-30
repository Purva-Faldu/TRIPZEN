'use strict';

const os = require('os');
const env = require('../config/env');
const { checkDbHealth } = require('../config/db');
const { checkRedisHealth } = require('../config/redis');

async function getHealth(_req, res) {
  const [database, redis] = await Promise.all([checkDbHealth(), checkRedisHealth()]);
  const mem = process.memoryUsage();
  const isHealthy = database.status !== 'down';

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    status: isHealthy ? 'ok' : 'degraded',
    service: 'YatraSetu API',
    version: '1.0.0',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    dependencies: {
      database,
      redis,
      aiAssistant: env.aiProvider !== 'none' && Boolean(env.aiApiKey || env.geminiApiKey) ? env.aiProvider : 'fallback',
      hotelApi: env.hotelApiProvider !== 'none' && Boolean(env.hotelApiKey) ? 'configured' : 'sample_mode',
      transportApi: env.transportApiProvider !== 'none' && Boolean(env.transportApiKey) ? 'configured' : 'estimated_mode',
    },
    system: {
      rssMb: Math.round(mem.rss / 1024 / 1024),
      heapUsedMb: Math.round(mem.heapUsed / 1024 / 1024),
      loadAvg: os.loadavg(),
    },
  });
}

function getPublicConfig(_req, res) {
  // Strictly non-secret public configuration only!
  res.json({
    success: true,
    data: {
      brandName: 'YatraSetu',
      tagline: 'Your Journey. Your Budget. Your Perfect Plan.',
      currency: 'INR',
      mapsProvider: env.googleMapsApiKey ? 'google' : 'leaflet',
      googleMapsApiKey: env.googleMapsApiKey || null,
      liveHotelApiEnabled: env.hotelApiProvider !== 'none' && Boolean(env.hotelApiKey),
      liveTransportApiEnabled: env.transportApiProvider !== 'none' && Boolean(env.transportApiKey),
      aiAssistantMode: env.aiProvider !== 'none' && Boolean(env.aiApiKey || env.geminiApiKey) ? 'live' : 'smart_fallback',
    },
  });
}

module.exports = { getHealth, getPublicConfig };
