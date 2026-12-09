import { Router } from 'express';
import {
  getDashboardReport,
  getOverdueListReport,
  getStudentsActivityReport,
} from '../controllers/reportController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate, authorize('LIBRARIAN', 'ADMIN'));

router.get('/dashboard', getDashboardReport);
router.get('/overdue', getOverdueListReport);
router.get('/students', getStudentsActivityReport);

export default router;
