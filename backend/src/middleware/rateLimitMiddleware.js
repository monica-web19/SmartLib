import { ApiError } from '../utils/ApiError.js';

/**
 * Lightweight in-memory rate limiter for sensitive endpoints (e.g. auth).
 */
export const createRateLimiter = ({
  windowMs = 15 * 60 * 1000,
  maxRequests = 30,
  message = 'Too many requests. Please try again later.',
} = {}) => {
  const hits = new Map();

  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const record = hits.get(key);

    if (!record || now > record.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    record.count += 1;
    if (record.count > maxRequests) {
      const retryAfterSec = Math.ceil((record.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfterSec));
      return next(new ApiError(429, message));
    }

    return next();
  };
};
