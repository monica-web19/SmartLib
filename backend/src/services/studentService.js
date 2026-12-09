import { Transaction } from '../models/Transaction.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

export const listStudents = async ({ search = '', accountStatus = 'all' }) => {
  const query = { role: 'STUDENT' };

  if (search) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    query.$or = [
      { fullName: regex },
      { email: regex },
      { studentId: regex },
      { department: regex },
    ];
  }

  if (accountStatus && accountStatus !== 'all') {
    query.accountStatus = accountStatus.toUpperCase();
  }

  const students = await User.find(query).sort({ createdAt: -1 }).lean();
  const studentObjectIds = students.map((s) => s._id);

  const activeCounts = await Transaction.aggregate([
    { $match: { studentId: { $in: studentObjectIds }, status: { $in: ['ISSUED', 'OVERDUE'] } } },
    { $group: { _id: '$studentId', activeLoans: { $sum: 1 } } },
  ]);

  const countMap = new Map(activeCounts.map((c) => [String(c._id), c.activeLoans]));

  return students.map((student) => ({
    ...student,
    activeLoans: countMap.get(String(student._id)) || 0,
  }));
};

export const createStudent = async (payload) => {
  const existingEmail = await User.findOne({ email: payload.email.toLowerCase() });
  if (existingEmail) {
    throw new ApiError(409, 'Email is already registered.');
  }

  const existingStudentId = await User.findOne({ studentId: payload.studentId.toUpperCase() });
  if (existingStudentId) {
    throw new ApiError(409, 'Student ID is already registered.');
  }

  const passwordHash = await User.hashPassword(payload.password);

  return User.create({
    fullName: payload.fullName,
    email: payload.email,
    passwordHash,
    role: 'STUDENT',
    studentId: payload.studentId.toUpperCase(),
    department: payload.department,
    academicYear: payload.academicYear,
    contactNumber: payload.contactNumber,
    accountStatus: payload.accountStatus || 'ACTIVE',
  });
};

export const getStudentByCodeOrId = async (identifier) => {
  const trimmed = identifier.trim();
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(trimmed);

  const query = isObjectId
    ? { _id: trimmed, role: 'STUDENT' }
    : { studentId: trimmed.toUpperCase(), role: 'STUDENT' };

  const student = await User.findOne(query).lean();
  if (!student) {
    throw new ApiError(404, `Student "${identifier}" not found.`);
  }

  const transactions = await Transaction.find({ studentId: student._id })
    .populate('bookId', 'title author ISBN')
    .populate('copyId', 'copyId status shelfLocation')
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  return { student, transactions };
};

export const getStudentBorrowingsById = async (studentObjectId, activeOnly = false) => {
  const student = await User.findOne({ _id: studentObjectId, role: 'STUDENT' }).lean();
  if (!student) {
    throw new ApiError(404, 'Student not found.');
  }

  const query = { studentId: student._id };
  if (activeOnly) {
    query.status = { $in: ['ISSUED', 'OVERDUE'] };
  }

  const transactions = await Transaction.find(query)
    .populate('bookId', 'title author ISBN category shelfLocation')
    .populate('copyId', 'copyId status shelfLocation')
    .populate('issuedBy', 'fullName employeeId')
    .sort({ createdAt: -1 })
    .lean();

  return { student, transactions };
};

export const updateStudent = async (id, payload) => {
  const student = await User.findOneAndUpdate(
    { _id: id, role: 'STUDENT' },
    payload,
    { new: true, runValidators: true }
  );
  if (!student) {
    throw new ApiError(404, 'Student not found.');
  }
  return student;
};
