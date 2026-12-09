import { runWithTransaction } from '../config/db.js';
import { Book } from '../models/Book.js';
import { BookCopy } from '../models/BookCopy.js';
import { LibrarySettings } from '../models/LibrarySettings.js';
import { Transaction } from '../models/Transaction.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { parseQrPayload } from '../utils/qrGenerator.js';

export const calculateOverdueFine = (dueDate, returnDate, settings) => {
  const due = new Date(dueDate);
  const ret = new Date(returnDate);

  const dueMidnight = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const retMidnight = new Date(ret.getFullYear(), ret.getMonth(), ret.getDate());

  const diffDays = Math.round((retMidnight.getTime() - dueMidnight.getTime()) / (1000 * 60 * 60 * 24));
  const overdueDays = Math.max(0, diffDays);
  const chargeableDays = Math.max(0, overdueDays - (settings?.gracePeriodDays || 0));
  const fineAmount = Math.max(0, chargeableDays * (settings?.dailyFine ?? 5));

  return { overdueDays, fineAmount };
};

export const issueBookCopy = async ({ qrCode, studentId, dueDays, notes }, librarianObjectId) => {
  const settings = await LibrarySettings.getSettings();
  const parsed = parseQrPayload(qrCode);
  if (!parsed.valid) {
    throw new ApiError(400, parsed.reason);
  }
  const copyCode = parsed.copyId;

  const student = await User.findOne({
    studentId: studentId.trim().toUpperCase(),
    role: 'STUDENT',
  });

  if (!student) {
    throw new ApiError(404, `No student found with Student ID "${studentId}".`);
  }

  if (student.accountStatus === 'SUSPENDED') {
    throw new ApiError(403, 'Student account is suspended.');
  }

  if (student.accountStatus !== 'ACTIVE') {
    throw new ApiError(
      403,
      `Student ${student.fullName} (${student.studentId}) is pending verification. Verify the student before issuing books.`
    );
  }

  const activeLoansCount = await Transaction.countDocuments({
    studentId: student._id,
    status: { $in: ['ISSUED', 'OVERDUE'] },
  });

  if (activeLoansCount >= settings.maximumBooksPerStudent) {
    throw new ApiError(
      400,
      `Student has reached the maximum borrowing limit of ${settings.maximumBooksPerStudent} books.`
    );
  }

  const loanDays = dueDays || settings.borrowingPeriodDays;
  const issueDate = new Date();
  const dueDate = new Date(issueDate.getTime() + loanDays * 24 * 60 * 60 * 1000);

  const createdTxId = await runWithTransaction(async (session) => {
    const opts = session ? { session } : {};

    const claimedCopy = await BookCopy.findOneAndUpdate(
      { copyId: copyCode, status: 'AVAILABLE' },
      { $set: { status: 'ISSUED' } },
      { new: true, ...opts }
    );

    if (!claimedCopy) {
      const existingCopy = await BookCopy.findOne({ copyId: copyCode }, null, opts);
      if (!existingCopy) {
        throw new ApiError(404, `Book copy "${copyCode}" not found.`);
      }
      throw new ApiError(
        409,
        `Copy ${existingCopy.copyId} cannot be issued because its status is "${existingCopy.status}".`
      );
    }

    const [tx] = await Transaction.create(
      [
        {
          studentId: student._id,
          bookId: claimedCopy.bookId,
          copyId: claimedCopy._id,
          issuedBy: librarianObjectId,
          issueDate,
          dueDate,
          status: 'ISSUED',
          notes,
        },
      ],
      opts
    );

    await BookCopy.findByIdAndUpdate(
      claimedCopy._id,
      { currentTransaction: tx._id },
      opts
    );
    await Book.findByIdAndUpdate(
      claimedCopy.bookId,
      { $inc: { borrowCount: 1 } },
      opts
    );

    return tx._id;
  });

  return Transaction.findById(createdTxId)
    .populate('bookId', 'title author ISBN shelfLocation')
    .populate('copyId', 'copyId qrCodeValue status shelfLocation')
    .populate('studentId', 'fullName email studentId department academicYear')
    .populate('issuedBy', 'fullName email employeeId');
};

export const returnBookCopy = async ({ qrCode, finePaid, notes }, librarianObjectId) => {
  const settings = await LibrarySettings.getSettings();
  const parsed = parseQrPayload(qrCode);
  if (!parsed.valid) {
    throw new ApiError(400, parsed.reason);
  }
  const copyCode = parsed.copyId;

  const result = await runWithTransaction(async (session) => {
    const opts = session ? { session } : {};

    const returnedCopy = await BookCopy.findOneAndUpdate(
      { copyId: copyCode, status: 'ISSUED' },
      { $set: { status: 'AVAILABLE', currentTransaction: null } },
      { new: true, ...opts }
    );

    if (!returnedCopy) {
      const existingCopy = await BookCopy.findOne({ copyId: copyCode }, null, opts);
      if (!existingCopy) {
        throw new ApiError(404, `Book copy "${copyCode}" not found.`);
      }
      throw new ApiError(409, `Copy ${existingCopy.copyId} is not currently issued.`);
    }

    const activeTransaction = await Transaction.findOne(
      {
        copyId: returnedCopy._id,
        status: { $in: ['ISSUED', 'OVERDUE'] },
      },
      null,
      opts
    );

    if (!activeTransaction) {
      throw new ApiError(
        404,
        `No active borrowing transaction found for copy ${returnedCopy.copyId}.`
      );
    }

    const returnDate = new Date();
    const { overdueDays, fineAmount } = calculateOverdueFine(
      activeTransaction.dueDate,
      returnDate,
      settings
    );

    activeTransaction.returnDate = returnDate;
    activeTransaction.returnedBy = librarianObjectId;
    activeTransaction.status = 'RETURNED';
    activeTransaction.overdueDays = overdueDays;
    activeTransaction.fineAmount = fineAmount;
    activeTransaction.finePaid = fineAmount === 0 ? true : Boolean(finePaid);
    if (notes) activeTransaction.notes = notes;
    await activeTransaction.save(opts);

    return {
      transactionId: activeTransaction._id,
      overdueDays,
      fineAmount,
    };
  });

  const populated = await Transaction.findById(result.transactionId)
    .populate('bookId', 'title author ISBN')
    .populate('copyId', 'copyId status shelfLocation')
    .populate('studentId', 'fullName email studentId department')
    .populate('issuedBy', 'fullName employeeId')
    .populate('returnedBy', 'fullName employeeId');

  return {
    transaction: populated,
    overdueDays: result.overdueDays,
    fineAmount: result.fineAmount,
  };
};

export const listTransactions = async ({ status = 'all', search = '', page = 1, limit = 25 }) => {
  const now = new Date();
  await Transaction.updateMany(
    { status: 'ISSUED', dueDate: { $lt: now } },
    { $set: { status: 'OVERDUE' } }
  );

  const normalized = String(status).toUpperCase();
  const query = {};
  if (normalized === 'ACTIVE') {
    query.status = { $in: ['ISSUED', 'OVERDUE'] };
  } else if (normalized === 'DUESOON') {
    const inThreeDays = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    query.status = 'ISSUED';
    query.dueDate = { $gte: now, $lte: inThreeDays };
  } else if (normalized && normalized !== 'ALL') {
    query.status = normalized;
  }

  let transactions = await Transaction.find(query)
    .populate('bookId', 'title author ISBN')
    .populate('copyId', 'copyId status shelfLocation')
    .populate('studentId', 'fullName email studentId department')
    .populate('issuedBy', 'fullName employeeId')
    .populate('returnedBy', 'fullName employeeId')
    .sort({ createdAt: -1 })
    .lean();

  if (search) {
    const q = search.trim().toLowerCase();
    transactions = transactions.filter(
      (t) =>
        t.bookId?.title?.toLowerCase().includes(q) ||
        t.copyId?.copyId?.toLowerCase().includes(q) ||
        t.studentId?.fullName?.toLowerCase().includes(q) ||
        t.studentId?.studentId?.toLowerCase().includes(q)
    );
  }

  const total = transactions.length;
  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.max(1, Number(limit));
  const start = (pageNum - 1) * limitNum;
  const paginated = transactions.slice(start, start + limitNum);

  return {
    transactions: paginated,
    meta: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
};

export const getStudentTransactions = async (studentObjectId) => {
  const now = new Date();
  await Transaction.updateMany(
    { studentId: studentObjectId, status: 'ISSUED', dueDate: { $lt: now } },
    { $set: { status: 'OVERDUE' } }
  );

  const settings = await LibrarySettings.getSettings();
  const transactions = await Transaction.find({ studentId: studentObjectId })
    .populate('bookId', 'title author ISBN category shelfLocation')
    .populate('copyId', 'copyId status shelfLocation')
    .sort({ createdAt: -1 })
    .lean();

  return transactions.map((tx) => {
    if (tx.status !== 'RETURNED') {
      const { overdueDays, fineAmount } = calculateOverdueFine(tx.dueDate, now, settings);
      return { ...tx, estimatedFine: fineAmount, overdueDays };
    }
    return { ...tx, estimatedFine: tx.fineAmount };
  });
};

export const markTransactionFinePaid = async (transactionId) => {
  const tx = await Transaction.findById(transactionId);
  if (!tx) {
    throw new ApiError(404, 'Transaction not found.');
  }
  tx.finePaid = true;
  await tx.save();
  return tx;
};

export const getDashboardStats = async () => {
  const now = new Date();
  await Transaction.updateMany(
    { status: 'ISSUED', dueDate: { $lt: now } },
    { $set: { status: 'OVERDUE' } }
  );

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [
    totalBooks,
    totalCopies,
    availableCopies,
    issuedCopies,
    totalStudents,
    activeStudents,
    activeLoans,
    overdueLoans,
    todaysTransactions,
    recentTransactions,
    mostBorrowedBooks,
    monthlyActivity,
  ] = await Promise.all([
    Book.countDocuments(),
    BookCopy.countDocuments(),
    BookCopy.countDocuments({ status: 'AVAILABLE' }),
    BookCopy.countDocuments({ status: 'ISSUED' }),
    User.countDocuments({ role: 'STUDENT' }),
    User.countDocuments({ role: 'STUDENT', accountStatus: 'ACTIVE' }),
    Transaction.countDocuments({ status: { $in: ['ISSUED', 'OVERDUE'] } }),
    Transaction.countDocuments({ status: 'OVERDUE' }),
    Transaction.countDocuments({
      $or: [{ issueDate: { $gte: startOfToday } }, { returnDate: { $gte: startOfToday } }],
    }),
    Transaction.find()
      .populate('bookId', 'title')
      .populate('copyId', 'copyId')
      .populate('studentId', 'fullName studentId')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    Book.find().sort({ borrowCount: -1 }).limit(5).select('title author borrowCount category').lean(),
    Transaction.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          issued: { $sum: 1 },
          returned: {
            $sum: { $cond: [{ $eq: ['$status', 'RETURNED'] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, month: '$_id', issued: 1, returned: 1 } },
    ]),
  ]);

  return {
    metrics: {
      totalBooks,
      totalCopies,
      availableCopies,
      issuedCopies,
      totalStudents,
      activeStudents,
      activeLoans,
      overdueLoans,
      todaysTransactions,
    },
    mostBorrowedBooks,
    monthlyActivity,
    recentTransactions,
  };
};

export const getOverdueReport = async () => {
  const now = new Date();
  await Transaction.updateMany(
    { status: 'ISSUED', dueDate: { $lt: now } },
    { $set: { status: 'OVERDUE' } }
  );

  const settings = await LibrarySettings.getSettings();
  const overdueTxs = await Transaction.find({ status: 'OVERDUE' })
    .populate('bookId', 'title author ISBN')
    .populate('copyId', 'copyId shelfLocation')
    .populate('studentId', 'fullName email studentId department')
    .sort({ dueDate: 1 })
    .lean();

  return overdueTxs.map((tx) => ({
    ...tx,
    ...calculateOverdueFine(tx.dueDate, now, settings),
  }));
};

export const getStudentBorrowingReport = async () => {
  const students = await User.find({ role: 'STUDENT' })
    .select('fullName studentId department academicYear accountStatus')
    .lean();

  const stats = await Transaction.aggregate([
    {
      $group: {
        _id: '$studentId',
        totalBorrows: { $sum: 1 },
        activeBorrows: {
          $sum: { $cond: [{ $in: ['$status', ['ISSUED', 'OVERDUE']] }, 1, 0] },
        },
      },
    },
  ]);

  const map = new Map(stats.map((s) => [String(s._id), s]));
  return students
    .map((s) => {
      const st = map.get(String(s._id)) || { totalBorrows: 0, activeBorrows: 0 };
      return { ...s, ...st };
    })
    .sort((a, b) => b.totalBorrows - a.totalBorrows);
};
