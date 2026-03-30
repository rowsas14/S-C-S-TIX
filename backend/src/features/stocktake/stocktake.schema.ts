import { z } from 'zod';

export const startStocktakeSchema = z.object({
  outletId: z.number().int().positive(),
});

export const countLineSchema = z.object({
  countedQty: z.number().min(0),
});

export const completeStocktakeSchema = z.object({
  stocktakeId: z.number().int().positive(),
});
