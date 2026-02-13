import { z } from 'zod';

export const inSourceTypeEnum = z.enum(['ENTRY', 'PARTY_PAYMENT', 'OTHER']);
export const outTypeEnum = z.enum(['BANK_DEPOSIT', 'PARTY_REPAY', 'EXPENSE']);

export const createInRecordSchema = z.object({
  amount: z.number().positive(),
  sourceType: inSourceTypeEnum,
  entryId: z.number().int().positive().optional(),
  partyId: z.number().int().positive().optional(),
  bankPartyId: z.number().int().positive().optional(),
  nameOrNote: z.string().max(200).optional(),
  note: z.string().max(300).optional(),
});

export const updateInRecordSchema = createInRecordSchema.partial();

export const createOutRecordSchema = z.object({
  amount: z.number().positive(),
  type: outTypeEnum,
  partyId: z.number().int().positive().optional(),
  bankPartyId: z.number().int().positive().optional(),
  title: z.string().max(100).optional(),
  nameOrNote: z.string().max(200).optional(),
  note: z.string().max(300).optional(),
});

export const updateOutRecordSchema = createOutRecordSchema.partial();

export const listInOutQuerySchema = z.object({
  page: z.string().transform(Number).optional(),
  limit: z.string().transform(Number).optional(),
  partyId: z.string().transform(Number).optional(),
});

export type CreateInRecordInput = z.infer<typeof createInRecordSchema>;
export type UpdateInRecordInput = z.infer<typeof updateInRecordSchema>;
export type CreateOutRecordInput = z.infer<typeof createOutRecordSchema>;
export type UpdateOutRecordInput = z.infer<typeof updateOutRecordSchema>;
export type ListInOutQuery = z.infer<typeof listInOutQuerySchema>;
