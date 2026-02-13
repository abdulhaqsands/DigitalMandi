import { Request, Response } from 'express';
import { partyService } from './party.service';
import type { CreatePartyInput, UpdatePartyInput, ListPartyQuery } from './party.validation';

function body<T>(req: Request): T {
  return (req as any)._validated_body as T;
}
function query<T>(req: Request): T {
  return (req as any)._validated_query as T;
}

export const partyController = {
  async create(req: Request, res: Response) {
    const data = body<CreatePartyInput>(req);
    const party = await partyService.create(data);
    res.status(201).json({ success: true, data: party });
  },

  async list(req: Request, res: Response) {
    const q = query<ListPartyQuery>(req);
    const result = await partyService.list(q);
    res.json({ success: true, data: result.items, meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } });
  },

  async listForBankLink(req: Request, res: Response) {
    const result = await partyService.listForBankLink();
    res.json({ success: true, data: result });
  },

  async getById(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    const party = await partyService.getById(id);
    res.json({ success: true, data: party });
  },

  async update(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    const data = body<UpdatePartyInput>(req);
    const party = await partyService.update(id, data);
    res.json({ success: true, data: party });
  },

  async delete(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    await partyService.delete(id);
    res.json({ success: true, message: 'Party deleted' });
  },
};
