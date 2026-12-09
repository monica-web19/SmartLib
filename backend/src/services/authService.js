import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

const signToken = (user) => {
  if (!env.jwtSecret) {
    throw new ApiError(500, 'JWT_SECRET is not configured on the server.');
  }
  return jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
};

export const registerStudent = async (payload) => {
  const existingEmail = await User.findOne({ email: payload.email.toLowerCase() });
  if (existingEmail) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const existingStudentId = await User.findOne({ studentId: payload.studentId.toUpperCase() });
  if (existingStudentId) {
    throw new ApiError(409, 'This Student ID is already registered.');
  }

  const passwordHash = await User.hashPassword(payload.password);

  const user = await User.create({
    fullName: payload.fullName,
    email: payload.email,
    passwordHash,
    role: 'STUDENT',
    studentId: payload.studentId.toUpperCase(),
    department: payload.department,
    academicYear: payload.academicYear || '1st Year',
    contactNumber: payload.contactNumber || '',
    accountStatus: 'ACTIVE',
  });

  const token = signToken(user);
  return { user, token };
};

export const registerLibrarianRequest = async (payload) => {
  const existingEmail = await User.findOne({ email: payload.email.toLowerCase() });
  if (existingEmail) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const existingEmpId = await User.findOne({ employeeId: payload.employeeId.toUpperCase() });
  if (existingEmpId) {
    throw new ApiError(409, 'This Employee ID is already registered.');
  }

  const passwordHash = await User.hashPassword(payload.password);

  // New librarian accounts remain PENDING until approved by an authorized administrator.
  const user = await User.create({
    fullName: payload.fullName,
    email: payload.email,
    passwordHash,
    role: 'LIBRARIAN',
    employeeId: payload.employeeId.toUpperCase(),
    department: 'Library Administration',
    contactNumber: payload.contactNumber,
    accountStatus: 'PENDING',
  });

  return { user };
};

export const loginUser = async (payload, expectedRole = null) => {
  const user = await User.findOne({ email: payload.email.toLowerCase() }).select('+passwordHash');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (expectedRole) {
    const allowedRoles =
      expectedRole.toUpperCase() === 'LIBRARIAN'
        ? ['LIBRARIAN', 'ADMIN']
        : [expectedRole.toUpperCase()];

    if (!allowedRoles.includes(user.role)) {
      throw new ApiError(403, `This login endpoint is restricted to ${expectedRole} accounts.`);
    }
  }

  if (user.accountStatus === 'SUSPENDED') {
    throw new ApiError(403, 'Your account has been suspended. Contact an administrator.');
  }

  if (user.accountStatus === 'REJECTED') {
    throw new ApiError(403, 'Your registration request was rejected by an administrator.');
  }

  const providedId = payload.identifier || payload.studentId || payload.employeeId;
  if (providedId) {
    const expectedId =
      user.role === 'LIBRARIAN' || user.role === 'ADMIN' ? user.employeeId : user.studentId;
    if (expectedId && expectedId.toUpperCase() !== providedId.trim().toUpperCase()) {
      throw new ApiError(
        401,
        user.role === 'LIBRARIAN' || user.role === 'ADMIN'
          ? 'Employee ID does not match.'
          : 'Student ID does not match.'
      );
    }
  }

  const isMatch = await user.comparePassword(payload.password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if ((user.role === 'LIBRARIAN' || user.role === 'ADMIN') && user.accountStatus !== 'ACTIVE') {
    throw new ApiError(
      403,
      'Librarian account is pending administrator approval. Access is restricted until verified.'
    );
  }

  const token = signToken(user);
  return { user: user.toJSON(), token };
};

export const updateMyProfile = async (userId, payload) => {
  const allowed = {};
  if (payload.fullName !== undefined) allowed.fullName = payload.fullName;
  if (payload.contactNumber !== undefined) allowed.contactNumber = payload.contactNumber;
  if (payload.department !== undefined) allowed.department = payload.department;
  if (payload.academicYear !== undefined) allowed.academicYear = payload.academicYear;

  const user = await User.findByIdAndUpdate(userId, allowed, {
    new: true,
    runValidators: true,
  });
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }
  return user;
};
