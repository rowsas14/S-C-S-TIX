import { Router } from 'express';
import { InventoryController } from './inventory.controller';
import { authMiddleware } from '@/shared/middleware/auth.middleware';
import { roleGuard } from '@/shared/middleware/roleGuard.middleware';

const router = Router();

router.post('/adjust', authMiddleware, roleGuard(['super_admin', 'inventory_manager', 'supervisor']), InventoryController.adjustStock);
router.get('/outlet/:outletId', authMiddleware, InventoryController.getInventory);
router.get('/summary/:outletId', authMiddleware, InventoryController.getSummary);
router.get('/movements', authMiddleware, InventoryController.getMovements);

router.post('/transfer', authMiddleware, roleGuard(['super_admin', 'inventory_manager', 'supervisor']), InventoryController.initiateTransfer);
router.post('/transfer/:id/confirm', authMiddleware, roleGuard(['super_admin', 'inventory_manager', 'supervisor']), InventoryController.confirmTransfer);

export default router;
