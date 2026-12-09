import { Router } from 'express';
import {
  getAnalytics,
  getMyBorrowings,
  getTransactions,
  issueBook,
  returnBook,
  settleFine,
} from '../controllers/transactionController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { issueBookSchema, returnBookSchema } from '../validators/transactionValidator.js';

const router = Router();

router.use(authenticate);

router.get('/my', authorize('student'), getMyBorrowings);

router.get('/', authorize('LIBRARIAN', 'ADMIN'), getTransactions);
router.get('/analytics', authorize('LIBRARIAN', 'ADMIN'), getAnalytics);
router.post('/issue', authorize('LIBRARIAN', 'ADMIN'), validate(issueBookSchema), issueBook);
router.post('/return', authorize('LIBRARIAN', 'ADMIN'), validate(returnBookSchema), returnBook);
router.patch('/:id/pay-fine', authorize('LIBRARIAN', 'ADMIN'), settleFine);

export default router;
