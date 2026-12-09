import { Router } from 'express';
import {
  createCopies,
  deleteCopy,
  getCopies,
  reprintCopyQr,
  scanCopyQr,
  updateCopy,
} from '../controllers/copyController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { addCopiesSchema, updateCopySchema } from '../validators/bookValidator.js';

const router = Router();

router.use(authenticate, authorize('LIBRARIAN', 'ADMIN'));

router.get('/', getCopies);
router.get('/scan', scanCopyQr);
router.get('/scan/:code', scanCopyQr);
router.get('/:id/qr', reprintCopyQr);
router.post('/', validate(addCopiesSchema), createCopies);
router.patch('/:id', validate(updateCopySchema), updateCopy);
router.delete('/:id', deleteCopy);

export default router;
