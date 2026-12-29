'use strict';

const path = require('path');
const express = require('express');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const env = require('./config/env');
const logger = require('./config/logger');
const {
  requestIdMiddleware,
  buildHelmet,
  buildCors,
  csrfProtection,
  sanitizeInput,
} = require('./middleware/security');
const { apiLimiter } = require('./middleware/rateLimit');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const apiRoutes = require('./routes');

function createApp() {
  const app = express();

  app.set('trust proxy', env.trustProxy);
  app.disable('x-powered-by');

  app.use(requestIdMiddleware);
  app.use(buildHelmet());
  app.use(buildCors());
  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '512kb' }));
  app.use(cookieParser(env.cookieSecret));
  app.use(sanitizeInput);

  // Minimal structured access log
  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      if (req.originalUrl.startsWith('/api/')) {
        logger.info('HTTP request', {
          requestId: req.requestId,
          method: req.method,
          path: req.originalUrl,
          status: res.statusCode,
          durationMs: Date.now() - start,
        });
      }
    });
    next();
  });

  // API Routes
  app.use('/api', apiLimiter, csrfProtection, apiRoutes);

  // Serve static frontend files cleanly (with caching headers for images/assets)
  const frontendDir = path.resolve(__dirname, '../../frontend');
  app.use('/assets', express.static(path.join(frontendDir, 'assets'), { maxAge: '7d', etag: true }));
  app.use('/css', express.static(path.join(frontendDir, 'css'), { maxAge: env.isProd ? '1d' : '5m', etag: true }));
  app.use('/js', express.static(path.join(frontendDir, 'js'), { maxAge: env.isProd ? '1d' : '5m', etag: true }));
  app.use(express.static(frontendDir, { maxAge: env.isProd ? '1h' : 0, etag: true }));

  // Handle unmatched /api routes as JSON 404
  app.use('/api', notFoundHandler);

  // Fallback for unknown frontend routes -> landing page
  app.get('*', (_req, res) => {
    res.sendFile(path.join(frontendDir, 'index.html'));
  });

  app.use(errorHandler);
  return app;
}

module.exports = createApp;
