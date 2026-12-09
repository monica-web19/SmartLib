import {
  getDashboardStats,
  getStudentTransactions,
  issueBookCopy,
  listTransactions,
  markTransactionFinePaid,
  returnBookCopy,
} from '../services/transactionService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const issueBook = asyncHandler(async (req, res) => {
  const transaction = await issueBookCopy(req.body, req.user._id);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Book issued successfully.',
    data: { transaction },
  });
});

export const returnBook = asyncHandler(async (req, res) => {
  const result = await returnBookCopy(req.body, req.user._id);
  return sendSuccess(res, {
    message:
      result.fineAmount > 0
        ? `Book returned. Overdue fine: ₹${result.fineAmount}.`
        : 'Book returned successfully.',
    data: result,
  });
});

export const getTransactions = asyncHandler(async (req, res) => {
  const result = await listTransactions(req.query);
  return sendSuccess(res, {
    data: { transactions: result.transactions },
    meta: result.meta,
  });
});

export const getMyBorrowings = asyncHandler(async (req, res) => {
  const transactions = await getStudentTransactions(req.user._id);
  return sendSuccess(res, {
    data: { transactions },
  });
});

export const settleFine = asyncHandler(async (req, res) => {
  const transaction = await markTransactionFinePaid(req.params.id);
  return sendSuccess(res, {
    message: 'Fine marked as paid.',
    data: { transaction },
  });
});

export const getAnalytics = asyncHandler(async (_req, res) => {
  const analytics = await getDashboardStats();
  return sendSuccess(res, { data: analytics });
});
