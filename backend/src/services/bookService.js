import { Book } from '../models/Book.js';
import { BookCopy } from '../models/BookCopy.js';
import { Reservation } from '../models/Reservation.js';
import { ApiError } from '../utils/ApiError.js';
import {
  buildQrPayload,
  formatBookCode,
  formatCopyId,
  generateQrDataUrl,
  parseQrPayload,
} from '../utils/qrGenerator.js';

const getNextBookCode = async () => {
  const count = await Book.countDocuments();
  let seq = count + 1;
  while (await Book.exists({ bookCode: formatBookCode(seq) })) {
    seq += 1;
  }
  return formatBookCode(seq);
};

const createCopyDocuments = async (book, count, shelfLocation = null) => {
  const bookCode = book.bookCode || (await getNextBookCode());
  if (!book.bookCode) {
    await Book.findByIdAndUpdate(book._id, { bookCode });
  }

  const existingCopies = await BookCopy.find({ bookId: book._id }).select('copyId').lean();
  const existingSet = new Set(existingCopies.map((c) => c.copyId.toUpperCase()));

  let index = existingCopies.length + 1;
  const copies = [];

  for (let i = 0; i < count; i += 1) {
    while (existingSet.has(formatCopyId(bookCode, index))) {
      index += 1;
    }
    const copyId = formatCopyId(bookCode, index);
    existingSet.add(copyId);
    index += 1;

    const qrCodeValue = buildQrPayload(copyId);
    const qrImageUrl = await generateQrDataUrl(qrCodeValue);
    copies.push({
      copyId,
      bookId: book._id,
      qrCodeValue,
      qrImageUrl,
      status: 'AVAILABLE',
      shelfLocation: shelfLocation || book.shelfLocation || 'Rack A-01',
    });
  }

  return BookCopy.insertMany(copies);
};

export const createBookWithCopies = async (payload) => {
  const existing = await Book.findOne({ ISBN: payload.ISBN });
  if (existing) {
    throw new ApiError(409, 'A book with this ISBN already exists.');
  }

  const { initialCopies = 1, ...bookData } = payload;
  const bookCode = await getNextBookCode();
  const book = await Book.create({ ...bookData, bookCode });
  const copies = await createCopyDocuments(book, initialCopies, book.shelfLocation);

  return { book, copies };
};

export const listBooks = async ({
  search = '',
  category = '',
  availability = 'all',
  page = 1,
  limit = 20,
}) => {
  const query = {};
  if (search) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    query.$or = [
      { title: regex },
      { author: regex },
      { ISBN: regex },
      { category: regex },
      { bookCode: regex },
    ];
  }
  if (category && category !== 'all') {
    query.category = category;
  }

  const allMatchingBooks = await Book.find(query).sort({ createdAt: -1 }).lean();
  const bookIds = allMatchingBooks.map((b) => b._id);

  const copyStats = await BookCopy.aggregate([
    { $match: { bookId: { $in: bookIds } } },
    {
      $group: {
        _id: '$bookId',
        totalCopies: { $sum: 1 },
        availableCopies: {
          $sum: { $cond: [{ $eq: ['$status', 'AVAILABLE'] }, 1, 0] },
        },
        issuedCopies: {
          $sum: { $cond: [{ $eq: ['$status', 'ISSUED'] }, 1, 0] },
        },
      },
    },
  ]);

  const statsMap = new Map(copyStats.map((s) => [String(s._id), s]));
  let enrichedBooks = allMatchingBooks.map((book) => {
    const stats = statsMap.get(String(book._id)) || {
      totalCopies: 0,
      availableCopies: 0,
      issuedCopies: 0,
    };
    return {
      ...book,
      totalCopies: stats.totalCopies,
      availableCopies: stats.availableCopies,
      issuedCopies: stats.issuedCopies,
    };
  });

  if (availability === 'available') {
    enrichedBooks = enrichedBooks.filter((b) => b.availableCopies > 0);
  } else if (availability === 'unavailable') {
    enrichedBooks = enrichedBooks.filter((b) => b.availableCopies === 0);
  }

  const total = enrichedBooks.length;
  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.max(1, Number(limit));
  const start = (pageNum - 1) * limitNum;
  const paginatedBooks = enrichedBooks.slice(start, start + limitNum);
  const categories = await Book.distinct('category');

  return {
    books: paginatedBooks,
    categories,
    meta: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
};

export const getBookDetails = async (bookId) => {
  const book = await Book.findById(bookId).lean();
  if (!book) {
    throw new ApiError(404, 'Book not found.');
  }

  const copies = await BookCopy.find({ bookId })
    .populate({
      path: 'currentTransaction',
      populate: { path: 'studentId', select: 'fullName studentId email department' },
    })
    .sort({ copyId: 1 })
    .lean();

  return { book, copies };
};

export const updateBookById = async (bookId, payload) => {
  const book = await Book.findByIdAndUpdate(bookId, payload, {
    new: true,
    runValidators: true,
  });
  if (!book) {
    throw new ApiError(404, 'Book not found.');
  }
  return book;
};

export const deleteBookById = async (bookId) => {
  const book = await Book.findById(bookId);
  if (!book) {
    throw new ApiError(404, 'Book not found.');
  }

  const issuedCount = await BookCopy.countDocuments({ bookId, status: 'ISSUED' });
  if (issuedCount > 0) {
    throw new ApiError(409, 'Cannot delete a book that currently has ISSUED physical copies.');
  }

  await Promise.all([
    BookCopy.deleteMany({ bookId }),
    Reservation.deleteMany({ bookId }),
    Book.findByIdAndDelete(bookId),
  ]);

  return { deletedBookId: bookId };
};

export const listCopies = async ({ bookId = '', status = 'all', page = 1, limit = 30 }) => {
  const query = {};
  if (bookId) query.bookId = bookId;
  if (status && status !== 'all') query.status = status.toUpperCase();

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.max(1, Number(limit));
  const skip = (pageNum - 1) * limitNum;

  const [copies, total] = await Promise.all([
    BookCopy.find(query)
      .populate('bookId', 'title author ISBN category bookCode')
      .sort({ copyId: 1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    BookCopy.countDocuments(query),
  ]);

  return {
    copies,
    meta: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
};

export const addBookCopies = async (bookId, { count = 1, shelfLocation }) => {
  if (!bookId) {
    throw new ApiError(400, 'bookId is required.');
  }
  const book = await Book.findById(bookId);
  if (!book) {
    throw new ApiError(404, 'Book not found.');
  }
  return createCopyDocuments(book, count, shelfLocation);
};

export const updateBookCopy = async (id, payload) => {
  const copy = await BookCopy.findById(id);
  if (!copy) {
    throw new ApiError(404, 'Book copy not found.');
  }
  if (copy.status === 'ISSUED' && payload.status && payload.status !== 'ISSUED') {
    throw new ApiError(400, 'Cannot change status of an ISSUED copy until it is returned.');
  }

  if (payload.status) copy.status = payload.status;
  if (payload.shelfLocation) copy.shelfLocation = payload.shelfLocation;
  await copy.save();
  return copy;
};

export const deleteBookCopy = async (id) => {
  const copy = await BookCopy.findById(id);
  if (!copy) {
    throw new ApiError(404, 'Book copy not found.');
  }
  if (copy.status === 'ISSUED') {
    throw new ApiError(409, 'Cannot delete an ISSUED physical copy.');
  }
  await BookCopy.findByIdAndDelete(id);
  return { deletedCopyId: id };
};

export const lookupCopyByQr = async (rawQr) => {
  const parsed = parseQrPayload(rawQr);
  if (!parsed.valid) {
    throw new ApiError(400, parsed.reason);
  }

  const copy = await BookCopy.findOne({
    $or: [{ copyId: parsed.copyId }, { qrCodeValue: rawQr.trim() }],
  })
    .populate('bookId')
    .populate({
      path: 'currentTransaction',
      populate: {
        path: 'studentId',
        select: 'fullName email studentId department academicYear accountStatus',
      },
    });

  if (!copy) {
    throw new ApiError(404, `No physical book copy found for "${parsed.copyId}".`);
  }

  return copy;
};

export const getCopyQrLabel = async (id) => {
  const copy = await BookCopy.findById(id).populate('bookId', 'title author ISBN bookCode');
  if (!copy) {
    throw new ApiError(404, 'Book copy not found.');
  }

  const qrImageUrl = copy.qrImageUrl || (await generateQrDataUrl(copy.qrCodeValue));
  if (!copy.qrImageUrl) {
    copy.qrImageUrl = qrImageUrl;
    await copy.save();
  }

  return {
    copyId: copy.copyId,
    qrCodeValue: copy.qrCodeValue,
    qrImageUrl,
    shelfLocation: copy.shelfLocation,
    status: copy.status,
    book: copy.bookId,
  };
};
