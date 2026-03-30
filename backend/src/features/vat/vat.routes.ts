import { Router } from 'express';
import { VatController } from './vat.controller';
import { authMiddleware } from '@/shared/middleware/auth.middleware';
import { roleGuard } from '@/shared/middleware/roleGuard.middleware';

const router = Router();
const mgmtRoles = ['super_admin', 'supervisor', 'cashier'];

router.get('/', authMiddleware, VatController.getAll);
router.post('/', authMiddleware, roleGuard(['super_admin']), VatController.create);
router.put('/:id', authMiddleware, roleGuard(['super_admin']), VatController.update);
router.delete('/:id', authMiddleware, roleGuard(['super_admin']), VatController.delete);

router.get('/report', authMiddleware, roleGuard(mgmtRoles), VatController.getReport);

export { router as vatRouter };
