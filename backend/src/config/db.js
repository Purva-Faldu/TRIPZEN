'use strict';

const { Pool } = require('pg');
const env = require('./env');
const logger = require('./logger');

let pool = null;

function getPool() {
  if (env.dataStore === 'memory') return null;
  if (!pool) {
    const config = env.databaseUrl
      ? {
          connectionString: env.databaseUrl,
          ssl: env.pgSsl ? { rejectUnauthorized: false } : false,
        }
      : {
          host: env.pgHost,
          port: env.pgPort,
          database: env.pgDatabase,
          user: env.pgUser,
          password: env.pgPassword,
          ssl: env.pgSsl ? { rejectUnauthorized: false } : false,
        };

    pool = new Pool({
      ...config,
      min: env.pgPoolMin,
      max: env.pgPoolMax,
      idleTimeoutMillis: env.pgIdleTimeoutMs,
      connectionTimeoutMillis: env.pgConnectionTimeoutMs,
    });

    pool.on('error', (err) => {
      logger.error('PostgreSQL pool idle client error', { error: err.message });
    });
  }
  return pool;
}

async function query(text, params = []) {
  const activePool = getPool();
  if (!activePool) {
    throw new Error('PostgreSQL pool is unavailable when DATA_STORE=memory');
  }
  const start = Date.now();
  const result = await activePool.query(text, params);
  const durationMs = Date.now() - start;
  if (durationMs > 250) {
    logger.warn('Slow PostgreSQL query detected', { durationMs, query: text.slice(0, 120) });
  }
  return result;
}

async function withTransaction(fn) {
  const activePool = getPool();
  if (!activePool) {
    throw new Error('PostgreSQL pool is unavailable when DATA_STORE=memory');
  }
  const client = await activePool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

async function checkDbHealth() {
  if (env.dataStore === 'memory') {
    return { status: 'disabled', mode: 'memory', message: 'Running in configured in-memory demo mode' };
  }
  try {
    const start = Date.now();
    await query('SELECT 1 AS ok');
    const activePool = getPool();
    return {
      status: 'up',
      mode: 'postgres',
      latencyMs: Date.now() - start,
      pool: {
        total: activePool.totalCount,
        idle: activePool.idleCount,
        waiting: activePool.waitingCount,
      },
    };
  } catch (err) {
    return { status: 'down', mode: 'postgres', error: err.message };
  }
}

async function closeDb() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

module.exports = { getPool, query, withTransaction, checkDbHealth, closeDb };
