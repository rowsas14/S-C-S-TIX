import { Router } from 'express';
import { ProductsController } from './products.controller';
import { authMiddleware } from '@/shared/middleware/auth.middleware';
import { roleGuard } from '@/shared/middleware/roleGuard.middleware';

const router = Router();

// Categories
router.post('/categories', authMiddleware, roleGuard(['super_admin', 'inventory_manager']), ProductsController.createCategory);
router.get('/categories', authMiddleware, ProductsController.getCategories);
router.put('/categories/:id', authMiddleware, roleGuard(['super_admin', 'inventory_manager']), ProductsController.updateCategory);
router.delete('/categories/:id', authMiddleware, roleGuard(['super_admin', 'inventory_manager']), ProductsController.deleteCategory);

// Products
router.get('/barcode/:barcode', authMiddleware, ProductsController.getProductByBarcode);
router.post('/', authMiddleware, roleGuard(['super_admin']), ProductsController.createProduct);
router.get('/', authMiddleware, ProductsController.getProducts);
router.get('/:id', authMiddleware, ProductsController.getProduct);
router.put('/:id', authMiddleware, roleGuard(['super_admin']), ProductsController.updateProduct);
router.delete('/:id', authMiddleware, roleGuard(['super_admin']), ProductsController.deleteProduct);

export default router;
