import {
  createStudent,
  getStudentBorrowingsById,
  getStudentByCodeOrId,
  listStudents,
  updateStudent,
} from '../services/studentService.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const assertLibrarianOrSelf = (req) => {
  if (req.user.role === 'LIBRARIAN' || req.user.role === 'ADMIN') return;
  if (String(req.user._id) !== String(req.params.id)) {
    throw new ApiError(403, 'You can only view your own student records.');
  }
};

export const getStudents = asyncHandler(async (req, res) => {
  const students = await listStudents(req.query);
  return sendSuccess(res, { data: { students } });
});

export const addStudent = asyncHandler(async (req, res) => {
  const student = await createStudent(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Student created successfully.',
    data: { student },
  });
});

export const getStudentDetails = asyncHandler(async (req, res) => {
  const result = await getStudentByCodeOrId(req.params.id);
  return sendSuccess(res, { data: result });
});

export const getStudentHistory = asyncHandler(async (req, res) => {
  assertLibrarianOrSelf(req);
  const result = await getStudentBorrowingsById(req.params.id, false);
  return sendSuccess(res, { data: result });
});

export const getStudentActiveBorrowings = asyncHandler(async (req, res) => {
  assertLibrarianOrSelf(req);
  const result = await getStudentBorrowingsById(req.params.id, true);
  return sendSuccess(res, { data: result });
});

export const editStudent = asyncHandler(async (req, res) => {
  const student = await updateStudent(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Student updated successfully.',
    data: { student },
  });
});
