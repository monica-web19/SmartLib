import {
  addBookCopies,
  deleteBookCopy,
  getCopyQrLabel,
  listCopies,
  lookupCopyByQr,
  updateBookCopy,
} from '../services/bookService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getCopies = asyncHandler(async (req, res) => {
  const result = await listCopies(req.query);
  return sendSuccess(res, {
    data: { copies: result.copies },
    meta: result.meta,
  });
});

export const createCopies = asyncHandler(async (req, res) => {
  const copies = await addBookCopies(req.body.bookId, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: `${copies.length} physical copy/copies created.`,
    data: { copies },
  });
});

export const updateCopy = asyncHandler(async (req, res) => {
  const copy = await updateBookCopy(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Book copy updated successfully.',
    data: { copy },
  });
});

export const deleteCopy = asyncHandler(async (req, res) => {
  const result = await deleteBookCopy(req.params.id);
  return sendSuccess(res, {
    message: 'Book copy deleted successfully.',
    data: result,
  });
});

export const scanCopyQr = asyncHandler(async (req, res) => {
  const copy = await lookupCopyByQr(req.query.qr || req.params.code);
  return sendSuccess(res, {
    data: { copy },
  });
});

export const reprintCopyQr = asyncHandler(async (req, res) => {
  const label = await getCopyQrLabel(req.params.id);
  return sendSuccess(res, {
    message: 'QR label generated for reprint.',
    data: label,
  });
});
