import { Request, Response } from 'express';
import { mandiPostService } from './mandiPost.service';
import type { CreateMandiPostInput, UpdateMandiPostInput, ListMandiPostQuery } from './mandiPost.validation';

function body<T>(req: Request): T {
  return (req as any)._validated_body as T;
}
function query<T>(req: Request): T {
  return (req as any)._validated_query as T;
}

export const mandiPostController = {
  async create(req: Request, res: Response) {
    if (!req.user || req.user.role !== 'ARTI') {
      return res.status(401).json({ success: false, message: 'Only Arti can create posts' });
    }
    const data = body<CreateMandiPostInput>(req);
    const post = await mandiPostService.create(data, req.user.id);
    res.status(201).json({ success: true, data: post });
  },

  async list(req: Request, res: Response) {
    const q = query<ListMandiPostQuery>(req);
    const result = await mandiPostService.list(q);
    res.json({ success: true, data: result.items, meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } });
  },

  async getById(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    const post = await mandiPostService.getById(id);
    res.json({ success: true, data: post });
  },

  async update(req: Request, res: Response) {
    if (!req.user || req.user.role !== 'ARTI') {
      return res.status(401).json({ success: false, message: 'Only Arti can update posts' });
    }
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    const data = body<UpdateMandiPostInput>(req);
    const post = await mandiPostService.update(id, data, req.user.id);
    res.json({ success: true, data: post });
  },

  async delete(req: Request, res: Response) {
    if (!req.user || req.user.role !== 'ARTI') {
      return res.status(401).json({ success: false, message: 'Only Arti can delete posts' });
    }
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid id' });
    await mandiPostService.delete(id, req.user.id);
    res.json({ success: true, message: 'Post deleted' });
  },

  async listMy(req: Request, res: Response) {
    if (!req.user || req.user.role !== 'ARTI') {
      return res.status(401).json({ success: false, message: 'Only Arti can list own posts' });
    }
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const result = await mandiPostService.listMy(req.user.id, page, limit);
    res.json({ success: true, data: result.items, meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } });
  },
};
