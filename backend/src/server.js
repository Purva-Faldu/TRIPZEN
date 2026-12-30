'use strict';

const env = require('./config/env');
const logger = require('./config/logger');
const { connectRedis, closeRedis } = require('./config/redis');
const { closeDb } = require('./config/db');
const createApp = require('./app');

async function start() {
  await connectRedis();
  const app = createApp();

  const server = app.listen(env.port, () => {
    logger.info('YatraSetu server listening', {
      port: env.port,
      nodeEnv: env.nodeEnv,
      dataStore: env.dataStore,
      url: `http://localhost:${env.port}`,
    });
  });

  // Tune keep-alive timeouts for reverse proxy compatibility (Nginx/ALB)
  server.keepAliveTimeout = 65000;
  server.headersTimeout = 66000;

  let shuttingDown = false;
  async function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info(`Received ${signal}; shutting down gracefully`);
    server.close(async () => {
      await Promise.allSettled([closeRedis(), closeDb()]);
      logger.info('YatraSetu shutdown complete');
      process.exit(0);
    });
    setTimeout(() => {
      logger.warn('Forcing shutdown after timeout');
      process.exit(1);
    }, 10000).unref();
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start().catch((err) => {
  logger.error('Fatal startup error', { error: err.message });
  process.exit(1);
});
