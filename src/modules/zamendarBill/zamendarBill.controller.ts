import { Request, Response } from 'express';
import { zamendarBillService } from './zamendarBill.service';
import type { CreateZamendarBillInput, UpdateZamendarBillInput } from './zamendarBill.validation';

function body<T>(req: Request): T {
  return (req as any)._validated_body as T;
}

export const zamendarBillController = {
  async create(req: Request, res: Response) {
    const data = body<CreateZamendarBillInput>(req);
    const bill = await zamendarBillService.create(data);
    res.status(201).json({ success: true, data: bill });
  },

  async list(req: Request, res: Response) {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const zamendarId = req.query.zamendarId ? Number(req.query.zamendarId) : undefined;
    const result = await zamendarBillService.list(page, limit, zamendarId);
    res.json({ success: true, data: result.items, meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } });
  },

  async getById(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    const bill = await zamendarBillService.getById(id);
    res.json({ success: true, data: bill });
  },

  async update(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    const data = body<UpdateZamendarBillInput>(req);
    const bill = await zamendarBillService.update(id, data);
    res.json({ success: true, data: bill });
  },

  async delete(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    await zamendarBillService.delete(id);
    res.json({ success: true, message: 'Zamendar bill deleted' });
  },
};
