import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settingsController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { updateSettingsSchema } from '../validators/settingsValidator.js';

const router = Router();

router.use(authenticate);

router.get('/', getSettings);
router.patch('/', authorize('LIBRARIAN', 'ADMIN'), validate(updateSettingsSchema), updateSettings);

export default router;
