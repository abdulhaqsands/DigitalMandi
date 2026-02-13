import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(1).max(100),
  unit: z.string().min(1).max(20),
});

export const updateProductSchema = createProductSchema.partial();

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
