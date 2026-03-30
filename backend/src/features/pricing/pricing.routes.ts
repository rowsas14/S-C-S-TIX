import { Router } from 'express';
import { PricingController } from './pricing.controller';
import { authMiddleware } from '@/shared/middleware/auth.middleware';
import { roleGuard } from '@/shared/middleware/roleGuard.middleware';

const router = Router();

const adminRoles = ['super_admin'];
const supervisorRoles = ['super_admin', 'supervisor'];
const allRoles = ['super_admin', 'cashier', 'supervisor'];

// Price Resolution (#78)
router.get('/resolve/:outletId/:productId', authMiddleware, roleGuard(allRoles), PricingController.resolvePrice);

// Outlet Pricing (#73)
router.get('/outlet/:outletId', authMiddleware, roleGuard(supervisorRoles), PricingController.getOutletPricing);
router.post('/outlet', authMiddleware, roleGuard(supervisorRoles), PricingController.setOutletPrice);
router.delete('/outlet/:id', authMiddleware, roleGuard(supervisorRoles), PricingController.deleteOutletPrice);

// Promotions (#74)
router.get('/promotions', authMiddleware, roleGuard(allRoles), PricingController.getPromotions);
router.post('/promotions', authMiddleware, roleGuard(allRoles), PricingController.createPromotion);
router.patch('/promotions/:id/status', authMiddleware, roleGuard(supervisorRoles), PricingController.updatePromotionStatus);

// Promo Code Validation (#75)
router.post('/promo-code/validate', authMiddleware, roleGuard(allRoles), PricingController.validatePromoCode);

// Manual Discount (#76) — supervisor only
router.post('/discount', authMiddleware, roleGuard(supervisorRoles), PricingController.applyManualDiscount);

// Price Override (#77) — supervisor only
router.post('/override', authMiddleware, roleGuard(supervisorRoles), PricingController.overridePrice);

// Promotion Requests (UI/UX enhancement)
router.post('/requests', authMiddleware, roleGuard(allRoles), PricingController.createPromotionRequest);
router.get('/requests/my-status', authMiddleware, roleGuard(allRoles), PricingController.getMyPromotionRequests);
router.get('/requests/pending', authMiddleware, roleGuard(supervisorRoles), PricingController.getPendingPromotionRequests);
router.patch('/requests/:id/resolve', authMiddleware, roleGuard(supervisorRoles), PricingController.resolvePromotionRequest);

export { router as pricingRouter };
