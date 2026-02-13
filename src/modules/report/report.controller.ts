import { Request, Response } from 'express';
import { reportService } from './report.service';

export const reportController = {
  async partyBalances(req: Request, res: Response) {
    const type = req.query.type as 'ZAMENDAR' | 'EXPORTER' | 'SHOP' | 'BANK' | undefined;
    const result = await reportService.partyBalancesSummary(type);
    res.json({ success: true, data: result.parties, summary: result.summary });
  },
};
