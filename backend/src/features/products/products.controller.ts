import { Request, Response } from 'express';
import { ProductsService } from './products.service';
import { createCategorySchema, createProductSchema, updateProductSchema } from './products.schema';
import { success, error } from '@/shared/utils/response';
import { z } from 'zod';

export class ProductsController {
  // Categories
  static async createCategory(req: Request, res: Response) {
    try {
      const result = createCategorySchema.safeParse(req.body);
      if (!result.success) return error(res, 'Invalid input', 'BAD_REQUEST', 400);
      const category = await ProductsService.createCategory(result.data);
      return success(res, category, 201);
    } catch (err) {
      return error(res, 'Could not create category', 'SERVER_ERROR', 500);
    }
  }

  static async getCategories(req: Request, res: Response) {
    try {
      const categories = await ProductsService.getCategories();
      return success(res, categories);
    } catch (err) {
      return error(res, 'Could not fetch categories', 'SERVER_ERROR', 500);
    }
  }

  static async updateCategory(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const result = createCategorySchema.safeParse(req.body);
      if (!result.success) return error(res, 'Invalid input', 'BAD_REQUEST', 400);
      const category = await ProductsService.updateCategory(id, result.data);
      return success(res, category);
    } catch (err) {
      return error(res, 'Could not update category', 'SERVER_ERROR', 500);
    }
  }

  static async deleteCategory(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      await ProductsService.deleteCategory(id);
      return success(res, { message: 'Category deleted' });
    } catch (err: any) {
      if (err.message === 'CATEGORY_HAS_PRODUCTS') {
        return error(res, 'Cannot delete category with associated products', 'CONFLICT', 409);
      }
      return error(res, 'Could not delete category', 'SERVER_ERROR', 500);
    }
  }

  // Products
  static async createProduct(req: Request, res: Response) {
    try {
      const result = createProductSchema.safeParse(req.body);
      if (!result.success) {
        console.error('Validation failed for createProduct:', result.error.format());
        return error(res, 'Invalid input', 'BAD_REQUEST', 400);
      }
      const product = await ProductsService.createProduct(result.data);
      return success(res, product, 201);
    } catch (err: any) {
      if (err.message === 'BARCODE_ALREADY_EXISTS') {
          return error(res, 'Barcode already in use', 'CONFLICT', 409);
      }
      return error(res, 'Could not create product', 'SERVER_ERROR', 500);
    }
  }

  static async getProducts(req: Request, res: Response) {
    try {
      const filters = {
        categoryId: req.query.categoryId ? parseInt(req.query.categoryId as string) : undefined,
        status: req.query.status as string,
        search: req.query.search as string,
        outletId: req.query.outletId ? parseInt(req.query.outletId as string) : undefined,
      };
      const products = await ProductsService.getProducts(filters);
      return success(res, products);
    } catch (err) {
      return error(res, 'Could not fetch products', 'SERVER_ERROR', 500);
    }
  }

  static async getProduct(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const product = await ProductsService.getProductById(id);
      if (!product) return error(res, 'Product not found', 'NOT_FOUND', 404);
      return success(res, product);
    } catch (err) {
      return error(res, 'Could not fetch product', 'SERVER_ERROR', 500);
    }
  }

  static async getProductByBarcode(req: Request, res: Response) {
      try {
          const barcode = req.params.barcode;
          const outletId = req.query.outletId ? parseInt(req.query.outletId as string) : undefined;
          const product = await ProductsService.getProductByBarcode(barcode, outletId);
          if (!product) return error(res, 'Product not found', 'NOT_FOUND', 404);
          return success(res, product);
      } catch (err) {
          return error(res, 'Error looking up barcode', 'SERVER_ERROR', 500);
      }
  }

  static async updateProduct(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      console.log('=== UPDATE PRODUCT RAW BODY ===', JSON.stringify(req.body, null, 2));
      const data = updateProductSchema.parse(req.body);
      const product = await ProductsService.updateProduct(id, data);
      return success(res, product);
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        console.error('Validation failed for updateProduct:', err.format());
        return error(res, `Validation failed: ${JSON.stringify(err.format())}`, 'VALIDATION_ERROR', 400);
      }
      console.error('Error in updateProduct:', err);
      return error(res, err.message || 'Could not update product', 'SERVER_ERROR', 500);
    }
  }

  static async deleteProduct(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      await ProductsService.deleteProduct(id);
      return success(res, { message: 'Product deactivated' });
    } catch (err) {
      return error(res, 'Could not deactivate product', 'SERVER_ERROR', 500);
    }
  }
}
