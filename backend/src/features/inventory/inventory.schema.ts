import { z } from 'zod';

export const stockAdjustmentSchema = z.object({
  outletId: z.number(),
  productId: z.number(),
  variantId: z.number().optional().nullable(),
  type: z.enum(['receive', 'adjustment', 'transfer_in', 'transfer_out', 'damage', 'return']),
  qty: z.number(), // Use positive for additions, negative for deductions (or handle inside service)
  referenceId: z.number().optional().nullable(),
  referenceType: z.string().optional().nullable(),
});

export const stockTransferSchema = z.object({
  fromOutletId: z.number(),
  toOutletId: z.number(),
  productId: z.number(),
  variantId: z.number().optional().nullable(),
  qty: z.number().positive(),
});
