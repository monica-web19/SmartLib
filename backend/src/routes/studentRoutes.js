import { Router } from 'express';
import {
  addStudent,
  editStudent,
  getStudentActiveBorrowings,
  getStudentDetails,
  getStudentHistory,
  getStudents,
} from '../controllers/studentController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { createStudentSchema, updateStudentSchema } from '../validators/studentValidator.js';

const router = Router();

router.use(authenticate);

router.get('/', authorize('LIBRARIAN', 'ADMIN'), getStudents);
router.post('/', authorize('LIBRARIAN', 'ADMIN'), validate(createStudentSchema), addStudent);
router.get('/:id', authorize('LIBRARIAN', 'ADMIN'), getStudentDetails);
router.patch('/:id', authorize('LIBRARIAN', 'ADMIN'), validate(updateStudentSchema), editStudent);
router.get('/:id/history', getStudentHistory);
router.get('/:id/active', getStudentActiveBorrowings);

export default router;
