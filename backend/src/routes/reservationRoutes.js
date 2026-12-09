import { Router } from 'express';
import {
  cancelReservation,
  changeReservationStatus,
  getAllReservations,
  getMyReservations,
  reserveBook,
} from '../controllers/reservationController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  createReservationSchema,
  updateReservationSchema,
} from '../validators/reservationValidator.js';

const router = Router();

router.use(authenticate);

router.get('/my', authorize('student'), getMyReservations);
router.post('/', authorize('student'), validate(createReservationSchema), reserveBook);
router.patch('/:id/cancel', authorize('student'), cancelReservation);

router.get('/', authorize('LIBRARIAN', 'ADMIN'), getAllReservations);
router.patch(
  '/:id',
  authorize('LIBRARIAN', 'ADMIN'),
  validate(updateReservationSchema),
  changeReservationStatus
);

export default router;
