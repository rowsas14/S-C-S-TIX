import { z } from 'zod';

export const initSaleSchema = z.object({
  tillSessionId: z.number(),
});

export const addItemSchema = z.object({
  productId: z.number().optional(),
  variantId: z.number().optional().nullable(),
  barcode: z.string().optional(),
  qty: z.number().positive(),
});

export const updateItemSchema = z.object({
  qty: z.number().min(0), // 0 to remove
});

export const applyDiscountSchema = z.object({
  discountType: z.enum(['fixed', 'percentage']),
  amount: z.number().positive(),
  reason: z.string().min(1),
});

export const applyPromoSchema = z.object({
  code: z.string().min(1),
});

export const completeSaleSchema = z.object({
  payments: z.array(z.object({
    method: z.string(),
    amount: z.number().positive(),
  })).min(1),
});

export const voidSaleSchema = z.object({
  reason: z.string().optional(),
});
