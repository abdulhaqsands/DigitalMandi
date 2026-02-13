import { Request, Response } from 'express';
import { ledgerService } from './ledger.service';
import type { CreateManualLedgerInput, ListLedgerQuery } from './ledger.validation';

function body<T>(req: Request): T {
  return (req as any)._validated_body as T;
}
function query<T>(req: Request): T {
  return (req as any)._validated_query as T;
}

export const ledgerController = {
  async createManual(req: Request, res: Response) {
    const data = body<CreateManualLedgerInput>(req);
    const entry = await ledgerService.createManualEntry(data);
    res.status(201).json({ success: true, data: entry });
  },

  async listByParty(req: Request, res: Response) {
    const q = query<ListLedgerQuery>(req);
    const result = await ledgerService.listByParty(q);
    res.json({ success: true, data: result.items, party: result.party, meta: result.meta });
  },

  async getById(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    const ledger = await ledgerService.getById(id);
    res.json({ success: true, data: ledger });
  },

  async delete(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    await ledgerService.delete(id);
    res.json({ success: true, message: 'Ledger entry deleted' });
  },
};
