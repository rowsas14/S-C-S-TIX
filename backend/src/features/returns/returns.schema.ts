import { z } from 'zod';

export const processReturnSchema = z.object({
  saleRef: z.string(),
  outletId: z.number(),
  tillSessionId: z.number(),
  reason: z.string().optional(),
  items: z.array(z.object({
    saleLineId: z.number(),
    qty: z.number().positive(),
    restock: z.boolean().default(true),
  })).min(1),
  refundMethod: z.enum(['cash', 'card', 'store_credit']),
});

export const processExchangeSchema = z.object({
  saleRef: z.string(),
  outletId: z.number(),
  tillSessionId: z.number(),
  reason: z.string().optional(),
  returnItems: z.array(z.object({
    saleLineId: z.number(),
    qty: z.number().positive(),
    restock: z.boolean().default(true),
  })).min(1),
  newItems: z.array(z.object({
    productId: z.number(),
    variantId: z.number().nullable().optional(),
    qty: z.number().positive(),
    price: z.number().min(0),
  })),
  payments: z.array(z.object({
    method: z.enum(['cash', 'card', 'store_credit']),
    amount: z.number().positive(),
  })).optional(), // customer pays difference
  refundMethod: z.enum(['cash', 'card', 'store_credit']).optional(), // we refund difference
});
