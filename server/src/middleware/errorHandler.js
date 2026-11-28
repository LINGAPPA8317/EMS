import { env } from '../config/env.js';
import { sendError } from '../utils/apiResponse.js';

/**
 * Custom operational error class with an HTTP status code.
 */
export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Handles requests to undefined API routes.
 */
export const notFoundHandler = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

/**
 * Centralized Express error-handling middleware.
 * Normalizes Mongoose errors and never leaks stack traces in production.
 */
export const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let isOperational = Boolean(err.isOperational);

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
    isOperational = true;
  }

  // Mongoose duplicate unique key
  if (err.code === 11000) {
    const duplicateField = Object.keys(err.keyValue || {})[0] || 'field';
    statusCode = 409;
    message = `A record with that ${duplicateField} already exists.`;
    isOperational = true;
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(', ');
    isOperational = true;
  }

  if (!isOperational && env.nodeEnv !== 'development') {
    message = 'Internal Server Error';
  }

  if (env.nodeEnv === 'development') {
    console.error(`[Error] ${statusCode} - ${message}`);
  }

  return sendError(res, {
    statusCode,
    message,
    errors: env.nodeEnv === 'development' && !isOperational ? { stack: err.stack } : null,
  });
};
