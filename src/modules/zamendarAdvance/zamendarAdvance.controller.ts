import { Request, Response } from 'express';
import { zamendarAdvanceService } from './zamendarAdvance.service';
import type { CreateZamendarAdvanceInput, UpdateZamendarAdvanceInput } from './zamendarAdvance.validation';

function body<T>(req: Request): T {
  return (req as any)._validated_body as T;
}

export const zamendarAdvanceController = {
  /** Arti – add advance (zamendarId + amount) – IN/OUT se alag dedicated */
  async create(req: Request, res: Response) {
    if (!req.user || req.user.role !== 'ARTI') return res.status(401).json({ success: false, message: 'Only Arti can add zamendar advance' });
    const data = body<CreateZamendarAdvanceInput>(req);
    const record = await zamendarAdvanceService.create(data, req.user.id);
    res.status(201).json({ success: true, data: record });
  },

  /** Public – list zamendars with total advance taken */
  async listAll(req: Request, res: Response) {
    const result = await zamendarAdvanceService.listAll();
    res.json({ success: true, data: result.items, meta: { total: result.total } });
  },

  /** Public – zamendar detail with advance breakdown by shop */
  async getByZamendarId(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    const result = await zamendarAdvanceService.getByZamendarId(id);
    res.json({ success: true, data: result });
  },

  /** Public – search zamendars by name/phone */
  async search(req: Request, res: Response) {
    const query = (req.query.q as string) ?? '';
    const result = await zamendarAdvanceService.search(query);
    res.json({ success: true, data: result.items });
  },

  /** Arti – edit advance record (sirf apni shop ka) */
  async update(req: Request, res: Response) {
    if (!req.user || req.user.role !== 'ARTI') return res.status(401).json({ success: false, message: 'Only Arti can edit zamendar advance' });
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    const data = body<UpdateZamendarAdvanceInput>(req);
    const record = await zamendarAdvanceService.update(id, data, req.user.id);
    res.json({ success: true, data: record });
  },

  /** Arti – delete advance record (sirf apni shop ka) */
  async delete(req: Request, res: Response) {
    if (!req.user || req.user.role !== 'ARTI') return res.status(401).json({ success: false, message: 'Only Arti can delete zamendar advance' });
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    const result = await zamendarAdvanceService.delete(id, req.user.id);
    res.json({ success: true, data: result });
  },
};
