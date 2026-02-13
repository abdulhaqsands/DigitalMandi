import { z } from 'zod';

export const partyTypeEnum = z.enum(['ZAMENDAR', 'EXPORTER', 'SHOP', 'BANK']);

export const createPartySchema = z.object({
  name: z.string().min(1).max(100),
  phone: z.string().max(20).optional(),
  type: partyTypeEnum,
  nic: z.string().max(30).optional(),
  address: z.string().max(200).optional(),
  shopName: z.string().max(100).optional(),
  bankName: z.string().max(100).optional(),
  accountNo: z.string().max(50).optional(),
  linkedPartyId: z.number().int().positive().optional(), // BANK: dropdown - Exporter/Zamendar/Shop; null = simple user
  openingBalance: z.number().default(0),
  status: z.boolean().default(true),
  notes: z.string().max(500).optional(),
  limitAmount: z.number().optional(),
});

export const updatePartySchema = createPartySchema.partial();

export const listPartyQuerySchema = z.object({
  type: partyTypeEnum.optional(),
  page: z.string().transform(Number).optional(),
  limit: z.string().transform(Number).optional(),
});

export type CreatePartyInput = z.infer<typeof createPartySchema>;
export type UpdatePartyInput = z.infer<typeof updatePartySchema>;
export type ListPartyQuery = z.infer<typeof listPartyQuerySchema>;
