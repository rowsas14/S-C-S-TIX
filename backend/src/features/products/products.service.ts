import { prisma } from '@/shared/prisma/client';
import { createCategorySchema, createProductSchema, updateProductSchema } from './products.schema';
import { z } from 'zod';

export class ProductsService {
  // Categories
  static async createCategory(data: z.infer<typeof createCategorySchema>) {
    return prisma.category.create({ data });
  }

  static async getCategories() {
    return prisma.category.findMany({
      include: { 
        _count: { select: { products: true } },
        children: true
      },
    });
  }

  static async updateCategory(id: number, data: z.infer<typeof createCategorySchema>) {
    return prisma.category.update({
      where: { id },
      data,
    });
  }

  static async deleteCategory(id: number) {
    // Check if it has products or children
    const count = await prisma.product.count({ where: { categoryId: id } });
    if (count > 0) throw new Error('CATEGORY_HAS_PRODUCTS');
    
    const childrenCount = await prisma.category.count({ where: { parentId: id } });
    if (childrenCount > 0) throw new Error('CATEGORY_HAS_CHILDREN');

    return prisma.category.delete({ where: { id } });
  }

  // Products
  static async createProduct(data: z.infer<typeof createProductSchema>) {
    const { variants, barcode, ...productData } = data;
    
    return prisma.$transaction(async (tx) => {
      // 1. Validate Barcode Uniqueness
      if (barcode) {
        const existingBarcode = await tx.productBarcode.findFirst({
          where: { barcode }
        });
        if (existingBarcode) throw new Error('BARCODE_ALREADY_EXISTS');
      }

      // 2. Create Product
      const product = await tx.product.create({
        data: {
          ...productData as any,
          retailPrice: productData.retailPrice.toString(),
          costPrice: productData.costPrice.toString(),
          taxRate: productData.taxRate?.toString() || '0',
          ...(barcode ? {
            barcodes: { create: [{ barcode }] }
          } : {})
        },
      });

      // 3. Create Variants
      if (variants && variants.length > 0) {
        for (const v of variants) {
          if (v.barcode) {
            const existingVBarcode = await tx.productBarcode.findFirst({
              where: { barcode: v.barcode }
            });
            if (existingVBarcode) throw new Error('VARIANT_BARCODE_ALREADY_EXISTS');
          }

          const newVariant = await tx.productVariant.create({
            data: {
              productId: product.id,
              sku: v.sku,
              variantName: v.variantName || '',
              retailPrice: v.retailPrice ? v.retailPrice.toString() : null,
              isLimited: v.isLimited || false,
            },
          });

          if (v.barcode) {
            await tx.productBarcode.create({
              data: { barcode: v.barcode, productId: product.id, variantId: newVariant.id }
            });
          }
        }
      }

      return product;
    });
  }

  static async updateProduct(id: number, data: z.infer<typeof updateProductSchema>) {
    const { variants, barcode, ...productData } = data;

    return prisma.$transaction(async (tx) => {
      // 1. Delete ALL barcodes for this product upfront
      await tx.productBarcode.deleteMany({ where: { productId: id } });

      // 2. Update basic product info
      const product = await tx.product.update({
        where: { id },
        data: {
          ...productData as any,
          retailPrice: productData.retailPrice !== undefined ? productData.retailPrice.toString() : undefined,
          costPrice: productData.costPrice !== undefined ? productData.costPrice.toString() : undefined,
          taxRate: productData.taxRate !== undefined ? productData.taxRate.toString() : undefined,
        },
      });

      // 3. Recreate root barcode (single)
      if (barcode) {
        await tx.productBarcode.create({
          data: { barcode, productId: id }
        });
      }

      // 4. Handle variants
      if (variants) {
        for (const v of variants) {
          let variantId: number;

          if (v.id) {
            await tx.productVariant.update({
              where: { id: v.id },
              data: {
                sku: v.sku,
                variantName: v.variantName,
                retailPrice: v.retailPrice !== undefined && v.retailPrice !== null ? v.retailPrice.toString() : null,
                isLimited: v.isLimited,
                imageUrl: v.imageUrl,
              }
            });
            variantId = v.id;
          } else {
            const newVariant = await tx.productVariant.create({
              data: {
                productId: id,
                sku: v.sku,
                variantName: v.variantName || '',
                retailPrice: v.retailPrice !== undefined && v.retailPrice !== null ? v.retailPrice.toString() : null,
                isLimited: v.isLimited || false,
                imageUrl: v.imageUrl,
              },
            });
            variantId = newVariant.id;
          }

          // Create single variant barcode
          if (v.barcode) {
            await tx.productBarcode.create({
              data: { barcode: v.barcode, productId: id, variantId }
            });
          }
        }
      }

      return product;
    });
  }

  static async deleteProduct(id: number) {
    // Soft delete/deactivate
    return prisma.product.update({
      where: { id },
      data: { status: 'inactive' }
    });
  }

  static async getProductById(id: number) {
    return prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        variants: { include: { barcodes: true } },
        barcodes: true,
        vatRate: true
      }
    });
  }

  static async getProducts(filters: { categoryId?: number; status?: string; search?: string; outletId?: number }) {
    const { categoryId, status, search, outletId } = filters;
    
    const products = await prisma.product.findMany({
      where: {
        categoryId,
        status,
        OR: search ? [
          { name: { contains: search } },
          { sku: { contains: search } },
          { barcodes: { some: { barcode: { contains: search } } } },
          { variants: { some: { sku: { contains: search } } } }
        ] : undefined
      },
      include: {
        category: true,
        variants: { 
          include: { 
            barcodes: true,
            outletPricing: outletId ? { where: { outletId } } : false,
            inventory: outletId ? { where: { outletId } } : true
          } 
        },
        barcodes: true,
        vatRate: true,
        outletPricing: outletId ? { where: { outletId } } : false,
        inventory: outletId ? { where: { outletId } } : true
      },
      orderBy: { createdAt: 'desc' } as any,
    });

    // If outletId is provided, we map the outlet-specific price as the effective price
    if (outletId) {
        return products.map(p => {
            const op = p.outletPricing?.[0];
            const effectivePrice = op ? Number(op.price) : Number(p.retailPrice);
            
            return {
                ...p,
                retailPrice: effectivePrice,
                variants: p.variants.map(v => {
                    const vop = v.outletPricing?.[0];
                    const vEffectivePrice = vop ? Number(vop.price) : Number(v.retailPrice || p.retailPrice);
                    return { ...v, retailPrice: vEffectivePrice };
                })
            };
        });
    }

    return products;
  }

  static async getProductBySku(sku: string, outletId?: number) {
      const product = await prisma.product.findFirst({
          where: {
              OR: [
                  { sku },
                  { variants: { some: { sku } } },
                  { barcodes: { some: { barcode: sku } } },
                  { variants: { some: { barcodes: { some: { barcode: sku } } } } }
              ]
          },
          include: {
              variants: {
                  include: {
                      barcodes: true,
                      outletPricing: outletId ? { where: { outletId } } : false
                  }
              },
              category: true,
              vatRate: true,
              outletPricing: outletId ? { where: { outletId } } : false,
              barcodes: true
          }
      });

      if (product && outletId) {
          const op = product.outletPricing?.[0];
          const effectivePrice = op ? Number(op.price) : Number(product.retailPrice);
          return {
              ...product,
              retailPrice: effectivePrice,
              variants: product.variants.map(v => {
                  const vop = (v as any).outletPricing?.[0];
                  const vEffectivePrice = vop ? Number(vop.price) : Number(v.retailPrice || product.retailPrice);
                  return { ...v, retailPrice: vEffectivePrice };
              })
          };
      }

      return product;
  }

  static async getProductByBarcode(barcode: string, outletId?: number) {
      const barcodeRecord = await prisma.productBarcode.findUnique({
          where: { barcode },
          include: {
              product: {
                  include: {
                      category: true,
                      vatRate: true,
                      outletPricing: outletId ? { where: { outletId } } : false
                  }
              },
              variant: {
                  include: {
                      product: {
                          include: {
                              category: true,
                              vatRate: true,
                              outletPricing: outletId ? { where: { outletId } } : false
                          }
                      },
                      outletPricing: outletId ? { where: { outletId } } : false
                  }
              }
          }
      });

      if (!barcodeRecord) return null;

      // Normalize logic for price fallback
      if (barcodeRecord.variant) {
          const v = barcodeRecord.variant;
          const p = v.product;
          
          if (!p) return null; // Should not happen with valid relations

          const vop = (v as any).outletPricing?.[0];
          const vEffectivePrice = vop ? Number(vop.price) : Number(v.retailPrice || p.retailPrice);
          
          return {
              ...p,
              selectedVariant: { ...v, retailPrice: vEffectivePrice },
              retailPrice: vEffectivePrice // For POS ease
          };
      }

      if (barcodeRecord.product) {
          const p = barcodeRecord.product;
          const op = p.outletPricing?.[0];
          const effectivePrice = op ? Number(op.price) : Number(p.retailPrice);
          
          return {
              ...p,
              retailPrice: effectivePrice
          };
      }

      return null;
  }
}
