import {
  addBookCopies,
  createBookWithCopies,
  deleteBookById,
  getBookDetails,
  listBooks,
  updateBookById,
} from '../services/bookService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createBook = asyncHandler(async (req, res) => {
  const result = await createBookWithCopies(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Book and initial QR-coded copies created successfully.',
    data: result,
  });
});

export const getBooks = asyncHandler(async (req, res) => {
  const result = await listBooks(req.query);
  return sendSuccess(res, {
    data: { books: result.books, categories: result.categories },
    meta: result.meta,
  });
});

export const getBookById = asyncHandler(async (req, res) => {
  const result = await getBookDetails(req.params.id);
  return sendSuccess(res, { data: result });
});

export const updateBook = asyncHandler(async (req, res) => {
  const book = await updateBookById(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Book updated successfully.',
    data: { book },
  });
});

export const deleteBook = asyncHandler(async (req, res) => {
  const result = await deleteBookById(req.params.id);
  return sendSuccess(res, {
    message: 'Book deleted successfully.',
    data: result,
  });
});

export const addCopies = asyncHandler(async (req, res) => {
  const copies = await addBookCopies(req.params.id, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: `${copies.length} physical copy/copies generated with unique QR codes.`,
    data: { copies },
  });
});
