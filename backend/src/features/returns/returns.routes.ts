import { Router } from 'express';
import { ReturnsController } from './returns.controller';
import { authMiddleware } from '@/shared/middleware/auth.middleware';
import { roleGuard } from '@/shared/middleware/roleGuard.middleware';

const router = Router();
const allowedRoles = ['super_admin', 'cashier', 'supervisor'];

router.get('/', authMiddleware, roleGuard(allowedRoles), ReturnsController.getReturns);
router.post('/', authMiddleware, roleGuard(allowedRoles), ReturnsController.processReturn);
router.post('/exchange', authMiddleware, roleGuard(allowedRoles), ReturnsController.processExchange);

export { router as returnsRouter };
