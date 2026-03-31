import { Router } from 'express';
import { TillsController } from './tills.controller';
import { authMiddleware } from '../../shared/middleware/auth.middleware';
import { roleGuard } from '../../shared/middleware/roleGuard.middleware';

const router = Router();

// Route inside the till feature, but often called as /api/outlets/:id/tills
// However, the spec says POST /api/outlets/:id/tills
// Let's create a flexible structure

router.post('/', authMiddleware, roleGuard(['super_admin']), TillsController.createTill);
router.get('/outlet/:id', authMiddleware, TillsController.getOutletTills);
router.put('/:id', authMiddleware, roleGuard(['super_admin']), TillsController.updateTill);
router.delete('/:id', authMiddleware, roleGuard(['super_admin']), TillsController.deleteTill);

// Session Management
// Base pattern: /api/tills/sessions
router.post('/sessions/open', authMiddleware, TillsController.openSession);
router.post('/sessions/:id/close', authMiddleware, TillsController.closeSession);
router.get('/sessions/active/:tillId', authMiddleware, TillsController.getActiveSession);

// Cash Movements (Cashier / Supervisor / Admin)
router.post('/sessions/:id/lift', authMiddleware, roleGuard(['cashier', 'supervisor', 'super_admin', 'store_admin']), TillsController.liftCash);
router.post('/sessions/:id/drop', authMiddleware, roleGuard(['cashier', 'supervisor', 'super_admin', 'store_admin']), TillsController.dropCash);

// Querying Sessions
router.get('/sessions', authMiddleware, roleGuard(['supervisor', 'super_admin', 'store_admin']), TillsController.getSessions);
router.get('/sessions/:id', authMiddleware, roleGuard(['supervisor', 'super_admin', 'store_admin']), TillsController.getSessionDetails);

export default router;
