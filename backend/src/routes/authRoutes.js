import { Router } from 'express';
import {
  getMe,
  loginHandler,
  loginLibrarianHandler,
  loginStudentHandler,
  logoutHandler,
  registerLibrarianHandler,
  registerStudentHandler,
  updateMe,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { createRateLimiter } from '../middleware/rateLimitMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  loginSchema,
  registerLibrarianSchema,
  registerStudentSchema,
  updateProfileSchema,
} from '../validators/authValidator.js';

const router = Router();
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 30,
  message: 'Too many authentication attempts. Please wait 15 minutes and try again.',
});

router.post('/register/student', authLimiter, validate(registerStudentSchema), registerStudentHandler);
router.post('/register/librarian', authLimiter, validate(registerLibrarianSchema), registerLibrarianHandler);
router.post('/login/student', authLimiter, validate(loginSchema), loginStudentHandler);
router.post('/login/librarian', authLimiter, validate(loginSchema), loginLibrarianHandler);
router.post('/login', authLimiter, validate(loginSchema), loginHandler);
router.post('/logout', authenticate, logoutHandler);
router.get('/me', authenticate, getMe);
router.patch('/me', authenticate, validate(updateProfileSchema), updateMe);

export default router;
