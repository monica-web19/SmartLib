import {
  loginUser,
  registerLibrarianRequest,
  registerStudent,
  updateMyProfile,
} from '../services/authService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const registerStudentHandler = asyncHandler(async (req, res) => {
  const result = await registerStudent(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Student account registered successfully.',
    data: result,
  });
});

export const registerLibrarianHandler = asyncHandler(async (req, res) => {
  const result = await registerLibrarianRequest(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Librarian registration submitted. Account is pending administrator approval.',
    data: result,
  });
});

export const loginStudentHandler = asyncHandler(async (req, res) => {
  const result = await loginUser(req.body, 'student');
  return sendSuccess(res, {
    message: 'Student login successful.',
    data: result,
  });
});

export const loginLibrarianHandler = asyncHandler(async (req, res) => {
  const result = await loginUser(req.body, 'librarian');
  return sendSuccess(res, {
    message: 'Librarian login successful.',
    data: result,
  });
});

export const loginHandler = asyncHandler(async (req, res) => {
  const result = await loginUser(req.body);
  return sendSuccess(res, {
    message: 'Login successful.',
    data: result,
  });
});

export const logoutHandler = asyncHandler(async (_req, res) => {
  return sendSuccess(res, {
    message: 'Logged out successfully. Remove token on client.',
    data: null,
  });
});

export const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    data: { user: req.user },
  });
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await updateMyProfile(req.user._id, req.body);
  return sendSuccess(res, {
    message: 'Profile updated successfully.',
    data: { user },
  });
});
