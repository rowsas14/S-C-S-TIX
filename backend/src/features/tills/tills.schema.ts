import { z } from 'zod';

export const createTillSchema = z.object({
  outletId: z.number(),
  name: z.string().min(1, "Till name is required"),
});

export const updateTillSchema = z.object({
  name: z.string().min(1).optional(),
  status: z.enum(['active', 'inactive']).optional(),
});
