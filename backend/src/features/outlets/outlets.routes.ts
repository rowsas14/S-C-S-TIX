import { Router } from 'express';
import { OutletsController } from './outlets.controller';
import { authMiddleware } from '../../shared/middleware/auth.middleware';
import { roleGuard } from '../../shared/middleware/roleGuard.middleware';

const router = Router();

router.post('/', authMiddleware, roleGuard(['super_admin']), OutletsController.createOutlet);
router.get('/', authMiddleware, OutletsController.getOutlets);
router.get('/:id', authMiddleware, OutletsController.getOutlet);
router.put('/:id', authMiddleware, roleGuard(['super_admin']), OutletsController.updateOutlet);
router.patch('/:id/deactivate', authMiddleware, roleGuard(['super_admin']), OutletsController.deactivateOutlet);

export default router;
