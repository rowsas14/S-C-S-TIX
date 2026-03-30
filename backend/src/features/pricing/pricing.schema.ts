import { z } from 'zod';

export const setOutletPriceSchema = z.object({
  outletId: z.number(),
  productId: z.number(),
  variantId: z.number().nullable().optional(),
  price: z.number().min(0),
});

export const createPromotionSchema = z.object({
  name: z.string().min(1),
  code: z.string().optional(),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.number().positive(),
  minOrderValue: z.number().min(0).optional(),
  productId: z.number().nullable().optional(),
  validFrom: z.string(), // ISO date
  validTo: z.string(),
});

export const validatePromoSchema = z.object({
  code: z.string().min(1),
  total: z.number().min(0).optional(),
});

export const manualDiscountSchema = z.object({
  saleId: z.number(),
  discountType: z.enum(['percentage', 'fixed']),
  amount: z.number().positive(),
  reason: z.string().optional(),
});

export const priceOverrideSchema = z.object({
  saleLineId: z.number(),
  newPrice: z.number().min(0),
  reason: z.string().optional(),
});

export const createPromotionRequestSchema = z.object({
  type: z.enum(['ITEM', 'CART']),
  productId: z.number().nullable().optional(),
  variantId: z.number().nullable().optional(),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.number().positive(),
  referenceValue: z.number().min(0).optional(),
  quantity: z.number().min(0).optional(),
  reason: z.string().min(1),
  notes: z.string().optional(),
  cartData: z.array(z.any()).optional(),
});

export const resolvePromotionRequestSchema = z.object({
  status: z.enum(['approved', 'rejected']),
});
