import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export const notFoundHandler = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || null;

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }

  if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyValue || {})[0] || 'record';
    message = `Duplicate value for ${duplicateField}.`;
  }

  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier format for ${err.path}.`;
  }

  // Never expose internal MongoDB or server error details for 5xx responses
  if (statusCode >= 500 && !err.isOperational) {
    console.error('Unhandled server error:', err);
    message = 'An unexpected server error occurred. Please try again later.';
  }

  const response = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  if (env.nodeEnv === 'development' && statusCode >= 500 && err.isOperational) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};
