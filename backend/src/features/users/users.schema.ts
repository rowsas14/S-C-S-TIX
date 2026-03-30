import { z } from 'zod';

export const createUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  roleId: z.number(),
  phone: z.string().optional(),
  outletId: z.number().optional(),
});

export const updateUserSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  roleId: z.number().optional(),
  phone: z.string().nullable().optional(),
  status: z.enum(['active', 'inactive']).optional(),
  password: z.string().min(6).optional(),
});

export const assignOutletSchema = z.object({
  userId: z.number(),
  outletId: z.number(),
});
