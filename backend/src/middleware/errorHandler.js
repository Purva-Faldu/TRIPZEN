'use strict';

const logger = require('../config/logger');
const env = require('../config/env');

class AppError extends Error {
  constructor(statusCode, message, code = 'ERROR', details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function notFoundHandler(req, res, _next) {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route not found: ${req.method} ${req.originalUrl}`,
    },
  });
}

function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || (err.name === 'ZodError' ? 400 : 500);
  const isOperational = Boolean(err.isOperational) || statusCode < 500;

  if (!isOperational) {
    logger.error('Unhandled server error', {
      requestId: req.requestId,
      method: req.method,
      path: req.originalUrl,
      error: err.message,
      stack: env.isProd ? undefined : err.stack,
    });
  } else {
    logger.warn('Request error', {
      requestId: req.requestId,
      statusCode,
      code: err.code || 'REQUEST_ERROR',
      message: err.message,
      path: req.originalUrl,
    });
  }

  const payload = {
    success: false,
    error: {
      code: err.code || (statusCode === 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR'),
      message: isOperational ? err.message : 'An unexpected server error occurred. Please try again later.',
    },
  };

  if (err.details) payload.error.details = err.details;
  if (req.requestId) payload.requestId = req.requestId;

  res.status(statusCode).json(payload);
}

module.exports = { AppError, asyncHandler, notFoundHandler, errorHandler };
