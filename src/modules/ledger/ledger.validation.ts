import { z } from 'zod';

export const createManualLedgerSchema = z.object({
  partyId: z.number().int().positive(),
  debit: z.number().nonnegative().default(0),
  credit: z.number().nonnegative().default(0),
  note: z.string().max(200).optional(),
}).refine((d) => d.debit > 0 || d.credit > 0, { message: 'Either debit or credit must be > 0' });

export const listLedgerQuerySchema = z.object({
  partyId: z.string().transform(Number), // required for list by party
  page: z.string().transform(Number).optional(),
  limit: z.string().transform(Number).optional(),
});

export type CreateManualLedgerInput = z.infer<typeof createManualLedgerSchema>;
export type ListLedgerQuery = z.infer<typeof listLedgerQuerySchema>;
