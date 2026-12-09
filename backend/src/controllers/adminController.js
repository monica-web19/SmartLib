import {
  listAllLibrarians,
  listPendingLibrarians,
  updateLibrarianAccountStatus,
} from '../services/adminService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getPendingLibrarians = asyncHandler(async (_req, res) => {
  const data = await listPendingLibrarians();
  return sendSuccess(res, { data });
});

export const getLibrarians = asyncHandler(async (req, res) => {
  const data = await listAllLibrarians(req.query);
  return sendSuccess(res, { data });
});

export const setLibrarianStatus = asyncHandler(async (req, res) => {
  const data = await updateLibrarianAccountStatus(
    req.params.id,
    req.body.status,
    req.user._id
  );
  const label = data.librarian.accountStatus === 'ACTIVE' ? 'approved' : 'rejected';
  return sendSuccess(res, {
    message: `Librarian account ${label} successfully.`,
    data,
  });
});
