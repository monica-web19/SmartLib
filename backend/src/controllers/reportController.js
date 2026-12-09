import {
  getDashboardStats,
  getOverdueReport,
  getStudentBorrowingReport,
} from '../services/transactionService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboardReport = asyncHandler(async (_req, res) => {
  const data = await getDashboardStats();
  return sendSuccess(res, { data });
});

export const getOverdueListReport = asyncHandler(async (_req, res) => {
  const overdue = await getOverdueReport();
  return sendSuccess(res, { data: { overdue } });
});

export const getStudentsActivityReport = asyncHandler(async (_req, res) => {
  const students = await getStudentBorrowingReport();
  return sendSuccess(res, { data: { students } });
});
