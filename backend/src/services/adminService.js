import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

const getLibrarianCounts = async () => {
  const [totalLibrarians, pendingCount, approvedCount, rejectedCount] = await Promise.all([
    User.countDocuments({ role: 'LIBRARIAN' }),
    User.countDocuments({ role: 'LIBRARIAN', accountStatus: 'PENDING' }),
    User.countDocuments({ role: 'LIBRARIAN', accountStatus: 'ACTIVE' }),
    User.countDocuments({ role: 'LIBRARIAN', accountStatus: 'REJECTED' }),
  ]);

  return {
    totalLibrarians,
    pendingCount,
    approvedCount,
    rejectedCount,
  };
};

export const listPendingLibrarians = async () => {
  const [librarians, counts] = await Promise.all([
    User.find({ role: 'LIBRARIAN', accountStatus: 'PENDING' })
      .select('fullName email employeeId department contactNumber accountStatus createdAt updatedAt')
      .sort({ createdAt: -1 })
      .lean(),
    getLibrarianCounts(),
  ]);

  return { librarians, counts };
};

export const listAllLibrarians = async ({ status = 'all' } = {}) => {
  const query = { role: 'LIBRARIAN' };
  if (status && status !== 'all') {
    const upper = status.toUpperCase();
    query.accountStatus = upper === 'APPROVED' ? 'ACTIVE' : upper;
  }

  const [librarians, counts] = await Promise.all([
    User.find(query)
      .select('fullName email employeeId department contactNumber accountStatus createdAt updatedAt')
      .sort({ createdAt: -1 })
      .lean(),
    getLibrarianCounts(),
  ]);

  return { librarians, counts };
};

export const updateLibrarianAccountStatus = async (targetId, requestedStatus, actingAdminId) => {
  if (!mongoose.Types.ObjectId.isValid(targetId)) {
    throw new ApiError(400, 'Invalid librarian ID format.');
  }

  if (String(targetId) === String(actingAdminId)) {
    throw new ApiError(403, 'Administrators cannot change their own role or account status.');
  }

  const targetUser = await User.findById(targetId);
  if (!targetUser) {
    throw new ApiError(404, 'Librarian account not found.');
  }

  if (targetUser.role !== 'LIBRARIAN') {
    throw new ApiError(400, 'Only LIBRARIAN accounts can be approved or rejected here.');
  }

  const normalized = requestedStatus.toUpperCase();
  const nextStatus = normalized === 'APPROVED' || normalized === 'ACTIVE' ? 'ACTIVE' : 'REJECTED';

  targetUser.accountStatus = nextStatus;
  await targetUser.save();

  const safeLibrarian = await User.findById(targetUser._id)
    .select('fullName email employeeId department contactNumber accountStatus createdAt updatedAt')
    .lean();

  const counts = await getLibrarianCounts();
  return { librarian: safeLibrarian, counts };
};
