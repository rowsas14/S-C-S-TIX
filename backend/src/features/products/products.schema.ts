import { z } from 'zod';

export const createCategorySchema = z.object({
  name: z.string().min(1),
  parentId: z.number().optional().nullable(),
  imageUrl: z.string().url().optional().nullable().or(z.literal('')),
});

export const createProductSchema = z.object({
  sku: z.string().min(3),
  name: z.string().min(1),
  shortDescription: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  categoryId: z.number().optional().nullable(),
  retailPrice: z.number().min(0),
  costPrice: z.number().min(0).default(0),
  taxRate: z.number().min(0).max(100).default(0),
  imageUrl: z.string().url().optional().nullable().or(z.literal('')),
  hasSerial: z.boolean().default(false),
  isLimited: z.boolean().default(false),
  barcode: z.string().optional().nullable(),
  vatRateId: z.number().optional().nullable(),
  variants: z.array(z.object({
    sku: z.string().min(3),
    variantName: z.string().default(''),
    retailPrice: z.number().min(0).optional().nullable(),
    isLimited: z.boolean().default(false),
    imageUrl: z.string().url().optional().nullable().or(z.literal('')),
    barcode: z.string().optional().nullable(),
  })).optional(),
});

export const updateProductSchema = createProductSchema.partial().extend({
    variants: z.array(z.object({
        id: z.number().optional(),
        sku: z.string().min(3),
        variantName: z.string().default(''),
        retailPrice: z.number().min(0).optional().nullable(),
        isLimited: z.boolean().default(false),
        imageUrl: z.string().url().optional().nullable().or(z.literal('')),
        barcode: z.string().optional().nullable(),
    })).optional(),
});
