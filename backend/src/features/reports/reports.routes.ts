import { Router } from 'express';
import { ReportsController } from './reports.controller';
import { authMiddleware } from '@/shared/middleware/auth.middleware';
import { roleGuard } from '@/shared/middleware/roleGuard.middleware';

const router = Router();

router.get('/dashboard', authMiddleware, roleGuard(['super_admin', 'supervisor']), ReportsController.getDashboardStats);
router.get('/transactions', authMiddleware, roleGuard(['super_admin', 'supervisor']), ReportsController.getTransactionHistory);
router.get('/performance', authMiddleware, roleGuard(['super_admin', 'supervisor']), ReportsController.getPerformanceReport);

export { router as reportsRouter };
