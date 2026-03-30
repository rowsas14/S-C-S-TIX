import { z } from 'zod';

export const createOutletSchema = z.object({
  venueId: z.number(),
  name: z.string().min(1, "Outlet name is required"),
  type: z.enum(['shop', 'counter', 'kiosk', 'back_office']),
});

export const updateOutletSchema = z.object({
  venueId: z.number().optional(),
  name: z.string().min(1).optional(),
  type: z.enum(['shop', 'counter', 'kiosk', 'back_office']).optional(),
  status: z.enum(['active', 'inactive']).optional(),
});
