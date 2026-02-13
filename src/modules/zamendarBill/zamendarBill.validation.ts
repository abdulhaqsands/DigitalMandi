import { z } from 'zod';

export const bazgarSchema = z.object({
  bazgarName: z.string().min(1).max(100),
  boriCount: z.number().positive(),
  commissionPerBori: z.number().nonnegative().optional(),
  commissionTotal: z.number().nonnegative(),
  note: z.string().max(200).optional(),
});

export const createZamendarBillSchema = z.object({
  zamendarId: z.number().int().positive(),
  totalBori: z.number().positive(),
  kiraya: z.number().nonnegative().default(0),
  mazdori: z.number().nonnegative().default(0),
  note: z.string().max(300).optional(),
  bazgars: z.array(bazgarSchema).min(1, 'At least one bazgar required'),
});

export const updateZamendarBillSchema = z.object({
  zamendarId: z.number().int().positive().optional(),
  totalBori: z.number().positive().optional(),
  kiraya: z.number().nonnegative().optional(),
  mazdori: z.number().nonnegative().optional(),
  note: z.string().max(300).optional(),
  bazgars: z.array(bazgarSchema).optional(),
});

export type CreateZamendarBillInput = z.infer<typeof createZamendarBillSchema>;
export type UpdateZamendarBillInput = z.infer<typeof updateZamendarBillSchema>;
