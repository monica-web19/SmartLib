import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required. Please provide a valid Bearer token.');
  }

  const token = authHeader.split(' ')[1];
  if (!env.jwtSecret) {
    throw new ApiError(500, 'JWT_SECRET is not configured on the server.');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new ApiError(401, 'Invalid or expired authentication token.');
  }

  const user = await User.findById(decoded.id);
  if (!user || user.accountStatus === 'SUSPENDED') {
    throw new ApiError(401, 'User account not found or suspended.');
  }

  if (user.accountStatus === 'REJECTED') {
    throw new ApiError(403, 'Your account registration was rejected by the administrator.');
  }

  if ((user.role === 'LIBRARIAN' || user.role === 'ADMIN') && user.accountStatus !== 'ACTIVE') {
    throw new ApiError(403, 'Account is pending administrator approval.');
  }

  req.user = user;
  next();
});

export const authorize = (...roles) => (req, _res, next) => {
  const normalized = roles.map((r) => r.toUpperCase());
  if (!req.user || !normalized.includes(req.user.role)) {
    throw new ApiError(403, 'You do not have permission to perform this action.');
  }
  if ((req.user.role === 'LIBRARIAN' || req.user.role === 'ADMIN') && req.user.accountStatus !== 'ACTIVE') {
    throw new ApiError(403, 'Only approved accounts can perform this operation.');
  }
  next();
};
