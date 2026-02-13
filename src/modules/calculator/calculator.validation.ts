import { z } from 'zod';

const MUN_KG = 40;

/** Compute & Create: same body. Compute = preview, Create = save (token se from) */
export const calculatorComputeSchema = z.object({
  toPartyId: z.number().int().positive(),
  productId: z.number().int().positive(),
  bags: z.number().int().positive(),
  weights: z.array(z.number().positive()).min(1, 'At least one weight required'),
  ratePerMun: z.number().positive(),
  isLoan: z.boolean(),
});

export const calculatorCreateEntrySchema = calculatorComputeSchema.extend({
  note: z.string().max(300).optional(),
});

export type CalculatorComputeInput = z.infer<typeof calculatorComputeSchema>;
export type CalculatorCreateEntryInput = z.infer<typeof calculatorCreateEntrySchema>;

export function computeFromCalculator(weights: number[], ratePerMun: number): { totalWeight: number; totalAmount: number; ratePerKg: number } {
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const totalAmount = (totalWeight / MUN_KG) * ratePerMun;
  const ratePerKg = totalWeight > 0 ? totalAmount / totalWeight : 0;
  return { totalWeight, totalAmount, ratePerKg };
}
