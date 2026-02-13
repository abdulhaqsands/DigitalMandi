import { z } from 'zod';

export const createZamendarAdvanceSchema = z.object({
  zamendarId: z.number().int().positive(),
  amount: z.number().positive(),
  note: z.string().max(300).optional(),
});

export const updateZamendarAdvanceSchema = z.object({
  amount: z.number().positive().optional(),
  note: z.string().max(300).optional().nullable(),
});

export type CreateZamendarAdvanceInput = z.infer<typeof createZamendarAdvanceSchema>;
export type UpdateZamendarAdvanceInput = z.infer<typeof updateZamendarAdvanceSchema>;
