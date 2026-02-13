import { z } from 'zod';

export const createEntrySchema = z.object({
  productId: z.number().int().positive(),
  toPartyId: z.number().int().positive(), // maal lene wala (Exporter/Zamendar/Shop) – from = logged-in Arti ka shop
  quantity: z.number().positive(),
  rate: z.number().nonnegative(),
  isLoan: z.boolean().default(true),
  transportCost: z.number().nonnegative().optional(),
  commission: z.number().nonnegative().optional(),
});

export const updateEntrySchema = z.object({
  productId: z.number().int().positive().optional(),
  toPartyId: z.number().int().positive().optional(),
  quantity: z.number().positive().optional(),
  rate: z.number().nonnegative().optional(),
  isLoan: z.boolean().optional(),
  transportCost: z.number().nonnegative().optional().nullable(),
  commission: z.number().nonnegative().optional().nullable(),
});

export type CreateEntryInput = z.infer<typeof createEntrySchema>;
export type UpdateEntryInput = z.infer<typeof updateEntrySchema>;
