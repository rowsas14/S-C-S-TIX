import { Router } from 'express';
import { StocktakeController } from './stocktake.controller';
import { authMiddleware } from '@/shared/middleware/auth.middleware';
import { roleGuard } from '@/shared/middleware/roleGuard.middleware';

const router = Router();

router.post('/start', authMiddleware, roleGuard(['super_admin', 'inventory_manager', 'supervisor']), StocktakeController.startStocktake);
router.get('/active/:outletId', authMiddleware, roleGuard(['super_admin', 'inventory_manager', 'supervisor']), StocktakeController.getActiveStocktake);
router.get('/:id', authMiddleware, roleGuard(['super_admin', 'inventory_manager', 'supervisor']), StocktakeController.getStocktake);
router.get('/:id/variance', authMiddleware, roleGuard(['super_admin', 'inventory_manager', 'supervisor']), StocktakeController.getVarianceReport);
router.patch('/line/:lineId', authMiddleware, roleGuard(['super_admin', 'inventory_manager', 'supervisor']), StocktakeController.countLine);
router.post('/:id/complete', authMiddleware, roleGuard(['super_admin', 'supervisor']), StocktakeController.completeStocktake);

export default router;
