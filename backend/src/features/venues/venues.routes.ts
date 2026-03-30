import { Router } from 'express';
import { VenuesController } from './venues.controller';
import { authMiddleware } from '../../shared/middleware/auth.middleware';
import { roleGuard } from '../../shared/middleware/roleGuard.middleware';

const router = Router();

router.post('/', authMiddleware, roleGuard(['super_admin']), VenuesController.createVenue);
router.get('/', authMiddleware, VenuesController.getVenues);
router.get('/:id', authMiddleware, VenuesController.getVenue);
router.put('/:id', authMiddleware, roleGuard(['super_admin']), VenuesController.updateVenue);
router.patch('/:id/deactivate', authMiddleware, roleGuard(['super_admin']), VenuesController.deactivateVenue);

export default router;
