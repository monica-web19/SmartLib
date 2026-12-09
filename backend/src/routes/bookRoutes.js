import { Router } from 'express';
import {
  addCopies,
  createBook,
  deleteBook,
  getBookById,
  getBooks,
  updateBook,
} from '../controllers/bookController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { addCopiesSchema, createBookSchema, updateBookSchema } from '../validators/bookValidator.js';

const router = Router();

router.use(authenticate);

router.get('/', getBooks);
router.get('/:id', getBookById);

router.post('/', authorize('LIBRARIAN', 'ADMIN'), validate(createBookSchema), createBook);
router.patch('/:id', authorize('LIBRARIAN', 'ADMIN'), validate(updateBookSchema), updateBook);
router.delete('/:id', authorize('LIBRARIAN', 'ADMIN'), deleteBook);
router.post('/:id/copies', authorize('LIBRARIAN', 'ADMIN'), validate(addCopiesSchema), addCopies);

export default router;
