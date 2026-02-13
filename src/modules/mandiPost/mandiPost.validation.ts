import { z } from 'zod';

export const createMandiPostSchema = z.object({
  productId: z.number().int().positive(),
  title: z.string().max(150).optional(),
  pricePerMun: z.number().positive(),
  quantity: z.number().positive().optional(),
  unit: z.string().max(20).optional().default('mun'),
  description: z.string().max(1000).optional(),
  expiryDate: z.union([z.string(), z.coerce.date()]).transform((s) => (s instanceof Date ? s : new Date(s))),
  contactPhone: z.string().max(20).optional(),
});

export const updateMandiPostSchema = createMandiPostSchema.partial().extend({
  expiryDate: z.union([z.string(), z.coerce.date()]).transform((s) => (s instanceof Date ? s : new Date(s))).optional(),
});

export const listMandiPostQuerySchema = z.object({
  productId: z.string().transform(Number).optional(),
  status: z.enum(['ACTIVE', 'EXPIRED', 'SOLD', 'CLOSED']).optional(),
  page: z.string().transform(Number).optional(),
  limit: z.string().transform(Number).optional(),
});

export type CreateMandiPostInput = z.infer<typeof createMandiPostSchema>;
export type UpdateMandiPostInput = z.infer<typeof updateMandiPostSchema>;
export type ListMandiPostQuery = z.infer<typeof listMandiPostQuerySchema>;
