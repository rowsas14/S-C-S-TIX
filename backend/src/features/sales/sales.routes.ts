import { Router } from 'express';
import { SalesController } from './sales.controller';
import { authMiddleware } from '@/shared/middleware/auth.middleware';
import { roleGuard } from '@/shared/middleware/roleGuard.middleware';

const router = Router();

const allowedRoles = ['super_admin', 'cashier', 'supervisor'];

// Core basket management
router.post('/', authMiddleware, roleGuard(allowedRoles), SalesController.initSale);
router.post('/:id/items', authMiddleware, roleGuard(allowedRoles), SalesController.addItem);
router.patch('/:id/items/:lineId', authMiddleware, roleGuard(allowedRoles), SalesController.updateItem);

// Discounts & Promos
router.post('/:id/discount', authMiddleware, roleGuard(['super_admin', 'supervisor']), SalesController.applyDiscount);
router.post('/:id/promo', authMiddleware, roleGuard(allowedRoles), SalesController.applyPromo);

// Status Management
router.get('/suspended/:sessionId', authMiddleware, roleGuard(allowedRoles), SalesController.getSuspendedSales);
router.post('/:id/suspend', authMiddleware, roleGuard(allowedRoles), SalesController.suspendSale);
router.post('/:id/resume', authMiddleware, roleGuard(allowedRoles), SalesController.resumeSale);

// Checkout & Void
router.post('/:id/pay', authMiddleware, roleGuard(allowedRoles), SalesController.completeSale);
router.post('/:id/void', authMiddleware, roleGuard(['super_admin', 'supervisor']), SalesController.voidSale);

// Receipts
router.get('/:id/receipt', authMiddleware, roleGuard(allowedRoles), SalesController.getReceipt);

// Search
router.get('/search', authMiddleware, roleGuard(allowedRoles), SalesController.searchSales);

export { router as salesRouter };
