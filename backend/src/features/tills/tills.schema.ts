import { z } from 'zod';

export const createTillSchema = z.object({
  outletId: z.number(),
  name: z.string().min(1, "Till name is required"),
});

export const updateTillSchema = z.object({
  name: z.string().min(1).optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

export const openSessionSchema = z.object({
  tillId: z.coerce.number(),
  openingFloat: z.coerce.number().min(0, "Opening float cannot be negative"),
  openingNote: z.string().optional(),
});

export const closeSessionSchema = z.object({
  closingCash: z.coerce.number().min(0, "Closing cash cannot be negative"),
});

export const cashMovementSchema = z.object({
  amount: z.coerce.number().positive("Amount must be greater than zero"),
  reason: z.string().min(2, "A valid reason must be provided for cash movements"),
});
