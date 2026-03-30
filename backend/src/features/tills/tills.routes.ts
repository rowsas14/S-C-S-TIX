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
router.post('/sessions/open', authMiddleware, TillsController.openSession);
router.post('/sessions/:id/close', authMiddleware, TillsController.closeSession);
router.get('/sessions/active/:tillId', authMiddleware, TillsController.getActiveSession);

export default router;
