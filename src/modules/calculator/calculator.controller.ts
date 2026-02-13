import { Request, Response } from 'express';
import { calculatorService } from './calculator.service';
import type { CalculatorComputeInput, CalculatorCreateEntryInput } from './calculator.validation';

function body<T>(req: Request): T {
  return (req as any)._validated_body as T;
}

export const calculatorController = {
  /** Live compute: same body as create. Response for preview – create me pass karo to save. */
  async compute(req: Request, res: Response) {
    const data = body<CalculatorComputeInput>(req);
    const result = calculatorService.compute(data);
    res.json({ success: true, data: result });
  },

  /** Create entry from calculator sheet (bori, weights, rate per mun, party, cash/loan) */
  async createEntry(req: Request, res: Response) {
    if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
    const data = body<CalculatorCreateEntryInput>(req);
    const entry = await calculatorService.createEntry(data, req.user.id, req.user.role);
    res.status(201).json({ success: true, data: entry });
  },

  /** Dropdown: Zamendar, Exporter, Shop list (jinki entry he / select kar sakte he) */
  async getParties(req: Request, res: Response) {
    const result = await calculatorService.getPartiesForDropdown();
    res.json({ success: true, data: result });
  },
};
