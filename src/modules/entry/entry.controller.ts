import { Request, Response } from 'express';
import { entryService } from './entry.service';
import type { CreateEntryInput, UpdateEntryInput } from './entry.validation';

function body<T>(req: Request): T {
  return (req as any)._validated_body as T;
}

export const entryController = {
  async create(req: Request, res: Response) {
    if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
    const data = body<CreateEntryInput>(req);
    const entry = await entryService.create(data, req.user.id, req.user.role);
    res.status(201).json({ success: true, data: entry });
  },

  async list(req: Request, res: Response) {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const result = await entryService.list(page, limit);
    res.json({ success: true, data: result.items, meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } });
  },

  async getById(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    const entry = await entryService.getById(id);
    res.json({ success: true, data: entry });
  },

  async update(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    const data = body<UpdateEntryInput>(req);
    const entry = await entryService.update(id, data);
    res.json({ success: true, data: entry });
  },

  async delete(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    await entryService.delete(id);
    res.json({ success: true, message: 'Entry deleted' });
  },
};
