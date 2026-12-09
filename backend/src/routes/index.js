import { Router } from 'express';
import adminRoutes from './adminRoutes.js';
import authRoutes from './authRoutes.js';
import bookRoutes from './bookRoutes.js';
import copyRoutes from './copyRoutes.js';
import reportRoutes from './reportRoutes.js';
import reservationRoutes from './reservationRoutes.js';
import settingsRoutes from './settingsRoutes.js';
import studentRoutes from './studentRoutes.js';
import transactionRoutes from './transactionRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'SmartLib API v1 is healthy',
    data: { timestamp: new Date().toISOString() },
  });
});

router.use('/admin', adminRoutes);
router.use('/auth', authRoutes);
router.use('/books', bookRoutes);
router.use('/copies', copyRoutes);
router.use('/students', studentRoutes);
router.use('/transactions', transactionRoutes);
router.use('/reservations', reservationRoutes);
router.use('/reports', reportRoutes);
router.use('/settings', settingsRoutes);

export default router;
