'use strict';

const { createClient } = require('redis');
const env = require('./env');
const logger = require('./logger');

let client = null;
let ready = false;

// Small bounded in-process fallback cache when Redis is offline/disabled
const localCache = new Map();
const MAX_LOCAL_ENTRIES = 500;

function localGet(key) {
  const item = localCache.get(key);
  if (!item) return null;
  if (Date.now() > item.expiresAt) {
    localCache.delete(key);
    return null;
  }
  // Refresh LRU recency in O(1)
  localCache.delete(key);
  localCache.set(key, item);
  return item.value;
}

function localSet(key, value, ttlSeconds) {
  if (localCache.size >= MAX_LOCAL_ENTRIES) {
    const firstKey = localCache.keys().next().value;
    if (firstKey) localCache.delete(firstKey);
  }
  localCache.set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}

async function connectRedis() {
  if (!env.redisEnabled) {
    logger.info('Redis disabled via config; using bounded in-process cache fallback');
    return null;
  }
  if (client) return client;

  client = createClient({
    url: env.redisUrl,
    socket: {
      reconnectStrategy: (retries) => {
        if (retries > 5) return false;
        return Math.min(retries * 200, 2000);
      },
    },
  });

  client.on('ready', () => {
    ready = true;
    logger.info('Redis connection ready');
  });

  client.on('error', (err) => {
    ready = false;
    logger.warn('Redis unavailable, falling back to local cache', { error: err.message });
  });

  try {
    await client.connect();
  } catch (err) {
    ready = false;
    logger.warn('Initial Redis connection failed; continuing with fallback cache', { error: err.message });
  }
  return client;
}

async function cacheGet(key) {
  try {
    if (ready && client) {
      const raw = await client.get(key);
      return raw ? JSON.parse(raw) : null;
    }
  } catch (err) {
    logger.warn('Redis get failed', { key, error: err.message });
  }
  return localGet(key);
}

async function cacheSet(key, value, ttlSeconds = env.redisTtlSeconds) {
  try {
    if (ready && client) {
      await client.setEx(key, ttlSeconds, JSON.stringify(value));
      return;
    }
  } catch (err) {
    logger.warn('Redis set failed', { key, error: err.message });
  }
  localSet(key, value, ttlSeconds);
}

async function cacheDel(key) {
  localCache.delete(key);
  try {
    if (ready && client) {
      await client.del(key);
    }
  } catch (err) {
    logger.warn('Redis del failed', { key, error: err.message });
  }
}

async function checkRedisHealth() {
  if (!env.redisEnabled) {
    return { status: 'disabled', fallback: 'in-process' };
  }
  if (!ready || !client) {
    return { status: 'degraded', fallback: 'in-process' };
  }
  try {
    const start = Date.now();
    await client.ping();
    return { status: 'up', latencyMs: Date.now() - start };
  } catch (err) {
    return { status: 'down', fallback: 'in-process', error: err.message };
  }
}

async function closeRedis() {
  if (client) {
    try {
      await client.quit();
    } catch (_) {
      // ignore during shutdown
    }
    client = null;
    ready = false;
  }
}

module.exports = { connectRedis, cacheGet, cacheSet, cacheDel, checkRedisHealth, closeRedis };
