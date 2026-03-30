import { Router } from 'express';
import { UsersController } from './users.controller';
import { authMiddleware } from '@/shared/middleware/auth.middleware';
import { roleGuard } from '@/shared/middleware/roleGuard.middleware';

const router = Router();

router.post('/', authMiddleware, roleGuard(['super_admin']), UsersController.createUser);
router.get('/', authMiddleware, roleGuard(['super_admin', 'supervisor']), UsersController.getUsers);
router.get('/roles', authMiddleware, UsersController.getRoles);

router.get('/:id', authMiddleware, UsersController.getUser);
router.patch('/:id', authMiddleware, roleGuard(['super_admin']), UsersController.updateUser);
router.put('/:id', authMiddleware, roleGuard(['super_admin']), UsersController.updateUser);
router.patch('/:id/deactivate', authMiddleware, UsersController.deactivateUser);
router.patch('/:id/activate', authMiddleware, UsersController.activateUser);
router.delete('/:id', authMiddleware, roleGuard(['super_admin']), UsersController.deleteUser);

router.post('/outlets', authMiddleware, roleGuard(['super_admin', 'supervisor']), UsersController.assignOutlet);
router.delete('/:userId/outlets/:outletId', authMiddleware, roleGuard(['super_admin', 'supervisor']), UsersController.removeOutlet);

export default router;
