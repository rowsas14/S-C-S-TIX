import { z } from 'zod';

export const vatRateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  ratePercent: z.number().min(0, 'Rate must be positive'),
  isActive: z.boolean().default(true),
});

export const updateVatRateSchema = vatRateSchema.partial();
