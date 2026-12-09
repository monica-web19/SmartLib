import { Router } from 'express';
import {
  getLibrarians,
  getPendingLibrarians,
  setLibrarianStatus,
} from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { librarianStatusSchema } from '../validators/adminValidator.js';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/librarians/pending', getPendingLibrarians);
router.get('/librarians', getLibrarians);
router.patch('/librarians/:id/status', validate(librarianStatusSchema), setLibrarianStatus);

export default router;
